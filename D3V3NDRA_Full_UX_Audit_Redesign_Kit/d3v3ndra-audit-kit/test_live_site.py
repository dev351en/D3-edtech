#!/usr/bin/env python3
"""Read-only D3V3NDRA browser audit. No valid forms are submitted by default.

Requires: pip install playwright; playwright install chromium
Usage: python test_live_site.py --url https://d3v3ndra-classes.vercel.app/
"""
from __future__ import annotations
import argparse
import json
import os
import re
import sys
import time
import traceback
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

try:
    from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout
except ImportError:
    print('Install dependencies first: python -m pip install playwright && playwright install chromium')
    raise

VIEWPORTS = [
    ('mobile-320', 320, 700),
    ('mobile-375', 375, 812),
    ('tablet-768', 768, 1024),
    ('laptop-1024', 1024, 768),
    ('desktop-1440', 1440, 900),
]

# All computations run inside the real browser, NOT on an assumed layout.
METRICS_JS = r'''() => {
  const doc = document.documentElement;
  const main = document.querySelector('main');
  const body = document.body;
  const vw = window.innerWidth, vh = window.innerHeight;
  const sectionEls = [...document.querySelectorAll('main section[id]')];
  const getRect = (el) => {
    const r = el.getBoundingClientRect();
    return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)};
  };
  const sections = sectionEls.map(el => ({
    id: el.id, title: el.querySelector('h1,h2,h3')?.innerText?.trim().slice(0,100) || '',
    height: Math.round(el.getBoundingClientRect().height),
    top: Math.round(el.getBoundingClientRect().top + window.scrollY)
  }));
  const overflow = [...document.querySelectorAll('body *')].flatMap(el => {
    if (!el.getClientRects().length) return [];
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return [];
    if (rect.right <= vw + 2 && rect.left >= -2) return [];
    if (getComputedStyle(el).position === 'fixed' && rect.left < 0) return [];
    const tag = el.tagName.toLowerCase();
    const ident = (el.id ? '#'+el.id : '') +
                  (typeof el.className==='string' ? '.'+el.className.split(' ').filter(Boolean).slice(0,2).join('.') : '');
    return [{element:(tag+ident).slice(0,100), left:Math.round(rect.left), right:Math.round(rect.right), width:Math.round(rect.width)}];
  }).slice(0,30);
  const images = [...document.images].map(im => ({
    src: im.currentSrc || im.src, alt: im.getAttribute('alt'),
    loaded: !!im.complete && im.naturalWidth>0,
    naturalWidth: im.naturalWidth, naturalHeight: im.naturalHeight,
    rect:getRect(im)
  }));
  const interactive = [...document.querySelectorAll('a[href],button,input,select,textarea,[role="button"],[role="link"]')]
    .filter(el => !!el.getClientRects().length && getComputedStyle(el).visibility!=='hidden')
    .map(el => ({
      tag:el.tagName.toLowerCase(), name:(el.getAttribute('aria-label') || el.innerText || el.getAttribute('value') || '').trim().slice(0,80),
      href:el.getAttribute('href'), rect:getRect(el)
    }));
  const smallTargets = interactive.filter(i => i.rect.w < 44 || i.rect.h < 44).slice(0,35);
  const h1 = [...document.querySelectorAll('h1')].map(el=>el.innerText.trim());
  const headings = [...document.querySelectorAll('main h1, main h2,main h3')].map(el=>({level:el.tagName, text:el.innerText.trim().slice(0,130)}));
  const links = [...document.querySelectorAll('a[href]')].map(el=>({
    text:el.innerText.trim().slice(0,100), href:el.getAttribute('href'),
    targetExists:el.hash ? !!document.getElementById(decodeURIComponent(el.hash.slice(1))) : null
  }));
  const missingAlt = images.filter(im=>im.alt===null);
  const nav = performance.getEntriesByType('navigation')[0];
  const perf = performance.getEntriesByType('paint');
  const text = (main?.innerText || '').trim();
  return {
    title:document.title, url:location.href,
    viewport:{width:vw,height:vh,documentWidth:doc.scrollWidth,documentHeight:doc.scrollHeight,bodyHeight:body.scrollHeight},
    equivalentScreens:+(doc.scrollHeight/vh).toFixed(2),
    mainWordCount:text ? text.split(/\s+/).length : 0,
    sections, h1, headings,
    images, missingAltCount:missingAlt.length,
    externalImageCount:images.filter(im=>{try{return new URL(im.src).host!==location.host}catch{return false}}).length,
    overflowCount:overflow.length, overflow,
    interactiveCount:interactive.length, smallTargetCount:smallTargets.length, smallTargets,
    linksCount:links.length, brokenFragmentLinks:links.filter(x=>x.targetExists===false),
    navigationTiming:nav ? {domContentLoaded:Math.round(nav.domContentLoadedEventEnd), loadEvent:Math.round(nav.loadEventEnd), responseEnd:Math.round(nav.responseEnd), transferSize:nav.transferSize} : null,
    paintTimings:Object.fromEntries(perf.map(p=>[p.name,Math.round(p.startTime)])),
    experimentalVitals:window.__d3vVitals || null
  };
}'''

VITALS_INIT = r'''(() => {
  window.__d3vVitals = {LCP:null,CLS:0,INP_candidate:null};
  try {
    new PerformanceObserver(list => {const x=list.getEntries(); if(x.length) window.__d3vVitals.LCP=+x[x.length-1].startTime.toFixed(1);})
      .observe({type:'largest-contentful-paint', buffered:true});
  } catch (e) {}
  try {
    new PerformanceObserver(list => {for(const e of list.getEntries()) if(!e.hadRecentInput) window.__d3vVitals.CLS=+(window.__d3vVitals.CLS+e.value).toFixed(4);})
      .observe({type:'layout-shift', buffered:true});
  } catch (e) {}
  try {
    new PerformanceObserver(list => {for(const e of list.getEntries()) if(e.duration>=16) window.__d3vVitals.INP_candidate=Math.max(e.duration,window.__d3vVitals.INP_candidate||0);})
      .observe({type:'event', buffered:true, durationThreshold:16});
  } catch (e) {}
})();'''


def save_json(path:Path, obj):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf-8')


def protect(fn, *, label='test'):
    try:
        return {'status':'completed','result':fn()}
    except Exception as exc:
        return {'status':'error','error':f'{type(exc).__name__}: {exc}'}


def get_focus(page):
    return page.evaluate('''() => {let e=document.activeElement;return e?{
      tag:e.tagName, id:e.id, name:e.getAttribute('aria-label')||e.innerText?.trim().slice(0,90)||e.getAttribute('placeholder')||'',
      href:e.getAttribute('href'), visible:!!e.getClientRects().length,
      insideMobileDialog:!!e.closest('#mobile-nav')
    }:null}''')


def open_page(browser,url,width,height,theme='light',reduced_motion='no-preference',mobile=False,timeout=25000):
    ctx=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,
      is_mobile=mobile,has_touch=mobile,reduced_motion=reduced_motion)
    ctx.add_init_script(f"localStorage.setItem('theme',{json.dumps(theme)});")
    ctx.add_init_script(VITALS_INIT)
    try:
        page=ctx.new_page()
        browser_logs=[]
        page.on('pageerror',lambda err:browser_logs.append({'type':'pageerror','message':str(err)[:350]}))
        page.on('console',lambda msg:browser_logs.append({'type':'console-error','message':msg.text[:350]}) if msg.type=='error' else None)
        response=page.goto(url,wait_until='domcontentloaded',timeout=timeout)
        page.wait_for_timeout(1500)
        return ctx,page, response.status if response else None,browser_logs
    except Exception:
        ctx.close()
        raise


def run_viewports(browser,url,out,timeout):
    runs=[]
    unreachable=False
    for name,w,h in VIEWPORTS:
        if unreachable:break
        for theme in (['light','dark'] if w in (375,1440) else ['light']):
            label=f'{name}-{theme}'
            print('Viewport:',label,flush=True)
            ctx=None
            try:
                ctx,page,status,logs=open_page(browser,url,w,h,theme=theme,mobile=w<=375,timeout=timeout)
                metrics=page.evaluate(METRICS_JS)
                (out/'screenshots').mkdir(exist_ok=True)
                page.screenshot(path=str(out/'screenshots'/f'{label}-viewport.png'))
                page.screenshot(path=str(out/'screenshots'/f'{label}-full-page.png'),full_page=True,
                  animations='disabled',timeout=max(20000,timeout))
                runs.append({'name':label,'httpStatus':status,'metrics':metrics,'consoleErrors':logs,'status':'completed'})
            except Exception as e:
                runs.append({'name':label,'status':'unavailable','error':f'{type(e).__name__}: {e}'})
                if len(runs)==1 and re.search(r'ERR_NAME_NOT_RESOLVED|ERR_CONNECTION_REFUSED|ERR_TIMED_OUT|net::ERR',str(e)):
                    unreachable=True
                    print('Site unreachable; stopping further viewport attempts without fabricating results.',flush=True)
                    break
            finally:
                if ctx:ctx.close()
    return runs


def run_interactions(browser,url,out,timeout):
    results={}
    context=None
    try:
        context,page,_,_=open_page(browser,url,1440,900,timeout=timeout)
        def keyboard_skip():
            page.keyboard.press('Tab')
            first=get_focus(page)
            if first and first.get('href')=='#main-content':
                page.keyboard.press('Enter')
                return {'first':first,'afterEnter':get_focus(page),'hash':page.evaluate('location.hash')}
            return {'first':first,'failure':'First Tab does not focus skip link'}
        results['keyboardSkipLink']=protect(keyboard_skip)

        def nav_test():
            link=page.locator('header a[href="#results"]').first
            if link.count()==0:return {'found':False}
            link.click()
            page.wait_for_timeout(800)
            first={'hash':page.evaluate('location.hash'),'scrollY':page.evaluate('window.scrollY')}
            page.evaluate('window.scrollTo({top:0,behavior:"instant"})')
            page.wait_for_timeout(500)
            link.click()
            page.wait_for_timeout(800)
            second={'hash':page.evaluate('location.hash'),'scrollY':page.evaluate('window.scrollY')}
            return {'found':True,'first':first,'reclick':second,'reclickWorked':second['scrollY']>10}
        results['desktopNavReclick']=protect(nav_test)

        def admissions_validation():
            btn=page.get_by_role('button',name=re.compile('Submit Admission Enquiry',re.I))
            if btn.count()==0:return {'found':False}
            btn.click()
            page.wait_for_timeout(550)
            errorText=page.locator('.ant-form-item-explain-error').all_inner_texts()
            return {'found':True,'inlineErrors':errorText,'errorCount':len(errorText),
              'validEnquirySubmitted':False}
        results['admissionsEmptyValidation']=protect(admissions_validation)

        def faq_test():
            faq=page.locator('#faq button[aria-expanded]')
            if faq.count()==0:return {'found':False}
            first=faq.first
            initial=first.get_attribute('aria-expanded')
            first.click()
            changed=first.get_attribute('aria-expanded')
            first.click()
            restored=first.get_attribute('aria-expanded')
            return {'found':True,'count':faq.count(),'initial':initial,'changed':changed,'restored':restored}
        results['faq']=protect(faq_test)

        def hash_login():
            header_link=page.locator('header a').filter(has_text=re.compile('Sign In',re.I)).first
            declared=header_link.get_attribute('href') if header_link.count() else None
            ctx2,page2,_,_=open_page(browser,url.split('#')[0].rstrip('/')+'/#signin',1440,900,timeout=timeout)
            try:
                heading=page2.locator('main h1').all_inner_texts()
                inputs=page2.locator('input').count()
                belongs_to_form=page2.locator('#login-email').evaluate('(el)=>!!el.closest("form")') if page2.locator('#login-email').count() else False
                page2.screenshot(path=str(out/'screenshots'/'signin-desktop.png'),full_page=True,animations='disabled')
                return {'headerHref':declared,'hashedRouteH1':heading,'signinInputCount':inputs,'inputInsideNativeForm':belongs_to_form,
                  'expectedCanonicalHref':'/#signin'}
            finally:ctx2.close()
        results['signin']=protect(hash_login)
        
        try:
            session=context.new_cdp_session(page)
            session.send('Accessibility.enable')
            tree=session.send('Accessibility.getFullAXTree')
            nodes=tree.get('nodes',[])
            controls=[]
            for nd in nodes:
                role=nd.get('role',{}).get('value','')
                if role in ('button','link','textbox','combobox','checkbox','dialog','heading'):
                    nm=nd.get('name',{}).get('value','')
                    controls.append({'role':role,'name':nm,'ignored':nd.get('ignored',False)})
            save_json(out/'accessibility-tree-summary.json',controls)
            results['browserAccessibilityTree']={'status':'completed','result':{'nodes':len(nodes),'controls':len(controls),
              'missingNames':len([v for v in controls if v['role'] in ('button','link','textbox','combobox','checkbox') and not v['name'] and not v['ignored']]),
              'note':'Chromium accessibility tree, NOT an NVDA/VoiceOver screen-reader session'}}
        except Exception as e:
            results['browserAccessibilityTree']={'status':'error','error':str(e)}
    except Exception as e:
        results['desktopTests']={'status':'unavailable','error':str(e)}
    finally:
        if context:context.close()

    context=None
    try:
        context,page,_,_=open_page(browser,url,375,812,mobile=True,timeout=timeout)
        def nav_sheet():
            btn=page.get_by_role('button',name='Open navigation menu')
            if btn.count()==0:return {'found':False}
            btn.click()
            page.wait_for_timeout(350)
            dialog=page.locator('#mobile-nav')
            expanded=btn.get_attribute('aria-expanded')
            focus_sequence=[get_focus(page)]
            for _ in range(45):
                page.keyboard.press('Tab')
                focus_sequence.append(get_focus(page))
            escaped_focus=[x for x in focus_sequence if x and not x.get('insideMobileDialog')]
            page.screenshot(path=str(out/'screenshots'/'mobile-navigation-open.png'),animations='disabled')
            page.keyboard.press('Escape')
            page.wait_for_timeout(150)
            after={'expanded':btn.get_attribute('aria-expanded'),'focus':get_focus(page)}
            return {'found':True,'expandedWhileOpen':expanded,'tabbed45Times':True,'escapedFocusTrap':bool(escaped_focus),
              'outsideFocusExamples':escaped_focus[:5],'afterEscape':after}
        results['mobileSheetKeyboard']=protect(nav_sheet)
        def motion_test():
            ctx2,p2,_,_=open_page(browser,url,375,812,reduced_motion='reduce',mobile=True,timeout=timeout)
            try:
                vals=p2.locator('#overview dt').all_inner_texts()
                p2.screenshot(path=str(out/'screenshots'/'mobile-reduced-motion.png'),animations='disabled')
                return {'prefersReducedMotion':p2.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'),
                  'heroStatText':vals}
            finally:ctx2.close()
        results['reducedMotion']=protect(motion_test)
    except Exception as e:
        results['mobileTests']={'status':'unavailable','error':str(e)}
    finally:
        if context:context.close()
    return results


def write_report(out,data):
    lines=['# Live-browser audit results (automatic)', '',
      f'**Attempted URL:** `{data["url"]}`  ',f'**Run:** {data["startedUtc"]}  ',
      '**Safety:** No valid admissions submissions, no credentials, no admin changes.','',
      '> This file is generated from local Chromium after site navigation. It is not a screen reader or CrUX field study.','',
      '## Viewports and page length','',
      '| Viewport | HTTP | Document height (CSS px) | Viewport heights | Words | Horizontal overflow candidates | Missing images |',
      '|---|---:|---:|---:|---:|---:|---:|']
    for item in data.get('viewports',[]):
        m=item.get('metrics') or {}
        if not m:
            lines.append(f'| {item["name"]} | unavailable | — | — | — | — | — |')
            continue
        v=m['viewport'];imgs=m['images']
        lines.append(f'| {item["name"]} | {item.get("httpStatus","—")} | {v["documentHeight"]} | {m["equivalentScreens"]} | {m["mainWordCount"]} | {m["overflowCount"]} | {len([x for x in imgs if not x["loaded"]])} |')
    lines.extend(['','## Interactive tests',''])
    for k,v in data.get('interactions',{}).items():
        lines.extend([f'### {k}', '', '```json',json.dumps(v,ensure_ascii=False,indent=2),'```',''])
    lines.extend(['## Interpretation','',
      '- Browser accessibility trees show semantics, but do not replace NVDA, VoiceOver, TalkBack or ChromeVox testing.',
      '- Automated LCP/CLS values are **unthrottled single-run lab indications**, not real-user Core Web Vitals. A single short script cannot determine field INP.',
      '- A screenshot is a rendered capture, not a guarantee that all hover, focus, or post-auth states were inspected.',
      '- Check Lighthouse outputs separately, and confirm real-user values in CrUX / PageSpeed Insights when enough public field data exists.',
      '', '## Screenshot files', ''])
    for x in sorted((out/'screenshots').glob('*.png')) if (out/'screenshots').exists() else []:
        lines.append('- '+str(x.relative_to(out)))
    (out/'AUTOMATED_RESULTS.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url',default='https://d3v3ndra-classes.vercel.app/',help='HTTP(S) origin to audit')
    parser.add_argument('--output',default='d3v3ndra-audit-results',help='Output folder')
    parser.add_argument('--timeout',type=int,default=25000,help='Navigation timeout in ms')
    parser.add_argument('--chromium',default=os.getenv('CHROME_PATH',''),help='Optional local Chrome/Chromium executable path')
    args=parser.parse_args()
    u=urlparse(args.url)
    if u.scheme not in ('http','https') or not u.netloc:
        parser.error('Use an absolute http:// or https:// URL')
    out=Path(args.output).resolve()
    out.mkdir(parents=True,exist_ok=True)
    data={'url':args.url,'startedUtc':datetime.now(timezone.utc).isoformat(),
      'viewports':[], 'interactions':{},'limitations':[]}
    try:
        with sync_playwright() as pw:
            kw={'headless':True}
            if args.chromium:kw['executable_path']=args.chromium
            browser=pw.chromium.launch(**kw)
            try:
                data['viewports']=run_viewports(browser,args.url,out,args.timeout)
                if any(x.get('status')=='completed' and x.get('httpStatus')==200 for x in data['viewports']):
                    data['interactions']=run_interactions(browser,args.url,out,args.timeout)
                else:
                    data['interactions']={'status':'not-run','reason':'No successful homepage page load, so interaction measurements would be misleading.'}
            finally: browser.close()
    except Exception as e:
        data['fatalError']=f'{type(e).__name__}: {e}'
    data['finishedUtc']=datetime.now(timezone.utc).isoformat()
    save_json(out/'audit-data.json',data)
    write_report(out,data)
    ok=sum(1 for x in data['viewports'] if x.get('status')=='completed')
    print(f'Viewports completed: {ok}/{len(data["viewports"])}; saved report to {out/"AUTOMATED_RESULTS.md"}')
    return 0 if ok else 2

if __name__=='__main__':sys.exit(main())

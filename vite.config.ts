import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  const release = crypto.randomUUID();
  return {
    define: { __PORTAL_RELEASE__: JSON.stringify(release) },
    plugins: [
      {
        name: 'portal-release',
        generateBundle() {
          this.emitFile({type:'asset',fileName:'release.json',source:JSON.stringify({release})});
        },
      },
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'sw-install-handler.js',
        ],
        manifest: {
          id: '/',
          name: 'D3V3NDRA Classes Portal',
          short_name: 'D3V3NDRA',
          description:
            'Installable student and teacher portal for D3V3NDRA Classes with notes, videos, anti-copy tests, notifications, and personalized UPI fee payments.',
          theme_color: '#f6f7fb',
          background_color: '#f6f7fb',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/images/logo-light.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/images/logo-dark.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/images/logo-light.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/images/logo-dark.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/images/logo-light.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            },
            {
              src: '/images/logo-dark.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ],
          categories: ['education', 'productivity'],
          shortcuts: [
            {
              name: 'Student Portal',
              short_name: 'Portal',
              description: 'Access your curriculum, assessments, and fee ledger',
              url: '/#signin',
              icons: [{ src: '/images/logo-light.png', sizes: '192x192' }]
            },
            {
              name: 'Admissions',
              short_name: 'Admissions',
              description: 'Enquire about tuition programmes',
              url: '/#admissions',
              icons: [{ src: '/images/logo-light.png', sizes: '192x192' }]
            }
          ],
          prefer_related_applications: false,
        },
        workbox: {
          navigateFallback: null,
          globIgnores: ['**/index.html', '**/release.json', '**/registerSW.js'],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          importScripts: ['/sw-install-handler.js','/portal-push.js'],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          runtimeCaching: [
            {
              urlPattern: ({request,url}) => request.mode === 'navigate' && url.origin === self.location.origin && !url.pathname.startsWith('/api/'),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'portal-pages',
                plugins: [{
                  handlerDidError: async () => {
                    const fallback = await caches.match('/', {cacheName:'portal-pages'});
                    return fallback || Response.error();
                  },
                }],
                cacheableResponse: {statuses: [200]},
                expiration: {maxEntries: 12},
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      // Long-lived vendor chunks: when only app code changes, returning
      // visitors re-download just the small app chunk instead of React + Ant
      // Design. `entriesAware` keeps entry-only modules out of the shared
      // vendor chunks, so the public landing page never pays for libraries
      // that only the admin console or student portal import.
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 40,
              },
              {
                name: 'antd-vendor',
                test: /node_modules[\\/](antd|@ant-design|@rc-component|rc-[^\\/]+)[\\/]/,
                priority: 30,
                entriesAware: true,
                minSize: 25_000,
              },
              {
                name: 'motion-vendor',
                test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/,
                priority: 20,
                entriesAware: true,
                minSize: 25_000,
              },
              {
                name: 'ui-vendor',
                test: /node_modules[\\/](@base-ui|@floating-ui)[\\/]/,
                priority: 10,
                entriesAware: true,
                minSize: 25_000,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

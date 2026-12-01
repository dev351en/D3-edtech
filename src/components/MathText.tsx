import katex from 'katex';
import 'katex/dist/katex.min.css';

export function MathText({ text }: { text: string }) {
  return <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{text.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^\s$][^$\n]*?\$)/g).map((part, i) => {
    if (i % 2 === 0) return part;
    const displayMode = part.startsWith('$$') || part.startsWith('\\[');
    const delimiter = part.startsWith('$') && !displayMode ? 1 : 2;
    const html = katex.renderToString(part.slice(delimiter, -delimiter), { displayMode, throwOnError: false, trust: false });
    return <span key={i} className="inline-block max-w-full overflow-x-auto align-middle" dangerouslySetInnerHTML={{ __html: html }} />;
  })}</span>;
}

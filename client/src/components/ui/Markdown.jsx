import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/*
 * Safe Markdown renderer for AI-generated text. react-markdown never injects raw
 * HTML, which replaces the previous dangerouslySetInnerHTML-based renderers
 * (those allowed any <script>/<img onerror> in a model response to run).
 */

// react-markdown passes its AST `node` to every component; keep it off the DOM.
const styled = (Tag, className) =>
  function StyledMarkdownElement({ node, ...props }) {
    return <Tag className={className} {...props} />;
  };

const components = {
  h1: styled('h2', 'mt-5 mb-3 text-xl font-bold text-gray-800 first:mt-0'),
  h2: styled('h3', 'mt-5 mb-2.5 text-lg font-bold text-gray-800 first:mt-0'),
  h3: styled('h4', 'mt-4 mb-2 text-base font-semibold text-gray-800 first:mt-0'),
  h4: styled('h5', 'mt-3 mb-1.5 text-[15px] font-semibold text-gray-800 first:mt-0'),
  p: styled('p', 'my-2 leading-relaxed first:mt-0 last:mb-0'),
  ul: styled('ul', 'my-2 list-disc space-y-1.5 pl-5 marker:text-blue-500'),
  ol: styled('ol', 'my-2 list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-blue-600'),
  li: styled('li', 'leading-relaxed'),
  strong: styled('strong', 'font-semibold text-gray-900'),
  blockquote: styled('blockquote', 'my-3 border-l-4 border-blue-200 bg-blue-50/60 py-1 pl-4 text-gray-700'),
  pre: styled('pre', 'my-3 overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100'),
  th: styled('th', 'border border-gray-200 bg-gray-100 px-3 py-2 text-left font-semibold'),
  td: styled('td', 'border border-gray-200 px-3 py-2 align-top'),
  hr: styled('hr', 'my-4 border-gray-200'),
  a: function MarkdownLink({ node, ...props }) {
    return (
      <a
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-800"
        {...props}
      />
    );
  },
  code: function MarkdownCode({ node, className, ...props }) {
    // Fenced blocks carry a language-* class; inline code does not.
    const style = className
      ? `${className} font-mono text-[13px]`
      : 'rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[13px] text-gray-800';
    return <code className={style} {...props} />;
  },
  table: function MarkdownTable({ node, ...props }) {
    return (
      <div className="my-3 overflow-x-auto">
        <table className="min-w-full border-collapse text-sm" {...props} />
      </div>
    );
  },
};

export function Markdown({ children, className = '' }) {
  if (!children) return null;
  return (
    <div className={`text-[15px] text-gray-700 ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {String(children)}
      </ReactMarkdown>
    </div>
  );
}

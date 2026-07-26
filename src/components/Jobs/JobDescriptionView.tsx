import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface JobDescriptionViewProps {
  description?: string | null;
  compact?: boolean;
  emptyMessage?: string;
}

const SECTION_LABEL_PATTERN =
  /^(mô tả công việc|tổng quan(?: vị trí)?|trách nhiệm|yêu cầu|quyền lợi|kỹ năng)(?:\s*:)?$/i;

function normalizeLegacyMarkdown(value: string) {
  const normalized = value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (SECTION_LABEL_PATTERN.test(trimmed) && !trimmed.startsWith('#')) {
        return `## ${trimmed.replace(/:$/, '')}`;
      }
      if (trimmed.startsWith('•')) {
        return `- ${trimmed.slice(1).trim()}`;
      }
      return line;
    })
    .join('\n')
    .trim();

  return normalized.replace(
    /^#{1,3}\s+(mô tả công việc|job description)\s*\n+/i,
    '',
  );
}

function splitOverview(markdown: string) {
  const firstHeadingIndex = markdown.search(/^#{1,3}\s+/m);
  if (firstHeadingIndex <= 0) {
    return { overview: '', body: markdown };
  }

  return {
    overview: markdown.slice(0, firstHeadingIndex).trim(),
    body: markdown.slice(firstHeadingIndex).trim(),
  };
}

export function JobDescriptionView({
  description,
  compact = false,
  emptyMessage = 'Chưa có nội dung mô tả công việc.',
}: JobDescriptionViewProps) {
  const markdown = normalizeLegacyMarkdown(description?.trim() || '');

  if (!markdown) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
        <span className="material-symbols-outlined text-3xl text-slate-400">description</span>
        <p className="mt-2 text-sm font-semibold text-slate-600">{emptyMessage}</p>
        <p className="mt-1 text-xs text-slate-500">
          Nội dung sẽ xuất hiện tại đây sau khi HR nhập hoặc tạo bản nháp bằng AI.
        </p>
      </div>
    );
  }

  const { overview, body } = splitOverview(markdown);
  const sectionSpacing = compact ? 'mt-6' : 'mt-8';

  const markdownComponents = {
    h1: ({ children }: React.ComponentPropsWithoutRef<'h1'>) => (
      <h2 className={`${sectionSpacing} flex items-center gap-2 border-b border-orange-100 pb-3 text-xl font-black text-slate-900`}>
        <span className="material-symbols-outlined text-xl text-orange-700">label_important</span>
        {children}
      </h2>
    ),
    h2: ({ children }: React.ComponentPropsWithoutRef<'h2'>) => (
      <h2 className={`${sectionSpacing} flex items-center gap-2 border-b border-orange-100 pb-3 text-xl font-black text-slate-900`}>
        <span className="material-symbols-outlined text-xl text-orange-700">label_important</span>
        {children}
      </h2>
    ),
    h3: ({ children }: React.ComponentPropsWithoutRef<'h3'>) => (
      <h3 className="mt-6 text-base font-extrabold text-slate-900">{children}</h3>
    ),
    p: ({ children }: React.ComponentPropsWithoutRef<'p'>) => (
      <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">{children}</p>
    ),
    ul: ({ children }: React.ComponentPropsWithoutRef<'ul'>) => (
      <ul className="mt-4 space-y-3 text-[15px] leading-7 text-slate-700">{children}</ul>
    ),
    ol: ({ children }: React.ComponentPropsWithoutRef<'ol'>) => (
      <ol className="mt-4 list-decimal space-y-3 pl-6 text-[15px] leading-7 text-slate-700">{children}</ol>
    ),
    li: ({ children }: React.ComponentPropsWithoutRef<'li'>) => (
      <li className="relative pl-5 before:absolute before:left-0 before:top-[0.72rem] before:h-1.5 before:w-1.5 before:rounded-full before:bg-orange-600">
        {children}
      </li>
    ),
    strong: ({ children }: React.ComponentPropsWithoutRef<'strong'>) => (
      <strong className="font-extrabold text-slate-900">{children}</strong>
    ),
    a: ({ children, href }: React.ComponentPropsWithoutRef<'a'>) => (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="font-bold text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-900"
      >
        {children}
      </a>
    ),
    blockquote: ({ children }: React.ComponentPropsWithoutRef<'blockquote'>) => (
      <blockquote className="mt-4 rounded-r-xl border-l-4 border-orange-500 bg-orange-50 px-4 py-2 text-slate-700">
        {children}
      </blockquote>
    ),
  };

  return (
    <div className="mx-auto w-full max-w-[780px]">
      {overview && (
        <section className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-blue-800">
            <span className="material-symbols-outlined text-lg">overview</span>
            Tổng quan vị trí
          </div>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {overview}
          </ReactMarkdown>
        </section>
      )}

      {body && (
        <div className={overview ? 'mt-2' : ''}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {body}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}

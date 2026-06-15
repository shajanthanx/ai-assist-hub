"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownPreview({ content }: { content: string }) {
  return (
    <div className="h-full overflow-auto">
      <div className="prose-aah mx-auto max-w-[880px] px-8 py-6">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content.trim() ? content : "_Nothing to preview yet._"}
        </ReactMarkdown>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { downloadJupyterNotebook } from '../lib/pythonSnippets';

interface Props {
  code: string;
  title?: string;
  copyLabel?: string;
  copiedLabel?: string;
  notebookFilename?: string;
}

export function PythonSnippetBox({
  code,
  title = 'Python (Astropy / Astroquery)',
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  notebookFilename = 'global-telescope-atlas.ipynb',
}: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="border border-[#141619] bg-[#181a1f] text-[#f6f4ee] text-xs" dir="ltr">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2e323c] px-3 py-1.5 font-mono text-[10px] text-[#c7c2b6]">
        <span className="inline-flex items-center gap-1.5">
          <Terminal className="h-3 w-3 text-[#e06c43]" />
          {title}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => downloadJupyterNotebook(title, code, notebookFilename)}
            className="inline-flex items-center gap-1 border border-[#3e4350] hover:border-[#f6f4ee] px-2 py-0.5 text-[10px] text-[#f6f4ee] transition cursor-pointer"
            title="Download Jupyter Notebook (.ipynb)"
          >
            <Download className="h-3 w-3 text-[#e06c43]" />
            .ipynb
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 border border-[#3e4350] hover:border-[#f6f4ee] px-2 py-0.5 text-[10px] text-[#f6f4ee] transition cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3 text-[#4ade80]" /> : <Copy className="h-3 w-3" />}
            {copied ? copiedLabel : copyLabel}
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-[#e8e4da]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

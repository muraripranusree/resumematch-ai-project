import { FileSearch } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0b1f3a] text-white">
            <FileSearch className="h-4 w-4" />
          </div>
          <span className="font-bold text-[#0b1f3a]">ResumeMatch AI</span>
          <span className="text-slate-300">|</span>
          <span>PyMuPDF · scikit-learn · FastAPI · React</span>
        </div>
        <p>100% local analysis — no external AI API key required.</p>
      </div>
    </footer>
  );
}

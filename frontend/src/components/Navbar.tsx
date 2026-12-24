import { FileSearch, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  onNavigateAnalyze: () => void;
  hasResults: boolean;
  onNavigateResults: () => void;
}

export function Navbar({ onNavigateAnalyze, hasResults, onNavigateResults }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b1f3a] text-white shadow-sm transition-transform group-hover:scale-105">
            <FileSearch className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-bold tracking-tight text-[#0b1f3a]">
              ResumeMatch <span className="text-[#2563eb]">AI</span>
            </span>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Smart Resume Analyzer
            </p>
          </div>
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#how-it-works" className="transition-colors hover:text-[#0b1f3a]">
            How It Works
          </a>
          <a href="#analyzer" className="transition-colors hover:text-[#0b1f3a]">
            Analyzer
          </a>
          {hasResults && (
            <button
              type="button"
              onClick={onNavigateResults}
              className="transition-colors hover:text-[#0b1f3a] cursor-pointer"
            >
              Results
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Local NLP · Private
          </span>
          <button
            type="button"
            onClick={onNavigateAnalyze}
            className="rounded-lg bg-[#0b1f3a] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1a3f75] active:scale-[0.98] cursor-pointer"
          >
            Analyze Resume
          </button>
        </div>
      </div>
    </header>
  );
}

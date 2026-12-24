import { useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  FileCheck2,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { SAMPLE_JOBS } from '../data/sampleJob';

interface AnalyzerWorkspaceProps {
  file: File | null;
  jobDescription: string;
  loading: boolean;
  error: string | null;
  onFileChange: (file: File | null) => void;
  onJobDescriptionChange: (value: string) => void;
  onAnalyze: () => void;
  onClearError: () => void;
  onReset: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AnalyzerWorkspace({
  file,
  jobDescription,
  loading,
  error,
  onFileChange,
  onJobDescriptionChange,
  onAnalyze,
  onClearError,
  onReset,
}: AnalyzerWorkspaceProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const wordCount = jobDescription.trim()
    ? jobDescription.trim().split(/\s+/).length
    : 0;

  const handleSelectedFile = (candidate: File | null | undefined) => {
    if (!candidate) return;
    onClearError();
    onFileChange(candidate);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    handleSelectedFile(dropped);
  };

  return (
    <section id="analyzer" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb]">
            Workspace
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0b1f3a] sm:text-3xl">
            Analyze your resume against a job posting
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Upload a text-based PDF resume and paste the full job description to generate a real
            TF-IDF &amp; skill match report.
          </p>
        </div>

        {(file || jobDescription) && (
          <button
            type="button"
            onClick={onReset}
            disabled={loading}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-[#0b1f3a] disabled:opacity-50 sm:self-auto cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Inputs
          </button>
        )}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: PDF Upload */}
          <div className="flex flex-col lg:col-span-5">
            <label className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#0b1f3a]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0b1f3a] text-[11px] font-bold text-white">
                1
              </span>
              Upload Resume (PDF)
            </label>

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="sr-only"
              onChange={(e) => {
                handleSelectedFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`group flex min-h-[260px] flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
                isDragging
                  ? 'border-[#2563eb] bg-blue-50/70'
                  : file
                    ? 'border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50/70'
                    : 'border-slate-300 bg-slate-50/60 hover:border-[#1e4b8f] hover:bg-blue-50/30'
              }`}
            >
              {file ? (
                <div className="flex flex-col items-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shadow-sm">
                    <FileCheck2 className="h-7 w-7" />
                  </div>
                  <p className="mt-4 max-w-[260px] truncate text-sm font-bold text-[#0b1f3a]">
                    {file.name}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {formatFileSize(file.size)} · Ready to analyze
                  </p>
                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        inputRef.current?.click();
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0b1f3a] transition hover:bg-slate-50 cursor-pointer"
                    >
                      Replace PDF
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onFileChange(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b1f3a]/5 text-[#0b1f3a] transition-all group-hover:scale-105 group-hover:bg-[#2563eb]/10 group-hover:text-[#2563eb]">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-[#0b1f3a]">
                    Drag &amp; drop your resume here
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    or <span className="font-semibold text-[#2563eb] underline-offset-2 group-hover:underline">browse files</span> from your computer
                  </p>
                  <span className="mt-4 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
                    PDF only · Max 10 MB · Selectable text
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Job Description */}
          <div className="flex flex-col lg:col-span-7">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="job-description"
                className="flex items-center gap-2 text-sm font-bold text-[#0b1f3a]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0b1f3a] text-[11px] font-bold text-white">
                  2
                </span>
                Paste Job Description
              </label>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-400">Load sample:</span>
                {SAMPLE_JOBS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      onClearError();
                      onJobDescriptionChange(sample.description);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#1a3f75] transition hover:border-[#2563eb]/40 hover:bg-blue-50 cursor-pointer"
                  >
                    <Briefcase className="h-3 w-3" />
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(e) => {
                if (error) onClearError();
                onJobDescriptionChange(e.target.value);
              }}
              placeholder="Paste the complete job description here (responsibilities, required skills, qualifications, tools, etc.)..."
              rows={11}
              className="min-h-[260px] w-full flex-1 resize-y rounded-2xl border border-slate-300 bg-slate-50/40 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 transition focus:border-[#2563eb] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
            />

            <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span>{wordCount} words · {jobDescription.length} characters</span>
              <span>Tip: Include full requirements &amp; responsibilities for best accuracy</span>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div className="flex-1">
              <p className="font-semibold">Unable to analyze resume</p>
              <p className="mt-0.5 text-xs text-rose-700">{error}</p>
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Calls <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[#0b1f3a]">POST /analyze</code>{' '}
            using PyMuPDF extraction and scikit-learn TF-IDF cosine similarity.
          </p>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0b1f3a] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-[#0b1f3a]/20 transition-all hover:bg-[#1a3f75] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Resume...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-sky-300" />
                Analyze Resume
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  FileText,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react';

interface LandingHeroProps {
  onStartAnalyze: () => void;
  onLoadSampleAndScroll: () => void;
}

const FEATURES = [
  {
    icon: FileText,
    title: 'PyMuPDF Text Extraction',
    description:
      'Accurately extracts text, structure, word count, and standard resume sections directly from PDF uploads.',
  },
  {
    icon: Cpu,
    title: 'TF-IDF & Cosine Similarity',
    description:
      'Measures real textual alignment between your resume and the job description using scikit-learn vectorization.',
  },
  {
    icon: Target,
    title: 'Skill & Keyword Gap Detection',
    description:
      'Highlights matched skills, missing requirements, and high-importance job keywords to improve ATS alignment.',
  },
  {
    icon: BarChart3,
    title: 'Actionable Visual Insights',
    description:
      'Interactive charts and prioritized suggestions grounded strictly in your real resume content—never fabricated.',
  },
];

export function LandingHero({ onStartAnalyze, onLoadSampleAndScroll }: LandingHeroProps) {
  return (
    <div id="top">
      {/* Hero Banner */}
      <section className="navy-grid-bg relative overflow-hidden text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-blue-100 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                Zero API Keys Required · Powered by PyMuPDF &amp; scikit-learn
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                Know exactly how well your resume matches{' '}
                <span className="bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">
                  every role.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Upload your PDF resume, paste any target job description, and get an instant,
                transparent breakdown of your match score, missing skills, keyword gaps, and
                honest improvement steps.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onStartAnalyze}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0b1f3a] shadow-lg shadow-slate-950/20 transition-all hover:bg-blue-50 active:scale-[0.98] cursor-pointer"
                >
                  Start Free Analysis
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onLoadSampleAndScroll}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10 cursor-pointer"
                >
                  Try Sample Job Description
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Transparent Scoring Formula
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-sky-300" />
                  Processed Locally
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Never Invents Experience
                </span>
              </div>
            </div>

            {/* Right Visual Preview Card (clearly labeled as illustrative preview) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                      Workflow Preview
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      3-Step Resume Diagnostics
                    </p>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200">
                    FastAPI + NLP
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      step: '01',
                      title: 'Upload PDF Resume',
                      meta: 'Text & section extraction via PyMuPDF',
                    },
                    {
                      step: '02',
                      title: 'Paste Job Description',
                      meta: 'TF-IDF vectorization & skill taxonomy scan',
                    },
                    {
                      step: '03',
                      title: 'Review Real Match Report',
                      meta: 'Exact score, skill gaps, keywords & tips',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#071529]/50 p-3.5"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563eb]/25 text-xs font-bold text-sky-300">
                        {item.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-300">{item.meta}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-100">
                  All percentages and charts are computed live from your uploaded PDF — zero
                  hardcoded or simulated results.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Strip */}
      <section id="how-it-works" className="border-b border-slate-200/80 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb]">
              Built for Real Accuracy
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0b1f3a] sm:text-3xl">
              Clear diagnostics without black-box guesswork
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition-all hover:border-[#1e4b8f]/30 hover:bg-white hover:shadow-md hover:shadow-slate-200/60"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1f3a] text-white transition-colors group-hover:bg-[#2563eb]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[#0b1f3a]">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

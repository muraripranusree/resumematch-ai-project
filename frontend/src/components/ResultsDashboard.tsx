import { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  KeyRound,
  Lightbulb,
  PlusCircle,
  SearchCheck,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalysisResult } from '../types';
import { ScoreGauge } from './ScoreGauge';

interface ResultsDashboardProps {
  result: AnalysisResult;
  onAnalyzeAnother: () => void;
}

const PRIORITY_STYLES: Record<string, { badge: string; border: string; icon: string }> = {
  high: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-200',
    border: 'border-l-rose-500',
    icon: 'text-rose-600',
  },
  medium: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
    border: 'border-l-amber-500',
    icon: 'text-amber-600',
  },
  low: {
    badge: 'bg-blue-50 text-blue-700 ring-blue-200',
    border: 'border-l-blue-500',
    icon: 'text-blue-600',
  },
};

function MetricBar({
  label,
  value,
  sublabel,
  color,
}: {
  label: string;
  value: number;
  sublabel: string;
  color: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-[#0b1f3a]">{label}</span>
        <span className="text-sm font-bold text-[#0b1f3a]">{value.toFixed(1)}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }}
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">{sublabel}</p>
    </div>
  );
}

export function ResultsDashboard({ result, onAnalyzeAnother }: ResultsDashboardProps) {
  const [showPreview, setShowPreview] = useState(false);

  const pieData = [
    { name: 'Matched Skills', value: result.summary.matched_skills_count, color: '#059669' },
    { name: 'Missing Skills', value: result.summary.missing_skills_count, color: '#dc2626' },
  ].filter((d) => d.value > 0);

  const categoryChartData = result.category_breakdown.map((item) => ({
    name: item.category.length > 20 ? `${item.category.slice(0, 18)}…` : item.category,
    fullName: item.category,
    matchedPct: item.percentage,
    matched: item.matched,
    total: item.total,
  }));

  const statsCards = [
    {
      label: 'Matched Skills',
      value: `${result.summary.matched_skills_count} / ${result.summary.jd_skills_count}`,
      hint: 'Detected in both documents',
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Missing Skills',
      value: String(result.summary.missing_skills_count),
      hint: 'Mentioned in JD only',
      icon: AlertTriangle,
      accent: 'text-rose-600 bg-rose-50',
    },
    {
      label: 'Keyword Coverage',
      value: `${result.summary.present_keywords_count} / ${
        result.summary.present_keywords_count + result.summary.missing_keywords_count
      }`,
      hint: 'Top JD terms matched',
      icon: KeyRound,
      accent: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Resume Length',
      value: `${result.summary.resume_word_count} words`,
      hint: `${result.summary.resume_page_count} page(s) · ${result.summary.quantified_metrics_count} metric(s)`,
      icon: FileText,
      accent: 'text-[#0b1f3a] bg-slate-100',
    },
  ];

  return (
    <section
      id="results"
      className="animate-fade-in-up border-t border-slate-200 bg-[#f5f8fc] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1f3a] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sky-200">
              <SearchCheck className="h-3.5 w-3.5" />
              Analysis Report
            </div>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0b1f3a] sm:text-3xl">
              Match Results for <span className="text-[#2563eb]">{result.filename}</span>
            </h2>
            <p className="mt-1 text-xs text-slate-500">{result.scoring_note}</p>
          </div>

          <button
            type="button"
            onClick={onAnalyzeAnother}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0b1f3a] shadow-sm transition hover:bg-slate-50 sm:self-auto cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#2563eb]" />
            Update &amp; Re-Analyze
          </button>
        </div>

        {/* Top Overview: Gauge + Score Bars */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-4">
            <ScoreGauge score={result.overall_score} label={result.fit_label} />
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
            <div>
              <h3 className="text-base font-bold text-[#0b1f3a]">Score Breakdown</h3>
              <p className="mt-1 text-xs text-slate-500">
                Every sub-score below is computed directly by the FastAPI backend using PyMuPDF and
                scikit-learn.
              </p>

              <div className="mt-6 space-y-5">
                <MetricBar
                  label="Skill Match Score"
                  value={result.scores.skill_match_score}
                  color="#059669"
                  sublabel={
                    result.summary.jd_skills_count > 0
                      ? `${result.summary.matched_skills_count} of ${result.summary.jd_skills_count} job-description skills detected in your resume.`
                      : 'No standardized catalog skills detected in the job description.'
                  }
                />
                <MetricBar
                  label="TF-IDF Cosine Similarity"
                  value={result.scores.tfidf_similarity}
                  color="#0b1f3a"
                  sublabel="Raw cosine similarity between unigram/bigram TF-IDF vectors of resume text and job description."
                />
                <MetricBar
                  label="Top Keyword Coverage"
                  value={result.scores.keyword_match_score}
                  color="#2563eb"
                  sublabel={`${result.summary.present_keywords_count} of ${
                    result.summary.present_keywords_count + result.summary.missing_keywords_count
                  } high-importance posting terms appeared in your resume.`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statsCards.map(({ label, value, hint, icon: Icon, accent }) => (
            <div
              key={label}
              className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{label}</p>
                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0b1f3a]">
                  {value}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
              </div>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Category Match Bar Chart */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
            <div className="mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#2563eb]" />
              <div>
                <h3 className="text-base font-bold text-[#0b1f3a]">Match by Skill Category</h3>
                <p className="text-xs text-slate-500">
                  Percentage of job-description skills matched in each category
                </p>
              </div>
            </div>

            {categoryChartData.length > 0 ? (
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={135}
                      tick={{ fontSize: 11, fill: '#0b1f3a', fontWeight: 500 }}
                    />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9' }}
                      formatter={(val: number, _name, props) => {
                        const payload = props?.payload as { matched: number; total: number };
                        return [`${val}% (${payload.matched}/${payload.total} skills)`, 'Match'];
                      }}
                      labelFormatter={(_label, items) =>
                        String(items?.[0]?.payload?.fullName ?? '')
                      }
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="matchedPct" radius={[0, 6, 6, 0]} barSize={20}>
                      {categoryChartData.map((entry) => (
                        <Cell
                          key={entry.fullName}
                          fill={
                            entry.matchedPct >= 75
                              ? '#059669'
                              : entry.matchedPct >= 40
                                ? '#2563eb'
                                : '#0b1f3a'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[220px] items-center justify-center rounded-2xl bg-slate-50 text-sm text-slate-500">
                No skill categories were detected in this job description.
              </div>
            )}
          </div>

          {/* Skills Distribution Donut Chart */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <h3 className="text-base font-bold text-[#0b1f3a]">Skills Coverage Split</h3>
            <p className="text-xs text-slate-500">Matched vs. missing job-description skills</p>

            {pieData.length > 0 ? (
              <>
                <div className="mt-2 h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: number) => [`${val} skills`, 'Count']}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex items-center justify-center gap-5 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                    Matched ({result.summary.matched_skills_count})
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                    Missing ({result.summary.missing_skills_count})
                  </span>
                </div>
              </>
            ) : (
              <div className="mt-4 flex h-[200px] items-center justify-center rounded-2xl bg-slate-50 text-xs text-slate-500">
                No standardized skills found in JD.
              </div>
            )}
          </div>
        </div>

        {/* Matched & Missing Skills Section */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Matched Skills */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-[#0b1f3a]">Matched Skills</h3>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                {result.matched_skills.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Skills found in both your resume and the job description.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {result.matched_skills.length > 0 ? (
                result.matched_skills.map((item) => (
                  <span
                    key={item.skill}
                    title={item.category}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {item.skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  No overlapping standardized skills were detected.
                </p>
              )}
            </div>

            {result.additional_skills.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <PlusCircle className="h-3.5 w-3.5 text-[#2563eb]" />
                  Additional Resume Skills (not listed in JD)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.additional_skills.slice(0, 14).map((item) => (
                    <span
                      key={item.skill}
                      title={item.category}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                    >
                      {item.skill}
                    </span>
                  ))}
                  {result.additional_skills.length > 14 && (
                    <span className="px-2 py-1 text-[11px] font-medium text-slate-400">
                      +{result.additional_skills.length - 14} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Missing Skills */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-rose-600" />
                <h3 className="text-base font-bold text-[#0b1f3a]">Missing Skills</h3>
              </div>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                {result.missing_skills.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Skills mentioned in the job description that were not found in your resume. Only add
              ones you genuinely possess.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {result.missing_skills.length > 0 ? (
                result.missing_skills.map((item) => (
                  <span
                    key={item.skill}
                    title={item.category}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800"
                  >
                    <XCircle className="h-3.5 w-3.5 text-rose-600" />
                    {item.skill}
                    <span className="text-[10px] font-medium text-rose-500">
                      · {item.category}
                    </span>
                  </span>
                ))
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Every standardized skill detected in this job description is already in your
                  resume!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Keyword Analysis */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#2563eb]" />
              <div>
                <h3 className="text-base font-bold text-[#0b1f3a]">
                  Important Job-Description Keyword Analysis
                </h3>
                <p className="text-xs text-slate-500">
                  Top terms ranked by TF-IDF importance inside the job description
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-rose-600">{result.missing_keywords.length} Missing</span>
              <span className="text-slate-300">|</span>
              <span className="text-emerald-600">{result.present_keywords.length} Present</span>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Missing keywords table */}
            <div>
              <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                Missing Important Keywords
              </h4>
              {result.missing_keywords.length > 0 ? (
                <div className="space-y-2.5">
                  {result.missing_keywords.map((kw) => (
                    <div
                      key={kw.keyword}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0b1f3a]">{kw.keyword}</span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {kw.jd_count}× in JD · {kw.importance.toFixed(0)}% weight
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-rose-500"
                          style={{ width: `${kw.importance}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                  Great job — all top keywords from the job description appear in your resume!
                </p>
              )}
            </div>

            {/* Present keywords */}
            <div>
              <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                Keywords Already Present
              </h4>
              {result.present_keywords.length > 0 ? (
                <div className="space-y-2.5">
                  {result.present_keywords.map((kw) => (
                    <div
                      key={kw.keyword}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0b1f3a]">{kw.keyword}</span>
                        <span className="text-[11px] font-medium text-emerald-700">
                          {kw.resume_count}× in resume · {kw.jd_count}× in JD
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${kw.importance}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
                  None of the top weighted JD terms were found verbatim in your resume.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recommendations & Section Checks */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Actionable Suggestions */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-8">
            <div className="mb-4 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#2563eb]" />
              <div>
                <h3 className="text-base font-bold text-[#0b1f3a]">
                  Actionable Improvement Recommendations
                </h3>
                <p className="text-xs text-slate-500">
                  Evidence-based suggestions strictly derived from detected gaps — we never invent
                  experience or qualifications.
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              {result.suggestions.map((item, idx) => {
                const style = PRIORITY_STYLES[item.priority] ?? PRIORITY_STYLES.low;
                return (
                  <div
                    key={`${item.title}-${idx}`}
                    className={`rounded-2xl border border-slate-200 border-l-4 ${style.border} bg-slate-50/50 p-4`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ${style.badge}`}
                      >
                        {item.priority} priority
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {item.category}
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-bold text-[#0b1f3a]">{item.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resume Sections & Honesty Note */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-[#0b1f3a]">Detected Resume Sections</h3>
              <p className="mt-1 text-xs text-slate-500">
                Standard ATS headings scanned in your PDF text
              </p>

              <ul className="mt-4 space-y-2.5">
                {result.sections.map((sec) => (
                  <li
                    key={sec.section}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-medium text-[#0b1f3a]">{sec.section}</span>
                    {sec.present ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Found
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                        <XCircle className="h-4 w-4 text-slate-300" />
                        Not detected
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#1e4b8f]/20 bg-[#0b1f3a] p-5 text-white shadow-sm">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                <div>
                  <h4 className="text-sm font-bold">Integrity First</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Use these missing skills and keywords strictly as a checklist against your real
                    background. Never fabricate degrees, roles, or tools you haven&apos;t used.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Extracted Text Preview */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-[#0b1f3a] transition hover:bg-slate-50/70 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#2563eb]" />
              Extracted PDF Text Preview (first 600 characters)
            </span>
            {showPreview ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </button>
          {showPreview && (
            <div className="border-t border-slate-100 px-6 py-4">
              <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700">
                {result.resume_preview}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

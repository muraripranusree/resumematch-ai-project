export interface ScoreBreakdown {
  tfidf_similarity: number;
  skill_match_score: number;
  keyword_match_score: number;
}

export interface AnalysisSummary {
  resume_word_count: number;
  resume_page_count: number;
  jd_word_count: number;
  jd_skills_count: number;
  matched_skills_count: number;
  missing_skills_count: number;
  present_keywords_count: number;
  missing_keywords_count: number;
  quantified_metrics_count: number;
}

export interface SkillItem {
  skill: string;
  category: string;
}

export interface CategoryBreakdownItem {
  category: string;
  matched: number;
  total: number;
  percentage: number;
}

export interface KeywordItem {
  keyword: string;
  importance: number;
  jd_count: number;
  resume_count: number;
}

export interface SectionCheck {
  section: string;
  present: boolean;
}

export interface SuggestionItem {
  priority: 'high' | 'medium' | 'low' | string;
  category: string;
  title: string;
  description: string;
}

export interface AnalysisResult {
  filename: string;
  overall_score: number;
  fit_label: string;
  scoring_note: string;
  scores: ScoreBreakdown;
  summary: AnalysisSummary;
  matched_skills: SkillItem[];
  missing_skills: SkillItem[];
  additional_skills: SkillItem[];
  category_breakdown: CategoryBreakdownItem[];
  present_keywords: KeywordItem[];
  missing_keywords: KeywordItem[];
  sections: SectionCheck[];
  suggestions: SuggestionItem[];
  resume_preview: string;
}

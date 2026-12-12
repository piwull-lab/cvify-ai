import type {
  AIJobOptimizerResult,
  AIReviewResult,
  AISkillsSuggestionResult,
  CVData,
  EducationItem,
  ExperienceItem,
  SkillsData,
} from '../types/cv';

async function postAI<T>(endpoint: string, payload: unknown): Promise<T> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Permintaan AI gagal (HTTP ${res.status}).`);
  }
  return data;
}

export async function generateAISummary(params: {
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: SkillsData;
  targetRole: string;
  currentSummary: string;
  mode: 'generate' | 'improve';
}): Promise<{ summary: string }> {
  return postAI<{ summary: string }>('/api/ai/summary', params);
}

export async function improveAIExperience(params: {
  company: string;
  position: string;
  startYear: string;
  endYear: string;
  description: string;
}): Promise<{ improvedDescription: string; notes: string }> {
  return postAI<{ improvedDescription: string; notes: string }>('/api/ai/experience', params);
}

export async function suggestAISkills(params: {
  education: EducationItem[];
  experience: ExperienceItem[];
  targetRole: string;
  currentSkills: SkillsData;
}): Promise<AISkillsSuggestionResult> {
  return postAI<AISkillsSuggestionResult>('/api/ai/skills', params);
}

export async function reviewCVWithAI(cvData: CVData): Promise<AIReviewResult> {
  return postAI<AIReviewResult>('/api/ai/review', { cvData });
}

export async function optimizeCVForJob(params: {
  cvData: CVData;
  jobDescription: string;
}): Promise<AIJobOptimizerResult> {
  return postAI<AIJobOptimizerResult>('/api/ai/optimize-job', params);
}

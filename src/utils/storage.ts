import type { CVData, CVTemplateId } from '../types/cv';
import { EMPTY_CV_DATA } from '../types/cv';

const STORAGE_KEYS = {
  CV_DATA: 'cvify_ai_cv_data_v1',
  TEMPLATE: 'cvify_ai_template_v1',
  LAST_SAVED: 'cvify_ai_last_saved_v1',
} as const;

export function loadCVData(): CVData {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CV_DATA);
    if (!raw) return structuredClone(EMPTY_CV_DATA);
    const parsed = JSON.parse(raw) as Partial<CVData>;
    return {
      personal: { ...EMPTY_CV_DATA.personal, ...(parsed.personal ?? {}) },
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      education: Array.isArray(parsed.education) ? parsed.education : structuredClone(EMPTY_CV_DATA.education),
      noWorkExperience: Boolean(parsed.noWorkExperience),
      experience: Array.isArray(parsed.experience) ? parsed.experience : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      skills: {
        hardSkills: Array.isArray(parsed.skills?.hardSkills) ? parsed.skills.hardSkills : [],
        softSkills: Array.isArray(parsed.skills?.softSkills) ? parsed.skills.softSkills : [],
        languages: Array.isArray(parsed.skills?.languages) ? parsed.skills.languages : [],
      },
      certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
    };
  } catch {
    return structuredClone(EMPTY_CV_DATA);
  }
}

export function saveCVData(data: CVData): string {
  const timestamp = new Date().toISOString();
  localStorage.setItem(STORAGE_KEYS.CV_DATA, JSON.stringify(data));
  localStorage.setItem(STORAGE_KEYS.LAST_SAVED, timestamp);
  return timestamp;
}

export function loadSelectedTemplate(): CVTemplateId {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.TEMPLATE);
    if (val === 'modern' || val === 'minimalist' || val === 'corporate') {
      return val;
    }
    return 'modern';
  } catch {
    return 'modern';
  }
}

export function saveSelectedTemplate(templateId: CVTemplateId): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TEMPLATE, templateId);
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadLastSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.LAST_SAVED);
  } catch {
    return null;
  }
}

export function clearAllCVStorage(): void {
  localStorage.removeItem(STORAGE_KEYS.CV_DATA);
  localStorage.removeItem(STORAGE_KEYS.TEMPLATE);
  localStorage.removeItem(STORAGE_KEYS.LAST_SAVED);
}

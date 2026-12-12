export type CVTemplateId = 'modern' | 'minimalist' | 'corporate';

export interface PersonalInfo {
  fullName: string;
  targetRole: string;
  email: string;
  phone: string;
  city: string;
  linkedin: string;
  website: string;
  photoDataUrl: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  major: string;
  degree: string;
  startYear: string;
  endYear: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  startYear: string;
  endYear: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string;
  link: string;
}

export interface SkillsData {
  hardSkills: string[];
  softSkills: string[];
  languages: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  link: string;
}

export interface CVData {
  personal: PersonalInfo;
  summary: string;
  education: EducationItem[];
  noWorkExperience: boolean;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillsData;
  certifications: CertificationItem[];
}

export interface AIReviewResult {
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  structureEvaluation: string;
  wordingSuggestions: {
    section: string;
    original: string;
    suggested: string;
    reason: string;
  }[];
}

export interface AIJobOptimizerResult {
  relevantSkills: string[];
  recommendedKeywords: string[];
  sectionsToImprove: {
    section: string;
    recommendation: string;
  }[];
  summaryAdvice: string;
}

export interface AISkillsSuggestionResult {
  hardSkills: string[];
  softSkills: string[];
  rationale: string;
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export const EMPTY_CV_DATA: CVData = {
  personal: {
    fullName: '',
    targetRole: '',
    email: '',
    phone: '',
    city: '',
    linkedin: '',
    website: '',
    photoDataUrl: '',
  },
  summary: '',
  education: [
    {
      id: 'edu_default_1',
      institution: '',
      major: '',
      degree: '',
      startYear: '',
      endYear: '',
      description: '',
    },
  ],
  noWorkExperience: false,
  experience: [],
  projects: [],
  skills: {
    hardSkills: [],
    softSkills: [],
    languages: [],
  },
  certifications: [],
};

export const SAMPLE_CV_DATA: CVData = {
  personal: {
    fullName: 'Raka Pratama Wijaya',
    targetRole: 'Product & Business Analyst',
    email: 'raka.pratama@email.com',
    phone: '0812-3456-7890',
    city: 'Jakarta Selatan',
    linkedin: 'linkedin.com/in/rakapratama',
    website: 'rakapratama.id',
    photoDataUrl: '/src/assets/images/avatar_cv_sample_1797061554918.jpg',
  },
  summary:
    'Lulusan Sistem Informasi dengan ketertarikan kuat pada analisis produk digital, pengolahan data bisnis, dan perancangan pengalaman pengguna. Berpengalaman mengelola riset pengguna serta menyusun laporan KPI pada program magang di perusahaan teknologi finansial. Terbiasa bekerja lintas tim dengan pendekatan terstruktur dan berorientasi pada solusi.',
  education: [
    {
      id: 'edu_sample_1',
      institution: 'Universitas Indonesia',
      major: 'Sistem Informasi',
      degree: 'S1 (Sarjana Komputer)',
      startYear: '2020',
      endYear: '2024',
      description:
        'IPK 3.78/4.00. Aktif sebagai Asisten Dosen mata kuliah Basis Data dan Analisis Proses Bisnis.',
    },
  ],
  noWorkExperience: false,
  experience: [
    {
      id: 'exp_sample_1',
      company: 'PT FinTech Nusantara',
      position: 'Product Analyst Intern',
      startYear: 'Feb 2024',
      endYear: 'Jul 2024',
      description:
        '• Menganalisis alur onboarding pengguna aplikasi seluler dan mengidentifikasi hambatan utama pada tahap verifikasi akun.\n• Menyusun dashboard pelacakan metrik mingguan menggunakan SQL dan Google Looker Studio untuk tim produk.\n• Berkolaborasi dengan desainer UI/UX dan engineer dalam merumuskan prioritas perbaikan fitur.',
    },
    {
      id: 'exp_sample_2',
      company: 'Himpunan Mahasiswa Sistem Informasi',
      position: 'Kepala Divisi Riset & Pengembangan',
      startYear: '2022',
      endYear: '2023',
      description:
        '• Mengoordinasikan survei kebutuhan karier mahasiswa yang diikuti oleh lebih dari 400 responden.\n• Merancang lokakarya persiapan karier dan bedah portofolio bersama praktisi industri.',
    },
  ],
  projects: [
    {
      id: 'proj_sample_1',
      name: 'Dasbor Pemantauan Retensi Pengguna UMKM',
      description:
        'Merancang prototipe analitik untuk memantau tingkat retensi merchant dan segmentasi transaksi bulanan.',
      technologies: 'SQL, Python, Looker Studio, Figma',
      link: 'github.com/rakapratama/umkm-retention',
    },
  ],
  skills: {
    hardSkills: ['SQL', 'Google Looker Studio', 'Microsoft Excel', 'Product Analytics', 'Figma', 'User Research'],
    softSkills: ['Komunikasi Lintas Tim', 'Pemecahan Masalah', 'Berpikir Analitis', 'Manajemen Waktu'],
    languages: ['Bahasa Indonesia (Aktif)', 'Bahasa Inggris (Menengah-Atas)'],
  },
  certifications: [
    {
      id: 'cert_sample_1',
      name: 'Google Data Analytics Professional Certificate',
      issuer: 'Coursera / Google',
      year: '2024',
      link: '',
    },
  ],
};

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  Check,
  Download,
  Eye,
  FolderGit2,
  GraduationCap,
  ImagePlus,
  Loader2,
  Maximize2,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CVData,
  CVTemplateId,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
} from '../types/cv';
import { createId, EMPTY_CV_DATA, SAMPLE_CV_DATA } from '../types/cv';
import {
  clearAllCVStorage,
  saveCVData,
  saveSelectedTemplate,
} from '../utils/storage';
import { exportCVToPDF } from '../utils/pdfExport';
import { generateAISummary, improveAIExperience } from '../services/aiClient';
import { CVPreview } from './CVPreview';
import { AIAssistantPanel } from './AIAssistantPanel';

interface CVBuilderProps {
  initialData: CVData;
  initialTemplate: CVTemplateId;
  initialLastSaved: string | null;
  onBackHome: () => void;
}

type BuilderSection =
  | 'personal'
  | 'summary'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'ai';

const SECTIONS: { id: BuilderSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'personal', label: 'Data Pribadi', icon: User },
  { id: 'summary', label: 'Ringkasan', icon: Sparkles },
  { id: 'education', label: 'Pendidikan', icon: GraduationCap },
  { id: 'experience', label: 'Pengalaman', icon: Briefcase },
  { id: 'projects', label: 'Proyek', icon: FolderGit2 },
  { id: 'skills', label: 'Skill', icon: Wrench },
  { id: 'certifications', label: 'Sertifikasi', icon: Award },
  { id: 'ai', label: 'Asisten AI', icon: Sparkles },
];

const TEMPLATES: { id: CVTemplateId; label: string }[] = [
  { id: 'modern', label: 'Modern Professional' },
  { id: 'minimalist', label: 'Minimalist Clean' },
  { id: 'corporate', label: 'Corporate Classic' },
];

function formatTimeIndo(iso: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const CVBuilder: React.FC<CVBuilderProps> = ({
  initialData,
  initialTemplate,
  initialLastSaved,
  onBackHome,
}) => {
  const [cvData, setCvData] = useState<CVData>(initialData);
  const [templateId, setTemplateId] = useState<CVTemplateId>(initialTemplate);
  const [activeSection, setActiveSection] = useState<BuilderSection>('personal');
  const [mobileView, setMobileView] = useState<'form' | 'preview'>('form');
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const [lastSavedIso, setLastSavedIso] = useState<string | null>(initialLastSaved);
  const [isSaving, setIsSaving] = useState(false);

  // Notifications & Confirmations
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<null | 'reset' | 'clear' | 'sample'>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Inline Validation errors
  const [emailError, setEmailError] = useState<string | null>(null);

  // AI Summary states
  const [summaryAiLoading, setSummaryAiLoading] = useState(false);
  const [summaryAiError, setSummaryAiError] = useState<string | null>(null);
  const [draftSummaryAi, setDraftSummaryAi] = useState<string | null>(null);

  // AI Experience states (per experience ID)
  const [expAiLoadingId, setExpAiLoadingId] = useState<string | null>(null);
  const [expAiError, setExpAiError] = useState<{ id: string; message: string } | null>(null);
  const [expAiDraft, setExpAiDraft] = useState<{
    id: string;
    text: string;
    notes: string;
  } | null>(null);

  // Skill inputs
  const [hardSkillInput, setHardSkillInput] = useState('');
  const [softSkillInput, setSoftSkillInput] = useState('');
  const [languageInput, setLanguageInput] = useState('');

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Auto-save cvData to localStorage (debounced 400ms)
  useEffect(() => {
    setIsSaving(true);
    const timer = setTimeout(() => {
      const ts = saveCVData(cvData);
      setLastSavedIso(ts);
      setIsSaving(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [cvData]);

  // Persist template selection
  useEffect(() => {
    saveSelectedTemplate(templateId);
  }, [templateId]);

  const validateEmail = (val: string) => {
    if (!val.trim()) {
      setEmailError(null);
      return;
    }
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    setEmailError(valid ? null : 'Format email tidak valid (contoh: nama@email.com).');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Harap pilih file gambar (JPG atau PNG).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Ukuran foto maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 360;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
        setCvData((prev) => ({
          ...prev,
          personal: { ...prev.personal, photoDataUrl: resizedDataUrl },
        }));
        showToast('success', 'Foto profil berhasil ditambahkan.');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleManualSave = () => {
    const ts = saveCVData(cvData);
    saveSelectedTemplate(templateId);
    setLastSavedIso(ts);
    showToast('success', 'CV berhasil disimpan di browser Anda.');
  };

  const handleConfirmAction = () => {
    if (confirmModal === 'sample') {
      setCvData(structuredClone(SAMPLE_CV_DATA));
      setEmailError(null);
      showToast('success', 'Contoh CV berhasil dimuat. Silakan ubah sesuai data Anda.');
    } else if (confirmModal === 'reset') {
      setCvData(structuredClone(EMPTY_CV_DATA));
      setEmailError(null);
      setDraftSummaryAi(null);
      setExpAiDraft(null);
      showToast('success', 'Formulir CV telah direset ke keadaan kosong.');
    } else if (confirmModal === 'clear') {
      clearAllCVStorage();
      setCvData(structuredClone(EMPTY_CV_DATA));
      setTemplateId('modern');
      setLastSavedIso(null);
      setEmailError(null);
      setDraftSummaryAi(null);
      setExpAiDraft(null);
      showToast('success', 'Seluruh data CV telah dihapus dari penyimpanan browser.');
    }
    setConfirmModal(null);
  };

  const handleDownloadPdf = async () => {
    if (!cvData.personal.fullName.trim()) {
      showToast('error', 'Isi Nama Lengkap Anda terlebih dahulu sebelum mengunduh PDF.');
      setActiveSection('personal');
      setMobileView('form');
      return;
    }
    setPdfLoading(true);
    try {
      const fileName = await exportCVToPDF(cvData, templateId);
      showToast('success', `Berhasil mengunduh ${fileName}`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal membuat file PDF. Silakan coba lagi.'
      );
    } finally {
      setPdfLoading(false);
    }
  };

  // AI Summary Handlers
  const handleSummaryAI = async (mode: 'generate' | 'improve') => {
    setSummaryAiLoading(true);
    setSummaryAiError(null);
    try {
      const res = await generateAISummary({
        education: cvData.education,
        experience: cvData.experience,
        skills: cvData.skills,
        targetRole: cvData.personal.targetRole,
        currentSummary: cvData.summary,
        mode,
      });
      setDraftSummaryAi(res.summary);
    } catch (err) {
      setSummaryAiError(err instanceof Error ? err.message : 'Gagal membuat ringkasan AI.');
    } finally {
      setSummaryAiLoading(false);
    }
  };

  // AI Experience Handler
  const handleExperienceAI = async (exp: ExperienceItem) => {
    setExpAiLoadingId(exp.id);
    setExpAiError(null);
    try {
      const res = await improveAIExperience({
        company: exp.company,
        position: exp.position,
        startYear: exp.startYear,
        endYear: exp.endYear,
        description: exp.description,
      });
      setExpAiDraft({
        id: exp.id,
        text: res.improvedDescription,
        notes: res.notes,
      });
    } catch (err) {
      setExpAiError({
        id: exp.id,
        message: err instanceof Error ? err.message : 'Gagal memperbaiki deskripsi pengalaman.',
      });
    } finally {
      setExpAiLoadingId(null);
    }
  };

  // Repeatable list helpers
  const addEducation = () => {
    const newItem: EducationItem = {
      id: createId('edu'),
      institution: '',
      major: '',
      degree: '',
      startYear: '',
      endYear: '',
      description: '',
    };
    setCvData((prev) => ({ ...prev, education: [...prev.education, newItem] }));
  };

  const updateEducation = (id: string, patch: Partial<EducationItem>) => {
    setCvData((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const removeEducation = (id: string) => {
    setCvData((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  const addExperience = () => {
    const newItem: ExperienceItem = {
      id: createId('exp'),
      company: '',
      position: '',
      startYear: '',
      endYear: '',
      description: '',
    };
    setCvData((prev) => ({
      ...prev,
      noWorkExperience: false,
      experience: [...prev.experience, newItem],
    }));
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    setCvData((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const removeExperience = (id: string) => {
    setCvData((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  const addProject = () => {
    const newItem: ProjectItem = {
      id: createId('proj'),
      name: '',
      description: '',
      technologies: '',
      link: '',
    };
    setCvData((prev) => ({ ...prev, projects: [...prev.projects, newItem] }));
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    setCvData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const removeProject = (id: string) => {
    setCvData((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  };

  const addCertification = () => {
    const newItem: CertificationItem = {
      id: createId('cert'),
      name: '',
      issuer: '',
      year: '',
      link: '',
    };
    setCvData((prev) => ({ ...prev, certifications: [...prev.certifications, newItem] }));
  };

  const updateCertification = (id: string, patch: Partial<CertificationItem>) => {
    setCvData((prev) => ({
      ...prev,
      certifications: prev.certifications.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const removeCertification = (id: string) => {
    setCvData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((item) => item.id !== id),
    }));
  };

  const addSkillItem = (category: 'hardSkills' | 'softSkills' | 'languages', rawValue: string) => {
    const val = rawValue.trim();
    if (!val) return;
    setCvData((prev) => {
      const exists = prev.skills[category].some((s) => s.toLowerCase() === val.toLowerCase());
      if (exists) return prev;
      return {
        ...prev,
        skills: {
          ...prev.skills,
          [category]: [...prev.skills[category], val],
        },
      };
    });
  };

  const removeSkillItem = (category: 'hardSkills' | 'softSkills' | 'languages', index: number) => {
    setCvData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: prev.skills[category].filter((_, idx) => idx !== index),
      },
    }));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      {/* Toast feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-md ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-white text-emerald-900'
              : 'border-red-200 bg-white text-red-900'
          }`}
        >
          {toast.type === 'success' ? (
            <Check className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Workspace Sub-toolbar */}
      <div className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#142B4A] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Beranda
            </button>
            <span className="hidden h-4 w-px bg-[#E2E8F0] sm:inline-block" aria-hidden="true" />
            <div className="text-xs text-[#64748B]">
              {isSaving
                ? 'Menyimpan perubahan...'
                : lastSavedIso
                ? `Tersimpan otomatis · ${formatTimeIndo(lastSavedIso)}`
                : 'Penyimpanan otomatis aktif (lokal browser)'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmModal('sample')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
            >
              Muat Contoh CV
            </button>
            <button
              type="button"
              onClick={handleManualSave}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
            >
              <Save className="h-3.5 w-3.5 text-[#2563EB]" />
              Simpan CV
            </button>
            <button
              type="button"
              onClick={() => setConfirmModal('reset')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172033] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset CV
            </button>
            <button
              type="button"
              onClick={() => setConfirmModal('clear')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Seluruh Data
            </button>
            <button
              type="button"
              disabled={pdfLoading}
              onClick={handleDownloadPdf}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#142B4A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3A5F] disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {pdfLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Download CV PDF
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Form / Preview Toggle */}
      <div className="border-b border-[#E2E8F0] bg-white px-4 py-2.5 lg:hidden">
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#F8FAFC] p-1 border border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setMobileView('form')}
            className={`min-h-[40px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === 'form'
                ? 'bg-[#142B4A] text-white'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Edit Form CV
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === 'preview'
                ? 'bg-[#142B4A] text-white'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Live Preview CV
          </button>
        </div>
      </div>

      {/* Main Two-Column Builder */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN: FORM INPUTS */}
          <div
            className={`lg:col-span-6 ${
              mobileView === 'form' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Section Tabs */}
            <div className="mb-5 flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-2">
              {SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const active = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172033]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {sec.label}
                  </button>
                );
              })}
            </div>

            {/* Active Form Card */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              {/* 1. PERSONAL INFO */}
              {activeSection === 'personal' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#142B4A]">
                      Informasi Pribadi
                    </h2>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Data ini akan muncul di bagian header CV Anda.
                    </p>
                  </div>

                  {/* Photo Upload */}
                  <div className="flex flex-wrap items-center gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    {cvData.personal.photoDataUrl ? (
                      <img
                        src={cvData.personal.photoDataUrl}
                        alt="Foto profil"
                        className="h-16 w-16 rounded-lg object-cover border border-[#E2E8F0]"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-white text-[#94A3B8]">
                        <User className="h-6 w-6" />
                      </div>
                    )}
                    <div className="flex-1 min-w-[200px]">
                      <p className="text-xs font-semibold text-[#172033]">
                        Foto Profil (Opsional)
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        Disarankan foto formal rasio 1:1. Dapat dibiarkan kosong untuk CV tanpa foto.
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#142B4A] hover:bg-[#EFF6FF]">
                          <ImagePlus className="h-3.5 w-3.5 text-[#2563EB]" />
                          Unggah Foto
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                        </label>
                        {cvData.personal.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setCvData((prev) => ({
                                ...prev,
                                personal: { ...prev.personal, photoDataUrl: '' },
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            Hapus Foto
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#172033]">
                        Nama Lengkap <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={cvData.personal.fullName}
                        onChange={(e) =>
                          setCvData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, fullName: e.target.value },
                          }))
                        }
                        placeholder="Contoh: Nadia Putri Maharani"
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#172033]">
                        Posisi / Pekerjaan yang Diinginkan
                      </label>
                      <input
                        type="text"
                        value={cvData.personal.targetRole}
                        onChange={(e) =>
                          setCvData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, targetRole: e.target.value },
                          }))
                        }
                        placeholder="Contoh: Staf Administrasi, UI/UX Designer, atau Fresh Graduate Akuntansi"
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#172033]">Email</label>
                      <input
                        type="email"
                        value={cvData.personal.email}
                        onChange={(e) => {
                          validateEmail(e.target.value);
                          setCvData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, email: e.target.value },
                          }));
                        }}
                        placeholder="nama@email.com"
                        className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                          emailError
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-[#E2E8F0] focus:border-[#2563EB]'
                        }`}
                      />
                      {emailError && <p className="mt-1 text-xs text-red-600">{emailError}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#172033]">
                        Nomor Telepon / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={cvData.personal.phone}
                        onChange={(e) =>
                          setCvData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, phone: e.target.value },
                          }))
                        }
                        placeholder="0812-xxxx-xxxx"
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#172033]">
                        Kota Domisili
                      </label>
                      <input
                        type="text"
                        value={cvData.personal.city}
                        onChange={(e) =>
                          setCvData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, city: e.target.value },
                          }))
                        }
                        placeholder="Contoh: Bandung, Jawa Barat"
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#172033]">
                        Alamat LinkedIn
                      </label>
                      <input
                        type="text"
                        value={cvData.personal.linkedin}
                        onChange={(e) =>
                          setCvData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, linkedin: e.target.value },
                          }))
                        }
                        placeholder="linkedin.com/in/username"
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#172033]">
                        Website / Portofolio (Opsional)
                      </label>
                      <input
                        type="text"
                        value={cvData.personal.website}
                        onChange={(e) =>
                          setCvData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, website: e.target.value },
                          }))
                        }
                        placeholder="Contoh: portofolio.anda.id atau github.com/username"
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 2. PROFESSIONAL SUMMARY */}
              {activeSection === 'summary' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#142B4A]">
                      Ringkasan Profesional
                    </h2>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Jelaskan secara singkat latar belakang, keahlian utama, dan tujuan karier Anda.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="summary-textarea" className="block text-xs font-semibold text-[#172033]">
                      Deskripsi Diri
                    </label>
                    <textarea
                      id="summary-textarea"
                      rows={5}
                      value={cvData.summary}
                      onChange={(e) =>
                        setCvData((prev) => ({ ...prev, summary: e.target.value }))
                      }
                      placeholder="Tuliskan ringkasan diri singkat, atau klik tombol 'Buat dengan AI' agar Gemini menyusunnya dari data pendidikan, pengalaman, dan skill Anda."
                      className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2.5 text-sm leading-relaxed focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={summaryAiLoading}
                      onClick={() => handleSummaryAI('generate')}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                    >
                      {summaryAiLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      Buat dengan AI
                    </button>

                    <button
                      type="button"
                      disabled={summaryAiLoading || !cvData.summary.trim()}
                      onClick={() => handleSummaryAI('improve')}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#142B4A] bg-white px-4 py-2 text-xs font-semibold text-[#142B4A] hover:bg-[#EFF6FF] disabled:opacity-50 cursor-pointer"
                    >
                      Perbaiki dengan AI
                    </button>
                  </div>

                  {summaryAiError && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <span>{summaryAiError}</span>
                    </div>
                  )}

                  {draftSummaryAi !== null && (
                    <div className="rounded-lg border border-[#2563EB]/30 bg-[#EFF6FF]/60 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#142B4A]">
                          Saran Ringkasan AI (Silakan edit sebelum diterapkan)
                        </p>
                        <button
                          type="button"
                          onClick={() => setDraftSummaryAi(null)}
                          className="text-xs text-[#64748B] hover:text-[#172033] cursor-pointer"
                        >
                          Tutup
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={draftSummaryAi}
                        onChange={(e) => setDraftSummaryAi(e.target.value)}
                        className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm leading-relaxed focus:border-[#2563EB] focus:outline-none"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCvData((prev) => ({ ...prev, summary: draftSummaryAi }));
                            setDraftSummaryAi(null);
                            showToast('success', 'Ringkasan profesional berhasil diterapkan ke CV.');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B4A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E3A5F] cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Terapkan ke CV
                        </button>
                        <button
                          type="button"
                          onClick={() => setDraftSummaryAi(null)}
                          className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172033] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. EDUCATION */}
              {activeSection === 'education' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#142B4A]">Pendidikan</h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Tambahkan riwayat pendidikan formal terakhir Anda.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addEducation}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Pendidikan
                    </button>
                  </div>

                  {cvData.education.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#CBD5E1] p-6 text-center">
                      <p className="text-xs text-[#64748B]">Belum ada data pendidikan.</p>
                      <button
                        type="button"
                        onClick={addEducation}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah Pendidikan Pertama
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cvData.education.map((edu, index) => (
                        <div
                          key={edu.id}
                          className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#142B4A]">
                              Pendidikan {index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeEducation(edu.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-medium text-[#172033]">
                                Nama Institusi / Universitas / Sekolah
                              </label>
                              <input
                                type="text"
                                value={edu.institution}
                                onChange={(e) =>
                                  updateEducation(edu.id, { institution: e.target.value })
                                }
                                placeholder="Contoh: Universitas Gadjah Mada"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Gelar / Jenjang
                              </label>
                              <input
                                type="text"
                                value={edu.degree}
                                onChange={(e) =>
                                  updateEducation(edu.id, { degree: e.target.value })
                                }
                                placeholder="Contoh: S1 / D3 / SMA"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Jurusan / Program Studi
                              </label>
                              <input
                                type="text"
                                value={edu.major}
                                onChange={(e) =>
                                  updateEducation(edu.id, { major: e.target.value })
                                }
                                placeholder="Contoh: Manajemen Bisnis"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Tahun Mulai
                              </label>
                              <input
                                type="text"
                                value={edu.startYear}
                                onChange={(e) =>
                                  updateEducation(edu.id, { startYear: e.target.value })
                                }
                                placeholder="2020"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Tahun Selesai
                              </label>
                              <input
                                type="text"
                                value={edu.endYear}
                                onChange={(e) =>
                                  updateEducation(edu.id, { endYear: e.target.value })
                                }
                                placeholder="2024 atau Sekarang"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="block text-xs font-medium text-[#172033]">
                                Deskripsi Pendidikan (IPK, Organisasi, Prestasi Akademik)
                              </label>
                              <textarea
                                rows={2}
                                value={edu.description}
                                onChange={(e) =>
                                  updateEducation(edu.id, { description: e.target.value })
                                }
                                placeholder="Contoh: IPK 3.65/4.00. Aktif dalam organisasi kemahasiswaan atau mata kuliah relevan."
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 4. WORK EXPERIENCE */}
              {activeSection === 'experience' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#142B4A]">
                        Pengalaman Kerja / Magang
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Cantumkan pekerjaan penuh waktu, magang, paruh waktu, atau organisasi.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addExperience}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Pengalaman
                    </button>
                  </div>

                  {/* Option for users without work experience */}
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#EFF6FF]/50 p-3.5">
                    <input
                      type="checkbox"
                      checked={cvData.noWorkExperience}
                      onChange={(e) =>
                        setCvData((prev) => ({
                          ...prev,
                          noWorkExperience: e.target.checked,
                        }))
                      }
                      className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#142B4A]">
                        Saya belum memiliki pengalaman kerja formal
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
                        Jika dicentang, bagian Pengalaman Kerja akan disembunyikan secara rapi dari CV agar Anda bisa menonjolkan Pendidikan, Proyek, Keahlian, dan Sertifikasi.
                      </p>
                    </div>
                  </label>

                  {!cvData.noWorkExperience && (
                    <>
                      {cvData.experience.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-[#CBD5E1] p-6 text-center">
                          <p className="text-xs text-[#64748B]">
                            Belum ada pengalaman kerja yang ditambahkan.
                          </p>
                          <button
                            type="button"
                            onClick={addExperience}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Tambah Pengalaman Kerja / Magang
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {cvData.experience.map((exp, index) => (
                            <div
                              key={exp.id}
                              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#142B4A]">
                                  Pengalaman {index + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeExperience(exp.id)}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Hapus
                                </button>
                              </div>

                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                  <label className="block text-xs font-medium text-[#172033]">
                                    Nama Perusahaan / Organisasi
                                  </label>
                                  <input
                                    type="text"
                                    value={exp.company}
                                    onChange={(e) =>
                                      updateExperience(exp.id, { company: e.target.value })
                                    }
                                    placeholder="Contoh: PT Teknologi Maju"
                                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                                  />
                                </div>

                                <div>
                                  <label className="block text-xs font-medium text-[#172033]">
                                    Posisi / Jabatan
                                  </label>
                                  <input
                                    type="text"
                                    value={exp.position}
                                    onChange={(e) =>
                                      updateExperience(exp.id, { position: e.target.value })
                                    }
                                    placeholder="Contoh: Marketing Intern"
                                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                                  />
                                </div>

                                <div>
                                  <label className="block text-xs font-medium text-[#172033]">
                                    Tahun / Bulan Mulai
                                  </label>
                                  <input
                                    type="text"
                                    value={exp.startYear}
                                    onChange={(e) =>
                                      updateExperience(exp.id, { startYear: e.target.value })
                                    }
                                    placeholder="Jan 2023"
                                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                                  />
                                </div>

                                <div>
                                  <label className="block text-xs font-medium text-[#172033]">
                                    Tahun / Bulan Selesai
                                  </label>
                                  <input
                                    type="text"
                                    value={exp.endYear}
                                    onChange={(e) =>
                                      updateExperience(exp.id, { endYear: e.target.value })
                                    }
                                    placeholder="Des 2024 atau Sekarang"
                                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                                  />
                                </div>

                                <div className="sm:col-span-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <label className="block text-xs font-medium text-[#172033]">
                                      Deskripsi Pekerjaan &amp; Tanggung Jawab
                                    </label>
                                    <button
                                      type="button"
                                      disabled={expAiLoadingId === exp.id}
                                      onClick={() => handleExperienceAI(exp)}
                                      className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                                    >
                                      {expAiLoadingId === exp.id ? (
                                        <Loader2 className="h-3 w-3 animate-spin" />
                                      ) : (
                                        <Sparkles className="h-3 w-3" />
                                      )}
                                      Rapikan dengan AI
                                    </button>
                                  </div>
                                  <textarea
                                    rows={4}
                                    value={exp.description}
                                    onChange={(e) =>
                                      updateExperience(exp.id, { description: e.target.value })
                                    }
                                    placeholder="Tuliskan tugas sehari-hari Anda, lalu klik 'Rapikan dengan AI' untuk mengubahnya menjadi poin bullet profesional."
                                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm leading-relaxed focus:border-[#2563EB] focus:outline-none"
                                  />
                                </div>
                              </div>

                              {expAiError?.id === exp.id && (
                                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
                                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                                  <span>{expAiError.message}</span>
                                </div>
                              )}

                              {expAiDraft?.id === exp.id && (
                                <div className="rounded-lg border border-[#2563EB]/30 bg-white p-3.5 space-y-2.5">
                                  <div className="flex items-center justify-between">
                                    <p className="text-xs font-bold text-[#142B4A]">
                                      Hasil AI Experience Writer (Edit sebelum diterapkan)
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => setExpAiDraft(null)}
                                      className="text-xs text-[#64748B] hover:text-[#172033] cursor-pointer"
                                    >
                                      Tutup
                                    </button>
                                  </div>
                                  {expAiDraft.notes && (
                                    <p className="text-[11px] text-[#64748B]">{expAiDraft.notes}</p>
                                  )}
                                  <textarea
                                    rows={4}
                                    value={expAiDraft.text}
                                    onChange={(e) =>
                                      setExpAiDraft((prev) =>
                                        prev ? { ...prev, text: e.target.value } : null
                                      )
                                    }
                                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs leading-relaxed focus:border-[#2563EB] focus:outline-none"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateExperience(exp.id, {
                                          description: expAiDraft.text,
                                        });
                                        setExpAiDraft(null);
                                        showToast(
                                          'success',
                                          'Deskripsi pengalaman berhasil diperbarui.'
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 rounded-md bg-[#142B4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3A5F] cursor-pointer"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                      Terapkan ke Pengalaman
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setExpAiDraft(null)}
                                      className="rounded-md border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#64748B] cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* 5. PROJECTS */}
              {activeSection === 'projects' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#142B4A]">
                        Proyek &amp; Portofolio
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Sangat berguna untuk mahasiswa, fresh graduate, dan bidang kreatif/teknis.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addProject}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Proyek
                    </button>
                  </div>

                  {cvData.projects.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#CBD5E1] p-6 text-center">
                      <p className="text-xs text-[#64748B]">Belum ada proyek yang ditambahkan.</p>
                      <button
                        type="button"
                        onClick={addProject}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah Proyek Pertama
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cvData.projects.map((proj, index) => (
                        <div
                          key={proj.id}
                          className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#142B4A]">
                              Proyek {index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeProject(proj.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Nama Proyek
                              </label>
                              <input
                                type="text"
                                value={proj.name}
                                onChange={(e) => updateProject(proj.id, { name: e.target.value })}
                                placeholder="Contoh: Aplikasi Manajemen Kasir UMKM"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Teknologi / Alat yang Digunakan
                              </label>
                              <input
                                type="text"
                                value={proj.technologies}
                                onChange={(e) =>
                                  updateProject(proj.id, { technologies: e.target.value })
                                }
                                placeholder="Contoh: React, TypeScript, Figma, atau Microsoft Excel"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Deskripsi Singkat Proyek
                              </label>
                              <textarea
                                rows={3}
                                value={proj.description}
                                onChange={(e) =>
                                  updateProject(proj.id, { description: e.target.value })
                                }
                                placeholder="Jelaskan peran Anda dan apa yang dihasilkan proyek tersebut."
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Link Proyek (Opsional)
                              </label>
                              <input
                                type="text"
                                value={proj.link}
                                onChange={(e) => updateProject(proj.id, { link: e.target.value })}
                                placeholder="Contoh: github.com/username/proyek"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 6. SKILLS */}
              {activeSection === 'skills' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#142B4A]">
                        Keahlian &amp; Bahasa
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Tambahkan keahlian teknis, non-teknis, serta kemampuan bahasa Anda.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('ai')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Minta Saran Skill AI
                    </button>
                  </div>

                  {/* Hard Skills */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#172033]">Hard Skills</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={hardSkillInput}
                        onChange={(e) => setHardSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkillItem('hardSkills', hardSkillInput);
                            setHardSkillInput('');
                          }
                        }}
                        placeholder="Contoh: Microsoft Excel, SQL, Desain Grafis..."
                        className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          addSkillItem('hardSkills', hardSkillInput);
                          setHardSkillInput('');
                        }}
                        className="rounded-lg bg-[#142B4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3A5F] cursor-pointer"
                      >
                        Tambah
                      </button>
                    </div>
                    {cvData.skills.hardSkills.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {cvData.skills.hardSkills.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#172033]"
                          >
                            {item}
                            <button
                              type="button"
                              aria-label={`Hapus ${item}`}
                              onClick={() => removeSkillItem('hardSkills', idx)}
                              className="text-[#64748B] hover:text-red-600 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Soft Skills */}
                  <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
                    <label className="block text-xs font-semibold text-[#172033]">Soft Skills</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={softSkillInput}
                        onChange={(e) => setSoftSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkillItem('softSkills', softSkillInput);
                            setSoftSkillInput('');
                          }
                        }}
                        placeholder="Contoh: Komunikasi Tim, Pemecahan Masalah, Kepemimpinan..."
                        className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          addSkillItem('softSkills', softSkillInput);
                          setSoftSkillInput('');
                        }}
                        className="rounded-lg bg-[#142B4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3A5F] cursor-pointer"
                      >
                        Tambah
                      </button>
                    </div>
                    {cvData.skills.softSkills.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {cvData.skills.softSkills.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#172033]"
                          >
                            {item}
                            <button
                              type="button"
                              aria-label={`Hapus ${item}`}
                              onClick={() => removeSkillItem('softSkills', idx)}
                              className="text-[#64748B] hover:text-red-600 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Languages */}
                  <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
                    <label className="block text-xs font-semibold text-[#172033]">
                      Kemampuan Bahasa
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={languageInput}
                        onChange={(e) => setLanguageInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkillItem('languages', languageInput);
                            setLanguageInput('');
                          }
                        }}
                        placeholder="Contoh: Bahasa Indonesia (Aktif), Bahasa Inggris (Menengah)"
                        className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          addSkillItem('languages', languageInput);
                          setLanguageInput('');
                        }}
                        className="rounded-lg bg-[#142B4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3A5F] cursor-pointer"
                      >
                        Tambah
                      </button>
                    </div>
                    {cvData.skills.languages.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {cvData.skills.languages.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#172033]"
                          >
                            {item}
                            <button
                              type="button"
                              aria-label={`Hapus ${item}`}
                              onClick={() => removeSkillItem('languages', idx)}
                              className="text-[#64748B] hover:text-red-600 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 7. CERTIFICATIONS */}
              {activeSection === 'certifications' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#142B4A]">
                        Sertifikasi &amp; Pelatihan
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Cantumkan sertifikat kompetensi, kursus, atau lisensi yang relevan.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addCertification}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Sertifikat
                    </button>
                  </div>

                  {cvData.certifications.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#CBD5E1] p-6 text-center">
                      <p className="text-xs text-[#64748B]">Belum ada sertifikat yang ditambahkan.</p>
                      <button
                        type="button"
                        onClick={addCertification}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah Sertifikat Pertama
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cvData.certifications.map((cert, index) => (
                        <div
                          key={cert.id}
                          className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#142B4A]">
                              Sertifikat {index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeCertification(cert.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-medium text-[#172033]">
                                Nama Sertifikat
                              </label>
                              <input
                                type="text"
                                value={cert.name}
                                onChange={(e) =>
                                  updateCertification(cert.id, { name: e.target.value })
                                }
                                placeholder="Contoh: Sertifikat Kompetensi Akuntansi BNSP"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Penerbit
                              </label>
                              <input
                                type="text"
                                value={cert.issuer}
                                onChange={(e) =>
                                  updateCertification(cert.id, { issuer: e.target.value })
                                }
                                placeholder="Contoh: BNSP / Dicoding / Coursera"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-[#172033]">
                                Tahun
                              </label>
                              <input
                                type="text"
                                value={cert.year}
                                onChange={(e) =>
                                  updateCertification(cert.id, { year: e.target.value })
                                }
                                placeholder="2024"
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="block text-xs font-medium text-[#172033]">
                                Link Sertifikat (Opsional)
                              </label>
                              <input
                                type="text"
                                value={cert.link}
                                onChange={(e) =>
                                  updateCertification(cert.id, { link: e.target.value })
                                }
                                placeholder="Contoh: coursera.org/verify/..."
                                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 8. AI ASSISTANT */}
              {activeSection === 'ai' && (
                <AIAssistantPanel
                  cvData={cvData}
                  onAddSkill={(cat, val) => {
                    addSkillItem(cat, val);
                    showToast('success', `"${val}" ditambahkan ke daftar keahlian.`);
                  }}
                  onApplySummaryText={(newSummary) => {
                    setCvData((prev) => ({ ...prev, summary: newSummary }));
                    showToast('success', 'Ringkasan profesional diperbarui dari saran AI.');
                  }}
                />
              )}
            </div>

            {/* Privacy info notice */}
            <p className="mt-4 text-xs leading-relaxed text-[#64748B]">
              Privasi terjaga: Data CV Anda disimpan secara lokal di browser (localStorage) tanpa memerlukan akun. Fitur AI hanya memproses data saat Anda menekan tombol AI.
            </p>
          </div>

          {/* RIGHT COLUMN: LIVE CV PREVIEW */}
          <div
            className={`lg:col-span-6 ${
              mobileView === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="lg:sticky lg:top-20 space-y-3">
              {/* Preview Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F8FAFC] p-1 border border-[#E2E8F0]">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplateId(tpl.id)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        templateId === tpl.id
                          ? 'bg-[#142B4A] text-white'
                          : 'text-[#64748B] hover:text-[#172033]'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFullPreviewOpen(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-[#2563EB]" />
                    Ukuran Penuh
                  </button>
                  <button
                    type="button"
                    disabled={pdfLoading}
                    onClick={handleDownloadPdf}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    {pdfLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    Download CV PDF
                  </button>
                </div>
              </div>

              {/* A4 Preview Frame */}
              <div className="custom-scrollbar overflow-y-auto rounded-xl border border-[#E2E8F0] bg-[#E2E8F0]/50 p-3 sm:p-5 max-h-[calc(100vh-170px)]">
                <div className="mx-auto max-w-[794px]">
                  <CVPreview data={cvData} templateId={templateId} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FULL SIZE PREVIEW MODAL */}
      {fullPreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preview CV Ukuran Penuh"
          className="fixed inset-0 z-50 flex flex-col bg-[#142B4A]/70 backdrop-blur-xs"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display text-sm font-bold text-[#142B4A]">
                Preview Dokumen A4
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-[#F8FAFC] p-1 border border-[#E2E8F0]">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      templateId === tpl.id
                        ? 'bg-[#142B4A] text-white'
                        : 'text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pdfLoading}
                onClick={handleDownloadPdf}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                {pdfLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                Download CV PDF
              </button>
              <button
                type="button"
                onClick={() => setFullPreviewOpen(false)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <X className="h-4 w-4" />
                Tutup
              </button>
            </div>
          </div>

          <div className="custom-scrollbar flex-1 overflow-y-auto p-4 sm:p-8">
            <div className="mx-auto max-w-[794px]">
              <CVPreview data={cvData} templateId={templateId} />
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {confirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B4A]/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-lg">
            <h3 className="font-display text-lg font-bold text-[#142B4A]">
              {confirmModal === 'sample' && 'Muat Contoh CV?'}
              {confirmModal === 'reset' && 'Reset Formulir CV?'}
              {confirmModal === 'clear' && 'Hapus Seluruh Data CV?'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              {confirmModal === 'sample' &&
                'Data formulir saat ini akan digantikan dengan contoh CV lengkap agar Anda dapat langsung mencoba fitur preview, AI, dan ekspor PDF.'}
              {confirmModal === 'reset' &&
                'Semua kolom formulir akan dikosongkan ke kondisi awal. Anda dapat mengisi ulang kapan saja.'}
              {confirmModal === 'clear' &&
                'Tindakan ini akan menghapus seluruh data CV dan pilihan template yang tersimpan di browser Anda secara permanen.'}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white cursor-pointer ${
                  confirmModal === 'clear' || confirmModal === 'reset'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
                }`}
              >
                {confirmModal === 'sample' && 'Ya, Muat Contoh'}
                {confirmModal === 'reset' && 'Ya, Reset CV'}
                {confirmModal === 'clear' && 'Ya, Hapus Permanen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

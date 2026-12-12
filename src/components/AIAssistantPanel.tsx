import React, { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  FileSearch,
  Loader2,
  Plus,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type {
  AIJobOptimizerResult,
  AIReviewResult,
  AISkillsSuggestionResult,
  CVData,
} from '../types/cv';
import {
  optimizeCVForJob,
  reviewCVWithAI,
  suggestAISkills,
} from '../services/aiClient';

interface AIAssistantPanelProps {
  cvData: CVData;
  onAddSkill: (category: 'hardSkills' | 'softSkills', value: string) => void;
  onApplySummaryText: (newSummary: string) => void;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  cvData,
  onAddSkill,
  onApplySummaryText,
}) => {
  const [activeTool, setActiveTool] = useState<'skills' | 'review' | 'optimizer'>('review');

  // Skills state
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [skillsError, setSkillsError] = useState<string | null>(null);
  const [skillsResult, setSkillsResult] = useState<AISkillsSuggestionResult | null>(null);
  const [editableSkillInput, setEditableSkillInput] = useState('');

  // Review state
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewResult, setReviewResult] = useState<AIReviewResult | null>(null);
  const [editedWordingMap, setEditedWordingMap] = useState<Record<number, string>>({});

  // Job optimizer state
  const [jobDesc, setJobDesc] = useState('');
  const [optLoading, setOptLoading] = useState(false);
  const [optError, setOptError] = useState<string | null>(null);
  const [optResult, setOptResult] = useState<AIJobOptimizerResult | null>(null);

  const handleSuggestSkills = async () => {
    setSkillsLoading(true);
    setSkillsError(null);
    try {
      const res = await suggestAISkills({
        education: cvData.education,
        experience: cvData.experience,
        targetRole: cvData.personal.targetRole,
        currentSkills: cvData.skills,
      });
      setSkillsResult(res);
    } catch (err) {
      setSkillsError(err instanceof Error ? err.message : 'Gagal memuat rekomendasi skill.');
    } finally {
      setSkillsLoading(false);
    }
  };

  const handleReviewCV = async () => {
    setReviewLoading(true);
    setReviewError(null);
    try {
      const res = await reviewCVWithAI(cvData);
      setReviewResult(res);
      const initialEdits: Record<number, string> = {};
      res.wordingSuggestions?.forEach((item, idx) => {
        initialEdits[idx] = item.suggested;
      });
      setEditedWordingMap(initialEdits);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Gagal melakukan review CV.');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleOptimizeJob = async () => {
    setOptLoading(true);
    setOptError(null);
    try {
      const res = await optimizeCVForJob({
        cvData,
        jobDescription: jobDesc,
      });
      setOptResult(res);
    } catch (err) {
      setOptError(err instanceof Error ? err.message : 'Gagal menganalisis lowongan.');
    } finally {
      setOptLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#E2E8F0] bg-[#EFF6FF]/60 p-4">
        <p className="text-sm font-semibold text-[#142B4A]">
          Asisten Karier Gemini AI
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
          AI memberikan saran berdasarkan informasi yang Anda isi tanpa mengarang pengalaman atau prestasi. Anda dapat mengedit setiap saran sebelum memasukkannya ke CV.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="grid grid-cols-1 gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTool('review')}
          className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTool === 'review'
              ? 'bg-white text-[#142B4A] shadow-sm'
              : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <FileSearch className="h-3.5 w-3.5" />
          Review CV
        </button>
        <button
          type="button"
          onClick={() => setActiveTool('optimizer')}
          className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTool === 'optimizer'
              ? 'bg-white text-[#142B4A] shadow-sm'
              : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <Briefcase className="h-3.5 w-3.5" />
          Cocokkan Lowongan
        </button>
        <button
          type="button"
          onClick={() => setActiveTool('skills')}
          className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTool === 'skills'
              ? 'bg-white text-[#142B4A] shadow-sm'
              : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <Wand2 className="h-3.5 w-3.5" />
          Rekomendasi Skill
        </button>
      </div>

      {/* TOOL 1: AI CV REVIEWER */}
      {activeTool === 'review' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#142B4A]">
                AI CV Reviewer
              </h3>
              <p className="text-xs text-[#64748B]">
                Evaluasi kelebihan, kekurangan, struktur, dan pilihan kata pada CV Anda saat ini.
              </p>
            </div>
            <button
              type="button"
              disabled={reviewLoading}
              onClick={handleReviewCV}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {reviewLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menganalisis CV...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analisis CV Saya
                </>
              )}
            </button>
          </div>

          {reviewError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{reviewError}</span>
            </div>
          )}

          {reviewResult && (
            <div className="space-y-4 border-t border-[#E2E8F0] pt-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                  Evaluasi Struktur
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#172033]">
                  {reviewResult.structureEvaluation}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <h4 className="text-xs font-bold text-emerald-800">Kelebihan CV</h4>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#172033]">
                    {reviewResult.strengths.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <h4 className="text-xs font-bold text-amber-800">Bagian yang Perlu Ditingkatkan</h4>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#172033]">
                    {reviewResult.weaknesses.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1 text-amber-700">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                  Saran Perbaikan Konkret
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#172033]">
                  {reviewResult.improvements.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono font-semibold text-[#2563EB]">{idx + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {reviewResult.wordingSuggestions.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                    Saran Kalimat Lebih Profesional (Dapat Diedit)
                  </h4>
                  <div className="mt-2 space-y-3">
                    {reviewResult.wordingSuggestions.map((item, idx) => {
                      const editedVal = editedWordingMap[idx] ?? item.suggested;
                      const isSummary = item.section.toLowerCase().includes('ringkasan') || item.section.toLowerCase().includes('summary');
                      return (
                        <div
                          key={idx}
                          className="rounded-lg border border-[#E2E8F0] bg-white p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#142B4A]">{item.section}</span>
                            <span className="text-[11px] text-[#64748B]">{item.reason}</span>
                          </div>
                          {item.original && (
                            <p className="text-xs text-[#64748B]">
                              <span className="font-medium">Asli:</span> {item.original}
                            </p>
                          )}
                          <textarea
                            rows={2}
                            value={editedVal}
                            onChange={(e) =>
                              setEditedWordingMap((prev) => ({ ...prev, [idx]: e.target.value }))
                            }
                            className="w-full rounded-md border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                          />
                          {isSummary && (
                            <button
                              type="button"
                              onClick={() => onApplySummaryText(editedVal)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Terapkan ke Ringkasan
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TOOL 2: AI JOB DESCRIPTION OPTIMIZER */}
      {activeTool === 'optimizer' && (
        <div className="space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#142B4A]">
              AI Job Description Optimizer
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Tempelkan deskripsi lowongan pekerjaan yang Anda incar untuk membandingkannya dengan CV Anda saat ini.
            </p>
          </div>

          <div>
            <label htmlFor="job-desc-input" className="block text-xs font-semibold text-[#172033]">
              Deskripsi Lowongan Pekerjaan
            </label>
            <textarea
              id="job-desc-input"
              rows={5}
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Contoh: Kami mencari Junior Data Analyst yang menguasai SQL, Excel, visualisasi data, dan mampu bekerja sama dengan tim produk..."
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={optLoading || jobDesc.trim().length < 20}
            onClick={handleOptimizeJob}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 cursor-pointer"
          >
            {optLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Membandingkan dengan Lowongan...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Bandingkan &amp; Optimalkan
              </>
            )}
          </button>

          {optError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{optError}</span>
            </div>
          )}

          {optResult && (
            <div className="space-y-4 border-t border-[#E2E8F0] pt-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                  Ringkasan Kesesuaian
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#172033]">
                  {optResult.summaryAdvice}
                </p>
              </div>

              {optResult.relevantSkills.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#142B4A]">Skill yang Relevan dengan Lowongan</h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#172033]">
                    {optResult.relevantSkills.join(' · ')}
                  </p>
                </div>
              )}

              {optResult.recommendedKeywords.length > 0 && (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <h4 className="text-xs font-bold text-[#142B4A]">
                    Kata Kunci yang Sesuai (Klik untuk tambah ke Hard Skills jika Anda menguasainya)
                  </h4>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {optResult.recommendedKeywords.map((kw, idx) => {
                      const alreadyAdded = cvData.skills.hardSkills.some(
                        (s) => s.toLowerCase() === kw.toLowerCase()
                      );
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => onAddSkill('hardSkills', kw)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            alreadyAdded
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-[#E2E8F0] bg-white text-[#172033] hover:border-[#2563EB] hover:text-[#2563EB]'
                          }`}
                        >
                          {alreadyAdded ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Plus className="h-3 w-3" />
                          )}
                          {kw}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {optResult.sectionsToImprove.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                    Bagian CV yang Perlu Disesuaikan
                  </h4>
                  <div className="mt-2 space-y-2">
                    {optResult.sectionsToImprove.map((sec, idx) => (
                      <div key={idx} className="rounded-lg border border-[#E2E8F0] bg-white p-3">
                        <p className="text-xs font-bold text-[#142B4A]">{sec.section}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                          {sec.recommendation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TOOL 3: AI SKILLS SUGGESTION */}
      {activeTool === 'skills' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#142B4A]">
                AI Skills Suggestion
              </h3>
              <p className="text-xs text-[#64748B]">
                Rekomendasi skill berdasarkan pendidikan, pengalaman, dan posisi target Anda. Tambahkan hanya skill yang benar-benar Anda kuasai.
              </p>
            </div>
            <button
              type="button"
              disabled={skillsLoading}
              onClick={handleSuggestSkills}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {skillsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mencari Rekomendasi...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Dapatkan Rekomendasi Skill
                </>
              )}
            </button>
          </div>

          {skillsError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{skillsError}</span>
            </div>
          )}

          {skillsResult && (
            <div className="space-y-4 border-t border-[#E2E8F0] pt-4">
              {skillsResult.rationale && (
                <p className="text-xs leading-relaxed text-[#64748B]">{skillsResult.rationale}</p>
              )}

              <div>
                <h4 className="text-xs font-bold text-[#142B4A]">Saran Hard Skills</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {skillsResult.hardSkills.map((skill, idx) => {
                    const added = cvData.skills.hardSkills.some(
                      (s) => s.toLowerCase() === skill.toLowerCase()
                    );
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={added}
                        onClick={() => onAddSkill('hardSkills', skill)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          added
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-[#E2E8F0] bg-white text-[#172033] hover:border-[#2563EB] hover:text-[#2563EB]'
                        }`}
                      >
                        {added ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#142B4A]">Saran Soft Skills</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {skillsResult.softSkills.map((skill, idx) => {
                    const added = cvData.skills.softSkills.some(
                      (s) => s.toLowerCase() === skill.toLowerCase()
                    );
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={added}
                        onClick={() => onAddSkill('softSkills', skill)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          added
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-[#E2E8F0] bg-white text-[#172033] hover:border-[#2563EB] hover:text-[#2563EB]'
                        }`}
                      >
                        {added ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] pt-3">
                <label className="block text-xs font-medium text-[#64748B]">
                  Atau sesuaikan &amp; tambahkan manual ke Hard Skills:
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={editableSkillInput}
                    onChange={(e) => setEditableSkillInput(e.target.value)}
                    placeholder="Ketik skill yang ingin ditambahkan..."
                    className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (editableSkillInput.trim()) {
                        onAddSkill('hardSkills', editableSkillInput.trim());
                        setEditableSkillInput('');
                      }
                    }}
                    className="rounded-lg bg-[#142B4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3A5F] cursor-pointer"
                  >
                    Tambah
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

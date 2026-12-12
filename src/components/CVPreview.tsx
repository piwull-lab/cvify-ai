import React from 'react';
import type { CVData, CVTemplateId } from '../types/cv';

interface CVPreviewProps {
  data: CVData;
  templateId: CVTemplateId;
  compact?: boolean;
}

export const CVPreview: React.FC<CVPreviewProps> = ({ data, templateId, compact = false }) => {
  const { personal, summary, education, noWorkExperience, experience, projects, skills, certifications } = data;

  const fullName = personal.fullName.trim() || 'Nama Lengkap Anda';
  const targetRole = personal.targetRole.trim();

  const contacts = [
    personal.email.trim(),
    personal.phone.trim(),
    personal.city.trim(),
    personal.linkedin.trim(),
    personal.website.trim(),
  ].filter(Boolean);

  const validExp = experience.filter(
    (item) => item.company.trim() || item.position.trim() || item.description.trim()
  );
  const validEdu = education.filter(
    (item) => item.institution.trim() || item.major.trim() || item.degree.trim() || item.description.trim()
  );
  const validProjects = projects.filter(
    (item) => item.name.trim() || item.description.trim() || item.technologies.trim()
  );
  const validCerts = certifications.filter((item) => item.name.trim() || item.issuer.trim());

  const hasSkills =
    skills.hardSkills.length > 0 || skills.softSkills.length > 0 || skills.languages.length > 0;

  const hasAnyContent =
    Boolean(personal.fullName.trim()) ||
    Boolean(summary.trim()) ||
    validExp.length > 0 ||
    validEdu.length > 0 ||
    validProjects.length > 0 ||
    hasSkills ||
    validCerts.length > 0;

  const renderSectionTitle = (title: string) => {
    if (templateId === 'modern') {
      return (
        <div className="mb-2.5 mt-4 first:mt-0">
          <h3 className="text-[11px] font-bold tracking-[0.08em] text-[#142B4A] uppercase">{title}</h3>
          <div className="mt-1 flex items-center">
            <span className="h-[2px] w-8 bg-[#2563EB]" />
            <span className="h-[1px] flex-1 bg-[#E2E8F0]" />
          </div>
        </div>
      );
    }
    if (templateId === 'minimalist') {
      return (
        <div className="mb-2.5 mt-4 border-b border-[#E2E8F0] pb-1 first:mt-0">
          <h3 className="text-[11px] font-semibold tracking-[0.1em] text-[#172033] uppercase">{title}</h3>
        </div>
      );
    }
    return (
      <div className="mb-2.5 mt-4 bg-[#EFF6FF] px-2.5 py-1 first:mt-0">
        <h3 className="text-[11px] font-bold tracking-[0.06em] text-[#142B4A] uppercase">{title}</h3>
      </div>
    );
  };

  const renderParagraphLines = (text: string) => {
    return text.split(/\r?\n/).map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-1.5" />;
      return (
        <p key={idx} className="text-[11px] leading-[1.55] text-[#172033]">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div
      className={`w-full bg-white text-[#172033] shadow-sm border border-[#E2E8F0] ${
        templateId === 'corporate' ? 'font-serif' : 'font-sans'
      } ${compact ? 'text-[10px]' : ''}`}
      style={{
        minHeight: compact ? 'auto' : '1122px',
      }}
    >
      {/* HEADER */}
      {templateId === 'modern' && (
        <header className="bg-[#142B4A] px-8 py-6 text-white">
          <div className="flex items-center gap-5">
            {personal.photoDataUrl ? (
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-white p-0.5">
                <img
                  src={personal.photoDataUrl}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full rounded-[4px] object-cover"
                />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[22px] font-bold leading-tight tracking-tight text-white">
                {fullName}
              </h1>
              {targetRole && (
                <p className="mt-1 text-[12px] font-medium text-[#BFDBFE]">{targetRole}</p>
              )}
              {contacts.length > 0 && (
                <p className="mt-2.5 text-[10.5px] leading-relaxed text-slate-200">
                  {contacts.join('  ·  ')}
                </p>
              )}
            </div>
          </div>
        </header>
      )}

      {templateId === 'minimalist' && (
        <header className="px-8 pt-8 pb-5">
          <div className="flex items-start justify-between gap-5 border-b border-[#172033] pb-5">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[24px] font-bold tracking-tight text-[#172033]">
                {fullName}
              </h1>
              {targetRole && (
                <p className="mt-1 text-[12.5px] font-medium text-[#64748B]">{targetRole}</p>
              )}
              {contacts.length > 0 && (
                <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#64748B]">
                  {contacts.join('  |  ')}
                </p>
              )}
            </div>
            {personal.photoDataUrl ? (
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded border border-[#E2E8F0]">
                <img
                  src={personal.photoDataUrl}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
          </div>
        </header>
      )}

      {templateId === 'corporate' && (
        <header className="px-8 pt-8 pb-4">
          <div className="flex items-start justify-between gap-5 border-b-2 border-[#142B4A] pb-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-[22px] font-bold tracking-wide text-[#142B4A] uppercase">
                {fullName}
              </h1>
              {targetRole && (
                <p className="mt-0.5 text-[12.5px] italic text-[#475569]">{targetRole}</p>
              )}
              {contacts.length > 0 && (
                <p className="mt-2 text-[10.5px] leading-relaxed text-[#172033]">
                  {contacts.join('  ·  ')}
                </p>
              )}
            </div>
            {personal.photoDataUrl ? (
              <div className="h-20 w-20 shrink-0 overflow-hidden border border-[#142B4A]/40 p-0.5">
                <img
                  src={personal.photoDataUrl}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
          </div>
        </header>
      )}

      {/* BODY */}
      <div className={`px-8 pb-8 ${templateId === 'modern' ? 'pt-5' : 'pt-2'}`}>
        {!hasAnyContent && (
          <div className="py-12 text-center text-[#64748B]">
            <p className="text-sm font-medium text-[#172033]">
              Preview CV Anda akan muncul secara real-time di sini.
            </p>
            <p className="mt-1 text-xs">
              Mulai isi data pribadi, pendidikan, atau gunakan tombol &ldquo;Muat Contoh CV&rdquo; untuk melihat hasil langsung.
            </p>
          </div>
        )}

        {/* SUMMARY */}
        {summary.trim() && (
          <section>
            {renderSectionTitle('Ringkasan Profesional')}
            <p className="text-[11px] leading-[1.6] text-[#172033]">{summary.trim()}</p>
          </section>
        )}

        {/* WORK EXPERIENCE */}
        {!noWorkExperience && validExp.length > 0 && (
          <section>
            {renderSectionTitle('Pengalaman Kerja')}
            <div className="space-y-3">
              {validExp.map((exp) => {
                const dateRange = [
                  exp.startYear.trim(),
                  exp.endYear.trim() || (exp.startYear.trim() ? 'Sekarang' : ''),
                ]
                  .filter(Boolean)
                  .join(' – ');
                return (
                  <div key={exp.id} className="break-inside-avoid">
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="text-[11.5px] font-bold text-[#172033]">
                        {exp.position.trim() || 'Posisi'}
                      </h4>
                      {dateRange && (
                        <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#64748B]">
                          {dateRange}
                        </span>
                      )}
                    </div>
                    {exp.company.trim() && (
                      <p
                        className={`text-[11px] font-semibold ${
                          templateId === 'minimalist' ? 'text-[#64748B]' : 'text-[#142B4A]'
                        }`}
                      >
                        {exp.company.trim()}
                      </p>
                    )}
                    {exp.description.trim() && (
                      <div className="mt-1 space-y-0.5">{renderParagraphLines(exp.description)}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* EDUCATION */}
        {validEdu.length > 0 && (
          <section>
            {renderSectionTitle('Pendidikan')}
            <div className="space-y-2.5">
              {validEdu.map((edu) => {
                const dateRange = [edu.startYear.trim(), edu.endYear.trim()]
                  .filter(Boolean)
                  .join(' – ');
                const degreeLine = [edu.degree.trim(), edu.major.trim()].filter(Boolean).join(' — ');
                return (
                  <div key={edu.id} className="break-inside-avoid">
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="text-[11.5px] font-bold text-[#172033]">
                        {edu.institution.trim() || 'Institusi Pendidikan'}
                      </h4>
                      {dateRange && (
                        <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#64748B]">
                          {dateRange}
                        </span>
                      )}
                    </div>
                    {degreeLine && (
                      <p
                        className={`text-[11px] ${
                          templateId === 'minimalist' ? 'text-[#64748B]' : 'font-medium text-[#142B4A]'
                        }`}
                      >
                        {degreeLine}
                      </p>
                    )}
                    {edu.description.trim() && (
                      <div className="mt-1 space-y-0.5">{renderParagraphLines(edu.description)}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PROJECTS */}
        {validProjects.length > 0 && (
          <section>
            {renderSectionTitle('Proyek & Portofolio')}
            <div className="space-y-2.5">
              {validProjects.map((proj) => (
                <div key={proj.id} className="break-inside-avoid">
                  <div className="flex items-baseline justify-between gap-4">
                    <h4 className="text-[11.5px] font-bold text-[#172033]">
                      {proj.name.trim() || 'Nama Proyek'}
                    </h4>
                    {proj.link.trim() && (
                      <span className="shrink-0 text-[10px] text-[#2563EB]">{proj.link.trim()}</span>
                    )}
                  </div>
                  {proj.technologies.trim() && (
                    <p className="text-[10.5px] italic text-[#64748B]">
                      Teknologi: {proj.technologies.trim()}
                    </p>
                  )}
                  {proj.description.trim() && (
                    <div className="mt-1 space-y-0.5">{renderParagraphLines(proj.description)}</div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SKILLS */}
        {hasSkills && (
          <section>
            {renderSectionTitle('Keahlian & Bahasa')}
            <div className="space-y-1.5 text-[11px] leading-[1.55] text-[#172033]">
              {skills.hardSkills.length > 0 && (
                <p>
                  <span className="font-semibold text-[#142B4A]">Hard Skills: </span>
                  {skills.hardSkills.join(', ')}
                </p>
              )}
              {skills.softSkills.length > 0 && (
                <p>
                  <span className="font-semibold text-[#142B4A]">Soft Skills: </span>
                  {skills.softSkills.join(', ')}
                </p>
              )}
              {skills.languages.length > 0 && (
                <p>
                  <span className="font-semibold text-[#142B4A]">Bahasa: </span>
                  {skills.languages.join(', ')}
                </p>
              )}
            </div>
          </section>
        )}

        {/* CERTIFICATIONS */}
        {validCerts.length > 0 && (
          <section>
            {renderSectionTitle('Sertifikasi & Pelatihan')}
            <div className="space-y-2">
              {validCerts.map((cert) => (
                <div key={cert.id} className="break-inside-avoid">
                  <div className="flex items-baseline justify-between gap-4">
                    <h4 className="text-[11px] font-bold text-[#172033]">
                      {cert.name.trim() || 'Nama Sertifikat'}
                    </h4>
                    {cert.year.trim() && (
                      <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#64748B]">
                        {cert.year.trim()}
                      </span>
                    )}
                  </div>
                  {(cert.issuer.trim() || cert.link.trim()) && (
                    <p className="text-[10.5px] text-[#64748B]">
                      {[cert.issuer.trim(), cert.link.trim()].filter(Boolean).join('  ·  ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

import { jsPDF } from 'jspdf';
import type { CVData, CVTemplateId } from '../types/cv';

const A4_WIDTH = 210;
const A4_HEIGHT = 297;
const MARGIN_X = 16;
const MARGIN_BOTTOM = 16;
const CONTENT_WIDTH = A4_WIDTH - MARGIN_X * 2;

const NAVY: [number, number, number] = [20, 43, 74];
const BLUE: [number, number, number] = [37, 99, 235];
const INK: [number, number, number] = [23, 32, 51];
const MUTED: [number, number, number] = [100, 116, 139];
const BORDER: [number, number, number] = [203, 213, 225];
const WHITE: [number, number, number] = [255, 255, 255];
const LIGHT_BG: [number, number, number] = [239, 246, 255];

async function loadImageAsJpeg(src: string): Promise<string | null> {
  if (!src) return null;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = src;
    });
    const size = 300;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    // Center-crop square fit
    const minDim = Math.min(img.width, img.height);
    const sx = (img.width - minDim) / 2;
    const sy = (img.height - minDim) / 2;
    ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.92);
  } catch {
    return null;
  }
}

export function buildPdfFileName(fullName: string): string {
  const cleaned = fullName
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '_');
  return cleaned ? `CV_${cleaned}.pdf` : 'CV_CVify_AI.pdf';
}

export async function exportCVToPDF(data: CVData, templateId: CVTemplateId): Promise<string> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const fontBody = templateId === 'corporate' ? 'times' : 'helvetica';
  const fontHeading = templateId === 'corporate' ? 'times' : 'helvetica';

  const photoJpeg = data.personal.photoDataUrl
    ? await loadImageAsJpeg(data.personal.photoDataUrl)
    : null;

  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > A4_HEIGHT - MARGIN_BOTTOM) {
      doc.addPage();
      y = 18;
    }
  };

  const drawWrappedText = (
    text: string,
    x: number,
    maxWidth: number,
    fontSize: number,
    lineHeightMm: number,
    color: [number, number, number] = INK,
    fontStyle: 'normal' | 'bold' | 'italic' = 'normal'
  ) => {
    if (!text.trim()) return;
    doc.setFont(fontBody, fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const paragraphs = text.split(/\r?\n/);
    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) {
        y += lineHeightMm * 0.55;
        continue;
      }
      const lines = doc.splitTextToSize(trimmed, maxWidth) as string[];
      for (const line of lines) {
        ensureSpace(lineHeightMm + 1);
        doc.text(line, x, y);
        y += lineHeightMm;
      }
    }
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(16);
    y += 3.5;
    doc.setFont(fontHeading, 'bold');
    doc.setFontSize(10.5);

    if (templateId === 'modern') {
      doc.setTextColor(...NAVY);
      doc.text(title.toUpperCase(), MARGIN_X, y);
      y += 1.8;
      doc.setDrawColor(...BLUE);
      doc.setLineWidth(0.6);
      doc.line(MARGIN_X, y, MARGIN_X + 18, y);
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.2);
      doc.line(MARGIN_X + 18, y, A4_WIDTH - MARGIN_X, y);
      y += 4.5;
    } else if (templateId === 'minimalist') {
      doc.setTextColor(...INK);
      doc.text(title.toUpperCase(), MARGIN_X, y);
      y += 1.8;
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.25);
      doc.line(MARGIN_X, y, A4_WIDTH - MARGIN_X, y);
      y += 4.5;
    } else {
      // corporate
      doc.setFillColor(...LIGHT_BG);
      doc.rect(MARGIN_X, y - 4.2, CONTENT_WIDTH, 6, 'F');
      doc.setTextColor(...NAVY);
      doc.text(title.toUpperCase(), MARGIN_X + 2.5, y);
      y += 4.5;
    }
  };

  // ================= HEADER =================
  const fullName = data.personal.fullName.trim() || 'Nama Lengkap';
  const targetRole = data.personal.targetRole.trim();
  const contacts = [
    data.personal.email.trim(),
    data.personal.phone.trim(),
    data.personal.city.trim(),
    data.personal.linkedin.trim(),
    data.personal.website.trim(),
  ].filter(Boolean);

  if (templateId === 'modern') {
    const hasPhoto = Boolean(photoJpeg);
    const headerHeight = targetRole ? 40 : 34;
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, A4_WIDTH, headerHeight, 'F');

    const textStartX = hasPhoto ? MARGIN_X + 28 : MARGIN_X;
    const maxHeaderWidth = A4_WIDTH - MARGIN_X - textStartX;

    if (hasPhoto && photoJpeg) {
      doc.setFillColor(...WHITE);
      doc.roundedRect(MARGIN_X, 7.5, 23, 23, 2, 2, 'F');
      doc.addImage(photoJpeg, 'JPEG', MARGIN_X + 0.6, 8.1, 21.8, 21.8);
    }

    doc.setFont(fontHeading, 'bold');
    doc.setFontSize(19);
    doc.setTextColor(...WHITE);
    const nameLines = doc.splitTextToSize(fullName, maxHeaderWidth) as string[];
    doc.text(nameLines[0], textStartX, 14);

    let headerY = 20;
    if (targetRole) {
      doc.setFont(fontBody, 'normal');
      doc.setFontSize(11);
      doc.setTextColor(191, 219, 254);
      doc.text(targetRole, textStartX, headerY);
      headerY += 6.5;
    }

    if (contacts.length > 0) {
      doc.setFont(fontBody, 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(226, 232, 240);
      const contactLines = doc.splitTextToSize(contacts.join('  •  '), maxHeaderWidth) as string[];
      for (const line of contactLines.slice(0, 2)) {
        doc.text(line, textStartX, headerY);
        headerY += 4.2;
      }
    }

    y = headerHeight + 7;
  } else if (templateId === 'minimalist') {
    const hasPhoto = Boolean(photoJpeg);
    const maxTextW = hasPhoto ? CONTENT_WIDTH - 26 : CONTENT_WIDTH;

    if (hasPhoto && photoJpeg) {
      doc.addImage(photoJpeg, 'JPEG', A4_WIDTH - MARGIN_X - 21, y - 2, 21, 21);
    }

    doc.setFont(fontHeading, 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...INK);
    doc.text(fullName, MARGIN_X, y + 4);
    y += 9.5;

    if (targetRole) {
      doc.setFont(fontBody, 'normal');
      doc.setFontSize(11);
      doc.setTextColor(...MUTED);
      doc.text(targetRole, MARGIN_X, y);
      y += 5.5;
    }

    if (contacts.length > 0) {
      doc.setFont(fontBody, 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...MUTED);
      const contactLines = doc.splitTextToSize(contacts.join('  |  '), maxTextW) as string[];
      for (const line of contactLines) {
        doc.text(line, MARGIN_X, y);
        y += 4.2;
      }
    }

    y = Math.max(y + 2, hasPhoto ? 38 : y + 2);
    doc.setDrawColor(...INK);
    doc.setLineWidth(0.4);
    doc.line(MARGIN_X, y, A4_WIDTH - MARGIN_X, y);
    y += 6;
  } else {
    // corporate classic
    const hasPhoto = Boolean(photoJpeg);
    const maxTextW = hasPhoto ? CONTENT_WIDTH - 26 : CONTENT_WIDTH;

    if (hasPhoto && photoJpeg) {
      doc.setDrawColor(...NAVY);
      doc.setLineWidth(0.3);
      doc.rect(A4_WIDTH - MARGIN_X - 21.5, y - 2.5, 21.5, 21.5);
      doc.addImage(photoJpeg, 'JPEG', A4_WIDTH - MARGIN_X - 21, y - 2, 20.5, 20.5);
    }

    doc.setFont(fontHeading, 'bold');
    doc.setFontSize(19);
    doc.setTextColor(...NAVY);
    doc.text(fullName.toUpperCase(), MARGIN_X, y + 4);
    y += 9;

    if (targetRole) {
      doc.setFont(fontBody, 'italic');
      doc.setFontSize(11);
      doc.setTextColor(...MUTED);
      doc.text(targetRole, MARGIN_X, y);
      y += 5.5;
    }

    if (contacts.length > 0) {
      doc.setFont(fontBody, 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...INK);
      const contactLines = doc.splitTextToSize(contacts.join('  •  '), maxTextW) as string[];
      for (const line of contactLines) {
        doc.text(line, MARGIN_X, y);
        y += 4.2;
      }
    }

    y = Math.max(y + 2, hasPhoto ? 38 : y + 2);
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(0.8);
    doc.line(MARGIN_X, y, A4_WIDTH - MARGIN_X, y);
    y += 5.5;
  }

  // ================= SUMMARY =================
  if (data.summary.trim()) {
    drawSectionTitle('Ringkasan Profesional');
    drawWrappedText(data.summary.trim(), MARGIN_X, CONTENT_WIDTH, 9.5, 4.6, INK, 'normal');
    y += 1.5;
  }

  // ================= WORK EXPERIENCE =================
  const validExp = data.experience.filter(
    (e) => e.company.trim() || e.position.trim() || e.description.trim()
  );
  if (!data.noWorkExperience && validExp.length > 0) {
    drawSectionTitle('Pengalaman Kerja');
    for (const exp of validExp) {
      ensureSpace(14);
      const dateStr = [exp.startYear.trim(), exp.endYear.trim() || (exp.startYear ? 'Sekarang' : '')]
        .filter(Boolean)
        .join(' – ');

      doc.setFont(fontHeading, 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...INK);
      doc.text(exp.position.trim() || 'Posisi', MARGIN_X, y);

      if (dateStr) {
        doc.setFont(fontBody, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...MUTED);
        doc.text(dateStr, A4_WIDTH - MARGIN_X, y, { align: 'right' });
      }
      y += 4.3;

      if (exp.company.trim()) {
        doc.setFont(fontBody, 'bold');
        doc.setFontSize(9.2);
        doc.setTextColor(...(templateId === 'minimalist' ? MUTED : NAVY));
        doc.text(exp.company.trim(), MARGIN_X, y);
        y += 4.4;
      }

      if (exp.description.trim()) {
        drawWrappedText(exp.description.trim(), MARGIN_X, CONTENT_WIDTH, 9.2, 4.4, INK, 'normal');
      }
      y += 2.5;
    }
  }

  // ================= EDUCATION =================
  const validEdu = data.education.filter(
    (e) => e.institution.trim() || e.major.trim() || e.degree.trim() || e.description.trim()
  );
  if (validEdu.length > 0) {
    drawSectionTitle('Pendidikan');
    for (const edu of validEdu) {
      ensureSpace(14);
      const dateStr = [edu.startYear.trim(), edu.endYear.trim()].filter(Boolean).join(' – ');
      const degreeLine = [edu.degree.trim(), edu.major.trim()].filter(Boolean).join(' — ');

      doc.setFont(fontHeading, 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...INK);
      doc.text(edu.institution.trim() || 'Institusi Pendidikan', MARGIN_X, y);

      if (dateStr) {
        doc.setFont(fontBody, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...MUTED);
        doc.text(dateStr, A4_WIDTH - MARGIN_X, y, { align: 'right' });
      }
      y += 4.3;

      if (degreeLine) {
        doc.setFont(fontBody, 'normal');
        doc.setFontSize(9.2);
        doc.setTextColor(...(templateId === 'minimalist' ? MUTED : NAVY));
        doc.text(degreeLine, MARGIN_X, y);
        y += 4.4;
      }

      if (edu.description.trim()) {
        drawWrappedText(edu.description.trim(), MARGIN_X, CONTENT_WIDTH, 9.1, 4.3, INK, 'normal');
      }
      y += 2.2;
    }
  }

  // ================= PROJECTS =================
  const validProjects = data.projects.filter(
    (p) => p.name.trim() || p.description.trim() || p.technologies.trim()
  );
  if (validProjects.length > 0) {
    drawSectionTitle('Proyek & Portofolio');
    for (const proj of validProjects) {
      ensureSpace(13);
      doc.setFont(fontHeading, 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...INK);
      doc.text(proj.name.trim() || 'Proyek', MARGIN_X, y);

      if (proj.link.trim()) {
        doc.setFont(fontBody, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(...BLUE);
        doc.text(proj.link.trim(), A4_WIDTH - MARGIN_X, y, { align: 'right' });
      }
      y += 4.4;

      if (proj.technologies.trim()) {
        doc.setFont(fontBody, 'italic');
        doc.setFontSize(8.8);
        doc.setTextColor(...MUTED);
        const techLines = doc.splitTextToSize(`Teknologi: ${proj.technologies.trim()}`, CONTENT_WIDTH) as string[];
        for (const line of techLines) {
          ensureSpace(4.5);
          doc.text(line, MARGIN_X, y);
          y += 4.1;
        }
      }

      if (proj.description.trim()) {
        drawWrappedText(proj.description.trim(), MARGIN_X, CONTENT_WIDTH, 9.2, 4.4, INK, 'normal');
      }
      y += 2.2;
    }
  }

  // ================= SKILLS =================
  const hasSkills =
    data.skills.hardSkills.length > 0 ||
    data.skills.softSkills.length > 0 ||
    data.skills.languages.length > 0;

  if (hasSkills) {
    drawSectionTitle('Keahlian & Bahasa');
    if (data.skills.hardSkills.length > 0) {
      drawWrappedText(
        `Hard Skills: ${data.skills.hardSkills.join(', ')}`,
        MARGIN_X,
        CONTENT_WIDTH,
        9.2,
        4.5,
        INK,
        'normal'
      );
      y += 1;
    }
    if (data.skills.softSkills.length > 0) {
      drawWrappedText(
        `Soft Skills: ${data.skills.softSkills.join(', ')}`,
        MARGIN_X,
        CONTENT_WIDTH,
        9.2,
        4.5,
        INK,
        'normal'
      );
      y += 1;
    }
    if (data.skills.languages.length > 0) {
      drawWrappedText(
        `Bahasa: ${data.skills.languages.join(', ')}`,
        MARGIN_X,
        CONTENT_WIDTH,
        9.2,
        4.5,
        INK,
        'normal'
      );
      y += 1;
    }
  }

  // ================= CERTIFICATIONS =================
  const validCerts = data.certifications.filter((c) => c.name.trim() || c.issuer.trim());
  if (validCerts.length > 0) {
    drawSectionTitle('Sertifikasi & Pelatihan');
    for (const cert of validCerts) {
      ensureSpace(9);
      doc.setFont(fontHeading, 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...INK);
      const certTitle = cert.name.trim() || 'Sertifikat';
      doc.text(certTitle, MARGIN_X, y);

      if (cert.year.trim()) {
        doc.setFont(fontBody, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...MUTED);
        doc.text(cert.year.trim(), A4_WIDTH - MARGIN_X, y, { align: 'right' });
      }
      y += 4.2;

      const subParts = [cert.issuer.trim(), cert.link.trim()].filter(Boolean);
      if (subParts.length > 0) {
        doc.setFont(fontBody, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...MUTED);
        doc.text(subParts.join('  •  '), MARGIN_X, y);
        y += 4.5;
      }
    }
  }

  const fileName = buildPdfFileName(data.personal.fullName);
  doc.save(fileName);
  return fileName;
}

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getFriendlyError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; code?: number; message?: string } | undefined;
  const rawMessage = errObj?.message || 'Terjadi kesalahan saat menghubungi layanan AI.';
  const status = errObj?.status || errObj?.code || 500;

  if (rawMessage.includes('PERMISSION_DENIED') || status === 403) {
    return {
      status: 403,
      message: 'Akses Gemini API ditolak. Periksa kembali GEMINI_API_KEY di Settings > Secrets.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || (status === 400 && rawMessage.toLowerCase().includes('api key'))) {
    return {
      status: 400,
      message: 'API key Gemini tidak valid. Pastikan GEMINI_API_KEY telah diisi dengan benar di Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message: 'Kuota permintaan AI sedang penuh (batas laju tercapai). Tunggu beberapa saat lalu coba lagi.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || status === 404) {
    return {
      status: 404,
      message: 'Model Gemini yang diminta tidak ditemukan atau belum tersedia.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: `Gagal memproses permintaan AI: ${rawMessage}`,
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const errObj = error as { status?: number; code?: number };
      const status = errObj?.status || errObj?.code || 500;
      if (attempt < retries && (status === 429 || status >= 500)) {
        await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

const STRICT_HONESTY_RULE = `
ATURAN KEJUJURAN MUTLAK:
- DILARANG KERAS mengarang, menambah, atau berasumsi pengalaman kerja, nama perusahaan, gelar pendidikan, proyek, sertifikasi, kemampuan, atau angka pencapaian yang TIDAK diberikan oleh pengguna.
- Gunakan HANYA fakta yang tertulis pada input pengguna.
- Jika pengguna belum memiliki pengalaman kerja, fokuslah secara jujur pada latar belakang pendidikan, proyek, organisasi, atau keahlian yang memang tercantum.
- Tulis dalam Bahasa Indonesia yang profesional, natural, ringkas, dan tidak berlebihan (hindari klise kosong).
`.trim();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, aiConfigured: hasKey });
  });

  // A. AI Professional Summary
  app.post('/api/ai/summary', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum dikonfigurasi. Pastikan GEMINI_API_KEY tersedia di server (Settings > Secrets).',
      });
      return;
    }

    const { education, experience, skills, targetRole, currentSummary, mode } = req.body ?? {};
    const hasAnyInput =
      (Array.isArray(education) && education.length > 0) ||
      (Array.isArray(experience) && experience.length > 0) ||
      (skills && (skills.hardSkills?.length || skills.softSkills?.length)) ||
      (typeof targetRole === 'string' && targetRole.trim().length > 0) ||
      (typeof currentSummary === 'string' && currentSummary.trim().length > 0);

    if (!hasAnyInput) {
      res.status(400).json({
        error: 'Isi minimal satu informasi (posisi yang diinginkan, pendidikan, pengalaman, skill, atau ringkasan awal) terlebih dahulu.',
      });
      return;
    }

    try {
      const actionInstruction =
        mode === 'improve' && typeof currentSummary === 'string' && currentSummary.trim().length > 0
          ? `Perbaiki dan poles ringkasan diri berikut agar lebih profesional, ringkas (3-4 kalimat), jelas, dan menarik bagi HRD tanpa mengubah atau mengarang fakta:\n"${currentSummary.trim()}"`
          : 'Buat ringkasan profesional (Professional Summary) sepanjang 3-4 kalimat dalam satu paragraf padat yang siap dipakai di bagian atas CV.';

      const prompt = `
${actionInstruction}

Data Pengguna:
- Posisi yang diinginkan: ${targetRole?.trim() || 'Tidak disebutkan'}
- Pendidikan: ${JSON.stringify(education ?? [])}
- Pengalaman Kerja: ${JSON.stringify(experience ?? [])}
- Keahlian: ${JSON.stringify(skills ?? {})}
`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Anda adalah konsultan karier dan penulis CV profesional berbahasa Indonesia.\n${STRICT_HONESTY_RULE}\nOutput hanya teks paragraf ringkasan CV saja tanpa tanda kutip pembuka/penutup dan tanpa komentar tambahan.`,
          },
        })
      );

      const summary = (response.text ?? '').trim();
      if (!summary) {
        res.status(502).json({ error: 'AI tidak mengembalikan teks ringkasan. Silakan coba lagi.' });
        return;
      }

      res.json({ summary });
    } catch (error) {
      console.error('[AI Summary Error]', error);
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  // B. AI Experience Writer
  app.post('/api/ai/experience', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum dikonfigurasi. Pastikan GEMINI_API_KEY tersedia di server (Settings > Secrets).',
      });
      return;
    }

    const { company, position, startYear, endYear, description } = req.body ?? {};
    if (typeof description !== 'string' || description.trim().length < 5) {
      res.status(400).json({
        error: 'Tuliskan deskripsi singkat aktivitas atau tanggung jawab pekerjaan terlebih dahulu sebelum diperbaiki AI.',
      });
      return;
    }

    try {
      const prompt = `
Posisi: ${position || '-'}
Perusahaan: ${company || '-'}
Periode: ${startYear || '-'} - ${endYear || 'Sekarang'}
Deskripsi awal pengguna:
"${description.trim()}"

Tugas:
1. Perbaiki tata bahasa Indonesia (atau pertahankan istilah teknis yang lazim).
2. Ubah menjadi 3 hingga 5 poin bullet (diawali tanda "• ") dengan action verbs yang kuat (misalnya: Mengelola, Mengembangkan, Menganalisis, Mengoordinasikan, Menyusun).
3. JANGAN menambahkan angka, persentase, atau klaim pencapaian yang tidak disebutkan pengguna. Jika pengguna tidak menulis angka, tulis hasil kualitatif secara akurat tanpa mengarang metrik.
`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Anda adalah editor CV profesional untuk pasar kerja Indonesia.\n${STRICT_HONESTY_RULE}`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                improvedDescription: {
                  type: Type.STRING,
                  description: 'Deskripsi pengalaman dalam bentuk poin bullet diawali simbol • dan dipisahkan baris baru.',
                },
                notes: {
                  type: Type.STRING,
                  description: 'Catatan singkat 1 kalimat mengenai perbaikan yang dilakukan.',
                },
              },
              required: ['improvedDescription', 'notes'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        improvedDescription: parsed.improvedDescription || '',
        notes: parsed.notes || '',
      });
    } catch (error) {
      console.error('[AI Experience Error]', error);
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  // C. AI Skills Suggestion
  app.post('/api/ai/skills', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum dikonfigurasi. Pastikan GEMINI_API_KEY tersedia di server (Settings > Secrets).',
      });
      return;
    }

    const { education, experience, targetRole, currentSkills } = req.body ?? {};
    const hasContext =
      (Array.isArray(education) && education.length > 0) ||
      (Array.isArray(experience) && experience.length > 0) ||
      (typeof targetRole === 'string' && targetRole.trim().length > 0);

    if (!hasContext) {
      res.status(400).json({
        error: 'Isi posisi yang diinginkan, pendidikan, atau pengalaman agar AI dapat merekomendasikan skill yang relevan.',
      });
      return;
    }

    try {
      const prompt = `
Berikan rekomendasi skill (Hard Skills dan Soft Skills) yang relevan dan realistis untuk dipertimbangkan pengguna, berdasarkan informasi berikut:
- Posisi target: ${targetRole?.trim() || 'Umum / Belum ditentukan'}
- Pendidikan: ${JSON.stringify(education ?? [])}
- Pengalaman: ${JSON.stringify(experience ?? [])}
- Skill yang sudah dimiliki saat ini: ${JSON.stringify(currentSkills ?? {})}

Berikan 5-8 Hard Skills dan 4-6 Soft Skills yang belum ada di daftar skill pengguna saat ini. Ingatkan pengguna secara singkat bahwa mereka hanya perlu memilih skill yang benar-benar mereka kuasai.
`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Anda adalah konsultan rekrutmen dan HRD di Indonesia.\n${STRICT_HONESTY_RULE}`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                hardSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Daftar rekomendasi hard skill spesifik dan relevan.',
                },
                softSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Daftar rekomendasi soft skill profesional.',
                },
                rationale: {
                  type: Type.STRING,
                  description: 'Penjelasan singkat 1-2 kalimat mengapa skill ini relevan dengan profil dan posisi target.',
                },
              },
              required: ['hardSkills', 'softSkills', 'rationale'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        hardSkills: Array.isArray(parsed.hardSkills) ? parsed.hardSkills : [],
        softSkills: Array.isArray(parsed.softSkills) ? parsed.softSkills : [],
        rationale: parsed.rationale || '',
      });
    } catch (error) {
      console.error('[AI Skills Error]', error);
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  // D. AI CV Reviewer
  app.post('/api/ai/review', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum dikonfigurasi. Pastikan GEMINI_API_KEY tersedia di server (Settings > Secrets).',
      });
      return;
    }

    const { cvData } = req.body ?? {};
    if (!cvData || typeof cvData !== 'object') {
      res.status(400).json({ error: 'Data CV tidak ditemukan untuk dianalisis.' });
      return;
    }

    try {
      const prompt = `
Evaluasi data CV pengguna berikut secara jujur, konstruktif, dan praktis dari sudut pandang HRD Indonesia:
${JSON.stringify(cvData)}

Catatan khusus:
- Jika pengguna mencentang bahwa mereka belum memiliki pengalaman kerja (noWorkExperience: true), jangan salahkan karena tidak ada pengalaman kerja; evaluasi bagaimana pendidikan, proyek, dan skill ditampilkan serta berikan saran konstruktif bagi fresh graduate/pemula.
- Berikan saran kata-kata yang lebih profesional hanya untuk teks yang benar-benar ada di CV pengguna.
`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Anda adalah Senior HR Recruiter & Career Coach di Indonesia.\n${STRICT_HONESTY_RULE}`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Daftar kelebihan nyata dari CV saat ini.',
                },
                weaknesses: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Daftar kekurangan atau bagian yang masih perlu dilengkapi.',
                },
                improvements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Langkah perbaikan konkret yang bisa langsung dilakukan pengguna.',
                },
                structureEvaluation: {
                  type: Type.STRING,
                  description: 'Evaluasi struktur, kelengkapan bagian, dan keterbacaan CV.',
                },
                wordingSuggestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      section: { type: Type.STRING },
                      original: { type: Type.STRING },
                      suggested: { type: Type.STRING },
                      reason: { type: Type.STRING },
                    },
                    required: ['section', 'original', 'suggested', 'reason'],
                  },
                  description: 'Contoh perbaikan kalimat dari teks CV pengguna menjadi lebih profesional.',
                },
              },
              required: ['strengths', 'weaknesses', 'improvements', 'structureEvaluation', 'wordingSuggestions'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('[AI Review Error]', error);
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  // E. AI Job Description Optimizer
  app.post('/api/ai/optimize-job', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum dikonfigurasi. Pastikan GEMINI_API_KEY tersedia di server (Settings > Secrets).',
      });
      return;
    }

    const { cvData, jobDescription } = req.body ?? {};
    if (typeof jobDescription !== 'string' || jobDescription.trim().length < 20) {
      res.status(400).json({
        error: 'Tempelkan deskripsi lowongan pekerjaan yang cukup lengkap (minimal 20 karakter) untuk dianalisis.',
      });
      return;
    }

    try {
      const prompt = `
Bandingkan CV pengguna dengan deskripsi lowongan pekerjaan berikut:

DESKRIPSI LOWONGAN:
"""
${jobDescription.trim()}
"""

DATA CV PENGGUNA:
${JSON.stringify(cvData ?? {})}

Berikan analisis yang jujur dan praktis:
1. Skill yang relevan yang sudah terlihat atau perlu ditonjolkan dari profil pengguna.
2. Kata kunci penting dari lowongan pekerjaan (ATS keywords) yang relevan — ingatkan pengguna agar hanya menambahkan kata kunci yang benar-benar dikuasai.
3. Bagian CV mana saja yang perlu disesuaikan agar selaras dengan lowongan ini.
4. Ringkasan strategi penyesuaian CV tanpa mengarang pengalaman atau keahlian fiktif.
`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `Anda adalah spesialis ATS (Applicant Tracking System) dan konsultan karier di Indonesia.\n${STRICT_HONESTY_RULE}`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                relevantSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Skill yang relevan dengan lowongan pekerjaan.',
                },
                recommendedKeywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Kata kunci dari deskripsi lowongan yang layak dipertimbangkan jika pengguna menguasainya.',
                },
                sectionsToImprove: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      section: { type: Type.STRING },
                      recommendation: { type: Type.STRING },
                    },
                    required: ['section', 'recommendation'],
                  },
                  description: 'Daftar bagian CV dan saran penyesuaiannya.',
                },
                summaryAdvice: {
                  type: Type.STRING,
                  description: 'Ringkasan strategi optimasi CV terhadap lowongan ini.',
                },
              },
              required: ['relevantSkills', 'recommendedKeywords', 'sectionsToImprove', 'summaryAdvice'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      console.error('[AI Optimize Job Error]', error);
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output tidak ditemukan. Jalankan npm run build terlebih dahulu.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CVify AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

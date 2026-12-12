import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  Eye,
  FileCheck,
  FileText,
  HardDrive,
  LayoutTemplate,
  PenLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_CV_DATA } from '../types/cv';
import type { CVTemplateId } from '../types/cv';
import { CVPreview } from './CVPreview';

interface LandingPageProps {
  onStartBuilder: (templateId?: CVTemplateId) => void;
}

const TEMPLATE_ITEMS: {
  id: CVTemplateId;
  name: string;
  audience: string;
  description: string;
}[] = [
  {
    id: 'modern',
    name: 'Modern Professional',
    audience: 'Fresh graduate & profesional muda',
    description:
      'Header navy yang tegas dengan aksen biru terstruktur, menjaga hierarki informasi tetap rapi dan mudah dipindai HRD.',
  },
  {
    id: 'minimalist',
    name: 'Minimalist Clean',
    audience: 'Semua bidang industri & ATS',
    description:
      'Latar putih bersih dengan ruang kosong lega dan tipografi netral yang memprioritaskan keterbacaan teks.',
  },
  {
    id: 'corporate',
    name: 'Corporate Classic',
    audience: 'Perbankan, konsultan & korporasi',
    description:
      'Struktur formal bernuansa navy dan abu-abu profesional untuk melamar posisi korporat dan manajerial.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onStartBuilder }) => {
  const [heroTemplate, setHeroTemplate] = useState<CVTemplateId>('modern');

  const scrollToTemplates = () => {
    const el = document.getElementById('template');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="bg-[#F8FAFC] text-[#172033]">
      {/* HERO SECTION */}
      <section id="home" className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#2563EB]">
                CVify AI · Pembuat CV Indonesia · Gratis Tanpa Login
              </p>

              <h1
                className="mt-4 font-display font-extrabold tracking-tight text-[#142B4A]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  lineHeight: 1.1,
                  textWrap: 'balance',
                }}
              >
                Buat CV Profesional dengan Bantuan AI.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg">
                Ubah informasi diri dan pengalamanmu menjadi CV profesional yang menarik perhatian HRD. Mudah, cepat, dan gratis.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onStartBuilder(heroTemplate)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Buat CV Gratis
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToTemplates}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#142B4A] transition-colors hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lihat Template
                </button>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-6 sm:grid-cols-3">
                <div>
                  <p className="font-display text-sm font-bold text-[#142B4A]">Format A4 Siap Cetak</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Teks PDF tajam dan rapi di setiap halaman.
                  </p>
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#142B4A]">AI Jujur & Akurat</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Menyempurnakan kata tanpa mengarang fakta.
                  </p>
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#142B4A]">Privasi Terjaga</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Data CV tersimpan otomatis di browser Anda.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual CV Preview */}
            <div className="lg:col-span-6">
              <div className="flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#64748B]">
                    Preview Langsung · Format A4
                  </span>
                  <div className="flex items-center gap-1 rounded-lg bg-white p-1 border border-[#E2E8F0]">
                    {TEMPLATE_ITEMS.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setHeroTemplate(tpl.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          heroTemplate === tpl.id
                            ? 'bg-[#142B4A] text-white'
                            : 'text-[#64748B] hover:text-[#172033]'
                        }`}
                      >
                        {tpl.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-lg border border-[#E2E8F0] bg-white max-h-[520px]">
                  <div className="origin-top scale-[0.72] sm:scale-[0.82] md:scale-[0.85] w-[138%] sm:w-[122%] md:w-[117%] pointer-events-none select-none">
                    <CVPreview data={SAMPLE_CV_DATA} templateId={heroTemplate} compact />
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/85 to-transparent" />
                  <div className="absolute inset-x-0 bottom-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => onStartBuilder(heroTemplate)}
                      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#142B4A] shadow-sm transition-colors hover:bg-[#EFF6FF] hover:border-[#2563EB]/40 cursor-pointer"
                    >
                      Gunakan Template {TEMPLATE_ITEMS.find((t) => t.id === heroTemplate)?.name}
                      <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE SECTION */}
      <section id="fitur" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#2563EB]">Kapabilitas Platform</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#142B4A] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Semua yang Kamu Butuhkan untuk Membuat CV.
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Dirancang untuk mahasiswa, fresh graduate, pencari kerja tanpa pengalaman, maupun profesional yang ingin memperbarui profil karier.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 (spans 2 cols on lg for asymmetric editorial hierarchy) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">01 · Penulisan Berbasis Gemini AI</p>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#142B4A]">
                    AI Professional Summary
                  </h3>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#64748B]">
                Susun ringkasan profil diri dalam bahasa Indonesia yang profesional, padat, dan relevan berdasarkan pendidikan, keahlian, serta posisi yang Anda lamar—tanpa mengarang fakta.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">02 · Editor Kalimat</p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#142B4A]">
                    AI Writing Assistant
                  </h3>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <PenLine className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Ubah deskripsi pengalaman kerja menjadi poin bullet terstruktur dengan action verbs, rekomendasi skill, review CV, dan penyesuaian lowongan kerja.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">03 · Desain Dokumen</p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#142B4A]">
                    Smart CV Templates
                  </h3>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <LayoutTemplate className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Tiga template profesional—Modern Professional, Minimalist Clean, dan Corporate Classic—yang bisa diganti kapan saja tanpa mengetik ulang.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">04 · Pratinjau Instan</p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#142B4A]">
                    Live CV Preview
                  </h3>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Eye className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Setiap perubahan pada formulir langsung terlihat dalam format kertas A4 lengkap dengan mode pratinjau ukuran penuh.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">05 · Ekspor Dokumen</p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#142B4A]">
                    Download PDF
                  </h3>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Download className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Unduh CV format A4 multi-halaman dengan kualitas teks vektor tajam, margin konsisten, dan penamaan file otomatis sesuai nama Anda.
              </p>
            </div>

            {/* Feature 6 (spans full width bottom strip or clean card) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-3">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                    <HardDrive className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">06 · Tanpa Registrasi</p>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-[#142B4A]">
                      Automatic Saving di Browser Anda
                    </h3>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Semua data formulir dan template pilihan tersimpan otomatis di penyimpanan lokal browser (localStorage). Lanjutkan penyuntingan kapan saja tanpa akun.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartBuilder()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-sm font-semibold text-[#142B4A] hover:bg-[#EFF6FF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Coba Sekarang
                  <ArrowRight className="h-4 w-4 text-[#2563EB]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-[#E2E8F0] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#2563EB]">Alur Kerja Sederhana</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#142B4A]">
              Tiga Langkah Menuju CV Siap Kirim.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="border-t border-[#E2E8F0] pt-6">
              <span className="font-mono text-sm font-semibold tabular-nums text-[#2563EB]">01.</span>
              <h3 className="mt-3 font-display text-xl font-bold text-[#142B4A]">
                Isi informasi diri
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Masukkan data kontak, pendidikan, proyek, keahlian, sertifikasi, dan pengalaman kerja. Belum punya pengalaman kerja? Aktifkan opsi khusus pemula agar CV tetap menonjolkan kekuatan Anda.
              </p>
            </div>

            <div className="border-t border-[#E2E8F0] pt-6">
              <span className="font-mono text-sm font-semibold tabular-nums text-[#2563EB]">02.</span>
              <h3 className="mt-3 font-display text-xl font-bold text-[#142B4A]">
                Optimalkan CV dengan AI
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Gunakan AI untuk menyusun ringkasan diri, merapikan poin pengalaman kerja, mengevaluasi kelemahan CV, dan menyesuaikan kata kunci dengan deskripsi lowongan incaran.
              </p>
            </div>

            <div className="border-t border-[#E2E8F0] pt-6">
              <span className="font-mono text-sm font-semibold tabular-nums text-[#2563EB]">03.</span>
              <h3 className="mt-3 font-display text-xl font-bold text-[#142B4A]">
                Download CV profesionalmu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Pilih template yang paling sesuai, periksa pratinjau A4 secara menyeluruh, lalu unduh file PDF beresolusi vektor tajam dalam satu klik.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TEMPLATE SHOWCASE */}
      <section id="template" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#2563EB]">Koleksi Template</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#142B4A] sm:text-4xl">
                Pilih Desain CV Sesuai Target Kariermu.
              </h2>
            </div>
            <p className="text-sm text-[#64748B]">
              Semua template mendukung ekspor PDF A4 &amp; multi-halaman.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {TEMPLATE_ITEMS.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
              >
                <div className="relative h-72 overflow-hidden border-b border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="origin-top-left scale-[0.44] w-[227%] pointer-events-none select-none shadow-sm">
                    <CVPreview data={SAMPLE_CV_DATA} templateId={tpl.id} compact />
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F8FAFC] to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-xs font-medium text-[#2563EB]">{tpl.audience}</p>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-[#142B4A]">
                      {tpl.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {tpl.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartBuilder(tpl.id)}
                    className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#142B4A] bg-white px-4 py-2.5 text-sm font-semibold text-[#142B4A] transition-colors hover:bg-[#142B4A] hover:text-white cursor-pointer"
                  >
                    Gunakan Template Ini
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TENTANG / TRUST SECTION */}
      <section id="tentang" className="border-t border-[#E2E8F0] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-sm font-medium text-[#2563EB]">Tentang CVify AI</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#142B4A]">
                Dirancang untuk Pelamar Kerja di Indonesia.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#64748B]">
                CVify AI hadir agar mahasiswa, fresh graduate, pencari kerja pemula, hingga profesional berpengalaman dapat menyusun CV yang jelas, jujur, dan terstruktur tanpa terhalang kesulitan merangkai kata atau mengatur tata letak dokumen.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#172033]">
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>Ramah bagi pelamar yang belum memiliki pengalaman kerja formal.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>Semua hasil saran AI dapat ditinjau dan diedit sebelum dimasukkan ke CV.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>Privasi terjaga: data pribadi Anda disimpan secara lokal di browser dan tidak dijual ke pihak ketiga.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                  <ShieldCheck className="h-6 w-6 text-[#142B4A]" />
                  <h3 className="mt-3 font-display text-base font-bold text-[#142B4A]">
                    Penyimpanan Lokal Aman
                  </h3>
                  <p className="mt-1.5 text-sm text-[#64748B]">
                    Tidak ada kewajiban membuat akun. Data tetap berada di perangkat Anda.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                  <FileCheck className="h-6 w-6 text-[#142B4A]" />
                  <h3 className="mt-3 font-display text-base font-bold text-[#142B4A]">
                    Bebas Halusinasi AI
                  </h3>
                  <p className="mt-1.5 text-sm text-[#64748B]">
                    AI hanya merapikan informasi yang Anda tulis tanpa mengarang prestasi palsu.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:col-span-2">
                  <FileText className="h-6 w-6 text-[#142B4A]" />
                  <h3 className="mt-3 font-display text-base font-bold text-[#142B4A]">
                    Siap Dikirim ke HRD &amp; Portal Lowongan
                  </h3>
                  <p className="mt-1.5 text-sm text-[#64748B]">
                    Dokumen PDF A4 dihasilkan dengan teks vektor yang dapat dibaca baik oleh mata manusia maupun sistem seleksi perusahaan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="bg-[#142B4A] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            CV Profesionalmu Dimulai dari Sini.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
            Buat CV Profesional, Raih Kesempatan Lebih Besar. Mulai susun CV pertamamu sekarang dalam hitungan menit.
          </p>
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onStartBuilder()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#3B82F6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buat CV Gratis Sekarang
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E2E8F0] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <div className="max-w-sm">
              <span className="font-display text-lg font-extrabold text-[#142B4A]">CVify AI</span>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Platform pembuat CV berbasis AI yang membantu pengguna Indonesia membuat CV profesional dengan cepat, mudah, dan gratis.
              </p>
            </div>

            <div className="flex flex-wrap gap-8 text-sm text-[#64748B]">
              <a href="#home" className="hover:text-[#142B4A]">
                Home
              </a>
              <a href="#fitur" className="hover:text-[#142B4A]">
                Fitur
              </a>
              <a href="#template" className="hover:text-[#142B4A]">
                Template CV
              </a>
              <a href="#tentang" className="hover:text-[#142B4A]">
                Tentang
              </a>
              <button
                type="button"
                onClick={() => onStartBuilder()}
                className="font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                Buat CV Sekarang
              </button>
            </div>
          </div>

          <div className="mt-10 border-t border-[#E2E8F0] pt-6 flex flex-col gap-2 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} CVify AI. Seluruh hak cipta dilindungi.</p>
            <p>Data CV Anda tersimpan secara lokal di browser pengguna.</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

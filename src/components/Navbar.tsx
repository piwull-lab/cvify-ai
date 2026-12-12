import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  activePage: 'landing' | 'builder';
  onNavigateLanding: (sectionId?: string) => void;
  onOpenBuilder: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigateLanding,
  onOpenBuilder,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (sectionId?: string) => {
    setMobileOpen(false);
    onNavigateLanding(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark (single clean element) */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-xl font-extrabold tracking-tight text-[#142B4A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          CVify AI
        </a>

        {/* Zone 2: 4 single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#142B4A] hover:underline hover:underline-offset-4 transition-colors"
          >
            Home
          </a>
          <a
            href="#fitur"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('fitur');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#142B4A] hover:underline hover:underline-offset-4 transition-colors"
          >
            Fitur
          </a>
          <a
            href="#template"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('template');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#142B4A] hover:underline hover:underline-offset-4 transition-colors"
          >
            Template CV
          </a>
          <a
            href="#tentang"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('tentang');
            }}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#142B4A] hover:underline hover:underline-offset-4 transition-colors"
          >
            Tentang
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenBuilder();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activePage === 'builder' ? 'Editor CV Aktif' : 'Buat CV Sekarang'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#172033] md:hidden hover:bg-[#F8FAFC] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-2">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('home');
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC]"
            >
              Home
            </a>
            <a
              href="#fitur"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('fitur');
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC]"
            >
              Fitur
            </a>
            <a
              href="#template"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('template');
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC]"
            >
              Template CV
            </a>
            <a
              href="#tentang"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('tentang');
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F8FAFC]"
            >
              Tentang
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBuilder();
              }}
              className="mt-2 w-full rounded-lg bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              Buat CV Sekarang
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

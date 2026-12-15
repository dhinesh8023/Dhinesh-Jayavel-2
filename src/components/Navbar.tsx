import { useState } from 'react';
import { motion } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { SECTIONS, type SectionId } from '../data/portfolioData';
import type { ThemeMode } from '../utils/webglSupport';

interface NavbarProps {
  activeSection: SectionId;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (id: SectionId) => void;
}

export function Navbar({
  activeSection,
  theme,
  onToggleTheme,
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: SectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-auto">
      {/* Subtle Top Scroll Progress Line */}
      <div className="h-[2px] w-full bg-purple-200/70 dark:bg-[#17131D]" aria-hidden="true">
        <div
          data-scroll-progress-bar
          className="h-full bg-gradient-to-r from-[#7E22CE] via-[#FF32C8] to-[#D9A441] origin-left will-change-transform"
          style={{ transform: 'scaleX(0.02)' }}
        />
      </div>

      <div className="bg-white/92 dark:bg-[#08070D]/88 border-b border-purple-200/80 dark:border-[#30104F]/60 px-4 sm:px-6 lg:px-10 transition-[border-color] duration-200">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Stylized DJ Brand Monogram matching Reference Header */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('home');
            }}
            aria-label="Dhinesh Jayavel — Home"
            className="font-display text-2xl font-bold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF32C8]"
          >
            <span className="text-[#140F1F] dark:text-white">D</span>
            <span className="text-[#C026D3] dark:text-[#FF32C8]">J</span>
          </a>

          {/* Zone 2: Eight Single-Line Navigation Links */}
          <nav
            aria-label="Primary Portfolio Navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelect(sec.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-[opacity,transform] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF32C8] ${
                    isActive
                      ? 'text-[#9333EA] dark:text-white font-semibold'
                      : 'text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white'
                  }`}
                >
                  {sec.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }}
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-gradient-to-r from-[#7E22CE] via-[#FF32C8] to-[#D9A441]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Light / Dark Theme Toggle + Mobile Menu Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={theme === 'light'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-10 h-10 rounded-full flex items-center justify-center border border-purple-300/80 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#4C1D95] dark:text-[#D9A441] hover:border-[#FF32C8] transition-[transform,border-color] duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF32C8]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-purple-300/80 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Portfolio Navigation"
          className="lg:hidden bg-white/96 dark:bg-[#08070D]/96 border-b border-purple-200 dark:border-[#30104F] px-4 sm:px-6 py-4 grid grid-cols-2 gap-2 max-h-[calc(100dvh-4rem)] overflow-y-auto"
        >
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleSelect(sec.id)}
                className={`text-left px-3.5 py-2.5 min-h-[44px] flex items-center rounded-lg text-sm font-medium border transition-[transform,border-color] duration-200 cursor-pointer ${
                  isActive
                    ? 'border-[#FF32C8] bg-purple-100 dark:bg-[#30104F]/50 text-[#140F1F] dark:text-white'
                    : 'border-purple-200 dark:border-[#30104F]/50 bg-purple-50/70 dark:bg-[#17131D] text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white'
                }`}
              >
                <span className="font-mono text-xs text-[#B45309] dark:text-[#D9A441] mr-2 tabular-nums">
                  0{sec.index + 1}
                </span>
                <span className="truncate">{sec.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}

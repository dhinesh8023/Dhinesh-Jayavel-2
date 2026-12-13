import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Cpu,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Target,
} from 'lucide-react';
import {
  CERTIFICATES,
  PROFILE,
  PROJECTS,
  SKILLS,
  type SectionId,
} from '../data/portfolioData';
import {
  getPhotoThemeConfig,
  PHOTO_THEMES,
  type PhotoThemeId,
} from '../utils/photoThemes';

interface HeroAndAboutProps {
  onNavigate: (id: SectionId) => void;
  homePhotoTheme: PhotoThemeId;
  onChangeHomePhotoTheme: (id: PhotoThemeId) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroAndAboutSections({
  onNavigate,
  homePhotoTheme,
  onChangeHomePhotoTheme,
}: HeroAndAboutProps) {
  const [showFullHighlights, setShowFullHighlights] = useState(true);
  const activeHomeTheme = getPhotoThemeConfig(homePhotoTheme);

  return (
    <>
      {/* ========= SECTION 1: HOME — 3D PORTRAIT STAGE & GARAGE ========= */}
      <section
        id="home"
        aria-label="Home — 3D Portrait Garage"
        className="relative min-h-screen flex items-center pt-16 pb-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 pointer-events-auto"
          >
            <div className="rounded-2xl bg-white/86 dark:bg-transparent dark:bg-gradient-to-r dark:from-[#08070D]/88 dark:via-[#08070D]/62 dark:to-transparent p-6 sm:p-7 lg:p-6 border border-purple-200/70 dark:border-0 shadow-lg dark:shadow-none">
              <h1 className="float-gentle font-display font-bold tracking-tight leading-[0.95] text-balance">
                <motion.span
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
                  className="block text-4xl sm:text-5xl lg:text-[3.5rem] hero-chrome-title"
                >
                  DHINESH
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT_EXPO }}
                  className="block text-4xl sm:text-5xl lg:text-[3.75rem] hero-chrome-accent mt-1"
                >
                  JAYAVEL
                </motion.span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT_EXPO }}
                className="mt-4 text-base sm:text-lg font-semibold text-[#140F1F] dark:text-white"
              >
                {PROFILE.subRoles}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3, ease: EASE_OUT_EXPO }}
                className="mt-1 text-sm sm:text-base font-medium text-[#483C61] dark:text-[#D7CEE6]"
              >
                {PROFILE.degree} · {PROFILE.educationBadge.institution}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.36, ease: EASE_OUT_EXPO }}
                className="mt-3 text-sm sm:text-base text-[#483C61] dark:text-[#C9BEDB] max-w-md leading-relaxed"
              >
                &ldquo;{PROFILE.tagline}&rdquo;
              </motion.p>

              {/* Verified Portfolio Footprint Summary */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.4, ease: EASE_OUT_EXPO }}
                className="mt-4 grid grid-cols-4 gap-2 pt-3 border-t border-purple-200/80 dark:border-white/15 text-left"
              >
                <div className="float-chip">
                  <p className="font-display text-lg font-bold text-[#140F1F] dark:text-white tabular-nums">
                    {SKILLS.length}
                  </p>
                  <p className="text-[11px] text-[#483C61] dark:text-[#B8AECB]">Core Skills</p>
                </div>
                <div className="float-chip float-delay-1">
                  <p className="font-display text-lg font-bold text-[#C026D3] dark:text-[#FF32C8] tabular-nums">
                    {PROJECTS.length}
                  </p>
                  <p className="text-[11px] text-[#483C61] dark:text-[#B8AECB]">Flagship Apps</p>
                </div>
                <div className="float-chip float-delay-2">
                  <p className="font-display text-lg font-bold text-[#B45309] dark:text-[#D9A441] tabular-nums">
                    2x
                  </p>
                  <p className="text-[11px] text-[#483C61] dark:text-[#B8AECB]">Internships</p>
                </div>
                <div className="float-chip float-delay-3">
                  <p className="font-display text-lg font-bold text-[#140F1F] dark:text-white tabular-nums">
                    {CERTIFICATES.length}
                  </p>
                  <p className="text-[11px] text-[#483C61] dark:text-[#B8AECB]">Certificates</p>
                </div>
              </motion.div>

              {/* Primary Actions */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.44, ease: EASE_OUT_EXPO }}
                className="mt-6 flex flex-wrap items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-[#7E22CE] via-[#C026D3] to-[#FF32C8] text-white shadow-md hover:brightness-110 hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D9A441]"
                >
                  Explore Projects
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={PROFILE.resumeUrl}
                  download={PROFILE.resumeFilename}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border border-purple-400/70 dark:border-white/30 bg-white/90 dark:bg-[#17131D]/85 text-[#140F1F] dark:text-white hover:border-[#FF32C8] hover:-translate-y-0.5 transition-[transform,border-color] duration-200 whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-[#B45309] dark:text-[#D9A441]" />
                  Download Resume
                </a>

                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold border border-purple-300 dark:border-[#D9A441]/50 bg-purple-50 dark:bg-[#17131D]/75 text-[#4C1D95] dark:text-[#D9A441] hover:border-[#FF32C8] hover:-translate-y-0.5 transition-[transform,border-color] duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Portal → About
                </button>
              </motion.div>

              {/* Verified Social Row */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.5, ease: EASE_OUT_EXPO }}
                className="mt-5 flex flex-wrap items-center gap-2.5 text-sm"
              >
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-white/15 bg-white/80 dark:bg-[#17131D]/70 text-[#140F1F] dark:text-[#E8E0F5] hover:border-[#FF32C8] hover:text-[#C026D3] dark:hover:text-[#FF32C8] transition-[transform,border-color] duration-200"
                >
                  <Github className="w-4 h-4" />
                  <span className="text-xs font-medium">GitHub</span>
                </a>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-white/15 bg-white/80 dark:bg-[#17131D]/70 text-[#140F1F] dark:text-[#E8E0F5] hover:border-[#D9A441] hover:text-[#B45309] dark:hover:text-[#D9A441] transition-[transform,border-color] duration-200"
                >
                  <Linkedin className="w-4 h-4" />
                  <span className="text-xs font-medium">LinkedIn</span>
                </a>
                <a
                  href={PROFILE.socials.email}
                  aria-label={`Email ${PROFILE.email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-white/15 bg-white/80 dark:bg-[#17131D]/70 text-[#140F1F] dark:text-[#E8E0F5] hover:border-[#FF32C8] transition-[transform,border-color] duration-200"
                >
                  <Mail className="w-4 h-4" />
                  <span className="text-xs font-medium">{PROFILE.email}</span>
                </a>
                <a
                  href={PROFILE.socials.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 dark:border-white/15 bg-white/80 dark:bg-[#17131D]/70 text-[#140F1F] dark:text-[#E8E0F5] hover:border-[#D9A441] transition-[transform,border-color] duration-200"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-xs font-medium">WhatsApp</span>
                </a>
              </motion.div>
            </div>
          </motion.div>

          <div className="hidden lg:block lg:col-span-7" aria-hidden="true" />
        </div>

        {/* Bottom-Center Home Portrait Theme Switcher (Home Only) */}
        <div className="pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[94vw]">
          <div className="rounded-2xl bg-white/94 dark:bg-[#120D1D]/92 border border-purple-200 dark:border-[#FF32C8]/40 px-4 py-2 shadow-xl flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9333EA] dark:text-[#FF32C8] pr-2 border-r border-purple-200 dark:border-[#30104F]">
              <Palette className="w-3.5 h-3.5" />
              Home Theme · {activeHomeTheme.label}
            </span>
            <div role="group" aria-label="Home photo theme" className="flex flex-wrap items-center gap-1.5">
              {PHOTO_THEMES.map((t) => {
                const active = homePhotoTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeHomePhotoTheme(t.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-[transform,border-color] duration-200 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#FF32C8] bg-gradient-to-r from-[#7E22CE] to-[#C026D3] text-white'
                        : 'border-purple-200 dark:border-white/15 text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.swatchHex }}
                      aria-hidden="true"
                    />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========= SECTION 2: ABOUT — 3D IDENTITY PRISM CHAMBER (PHOTO-FREE) ========= */}
      <section
        id="about"
        aria-label="About — 3D Profile Chamber"
        className="relative min-h-screen flex items-center pt-16 pb-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-6 items-center">
          {/* Left Bio & Verified Badges Column */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className="lg:col-span-4 pointer-events-auto"
          >
            <div className="rounded-2xl bg-white/90 dark:bg-[#120D1D]/88 border border-purple-200 dark:border-[#6B21A8]/55 p-5 shadow-xl">
              <h2 className="float-chip font-display text-3xl font-bold text-[#140F1F] dark:text-white">
                About <span className="text-[#C026D3] dark:text-[#FF32C8]">Me</span>
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#483C61] dark:text-[#D7CEE6] leading-relaxed">
                {PROFILE.bioPrimary}
              </p>
              <p className="mt-1.5 text-xs text-[#483C61] dark:text-[#B8AECB] leading-relaxed">
                {PROFILE.bioSecondary}
              </p>

              {/* Verified Academic & Location Details */}
              <div className="mt-3 space-y-2 pt-3 border-t border-purple-200/80 dark:border-[#30104F]/80">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-[#30104F]/60 border border-purple-300 dark:border-[#FF32C8]/40 text-[#7E22CE] dark:text-[#FF32C8] shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#140F1F] dark:text-white">
                      {PROFILE.educationBadge.program}
                    </p>
                    <p className="text-[11px] text-[#483C61] dark:text-[#C9BEDB] tabular-nums">
                      {PROFILE.educationBadge.duration} · {PROFILE.educationBadge.institution}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-100 dark:bg-[#D9A441]/15 border border-amber-300 dark:border-[#D9A441]/45 text-[#B45309] dark:text-[#D9A441] shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#140F1F] dark:text-white tabular-nums">
                      CGPA: {PROFILE.educationBadge.cgpa}
                    </p>
                    <p className="text-[11px] text-[#483C61] dark:text-[#C9BEDB]">
                      Pre-final year undergraduate · Hackace 2026 &amp; SIH-26190
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 dark:bg-[#30104F]/60 border border-purple-300 dark:border-[#FF32C8]/40 text-[#7E22CE] dark:text-[#FF32C8] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#140F1F] dark:text-white">
                      {PROFILE.educationBadge.location}
                    </p>
                    <p className="text-[11px] text-[#483C61] dark:text-[#C9BEDB]">
                      Hometown: Dharmapuri, Tamil Nadu
                    </p>
                  </div>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {showFullHighlights && (
                  <motion.ul
                    key="about-highlights"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden mt-3 pt-3 border-t border-purple-200/80 dark:border-[#30104F]/80 space-y-1 text-xs text-[#140F1F] dark:text-[#E8E0F5]"
                  >
                    {PROFILE.aboutHighlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#C026D3] dark:text-[#FF32C8] font-bold" aria-hidden="true">
                          ·
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowFullHighlights((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  {showFullHighlights ? 'Compact Highlights' : 'Show Highlights'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7E22CE] dark:text-[#D9A441] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Back to Home (Close Door)
                </button>
              </div>
            </div>
          </motion.div>

          {/* Open Center Stage for Themed 3D Portrait of Dhinesh Jayavel */}
          <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />

          {/* Right "My Goals & Engineering Focus" Floating Card */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-3 pointer-events-auto"
          >
            <div className="float-slow float-delay-1 rounded-2xl bg-white/90 dark:bg-[#120D1D]/88 border border-purple-200 dark:border-[#D9A441]/45 p-5 shadow-xl">
              <div className="flex items-center gap-3 pb-3.5 border-b border-purple-200/80 dark:border-[#30104F]/80">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center border border-purple-300 dark:border-[#D9A441]/50 bg-purple-100 dark:bg-[#30104F]/60 text-[#7E22CE] dark:text-[#D9A441] shrink-0">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#140F1F] dark:text-white flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-[#C026D3] dark:text-[#FF32C8]" />
                    My Goals
                  </h3>
                  <p className="text-xs text-[#B45309] dark:text-[#D9A441] font-medium">
                    Full Stack &amp; AI Systems
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm font-medium text-[#140F1F] dark:text-[#F5F2FA] leading-relaxed">
                Grow into a Full Stack Developer &amp; Tech Leader building resilient digital products.
              </p>

              <div className="mt-3.5 pt-3 border-t border-purple-200/70 dark:border-[#30104F]/70 space-y-2 text-xs text-[#483C61] dark:text-[#C9BEDB]">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#B45309] dark:text-[#D9A441]">
                  Verified Internships
                </p>
                <p>Glowlogics · Web Development (Feb – May 2026)</p>
                <p>Saiket Systems · Web Development (June – July 2026)</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

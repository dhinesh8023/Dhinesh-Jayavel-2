import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Cpu,
  Download,
  ExternalLink,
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
import {
  triggerResumeDownload,
  type ResumeDownloadResult,
} from '../utils/resumeDownload';
import { loadKeyedDarkPortraitDataUrl } from '../utils/imageMatte';

const MOBILE_PORTRAIT_THEME_CLASSES: Record<
  PhotoThemeId,
  {
    frameBorder: string;
    bgGradient: string;
    headerBg: string;
    ringBorder: string;
    rimBorder: string;
  }
> = {
  'cyber-neon': {
    frameBorder: 'border-[#FF32C8]',
    bgGradient: 'from-[#3B1166] via-[#130722] to-[#08070D]',
    headerBg: 'bg-[#7E22CE]/75 border-[#FF32C8]/50',
    ringBorder: 'border-[#FF32C8]',
    rimBorder: 'border-[#D9A441]',
  },
  'royal-gold': {
    frameBorder: 'border-[#D9A441]',
    bgGradient: 'from-[#42290A] via-[#150E05] to-[#08070D]',
    headerBg: 'bg-[#92400E]/75 border-[#D9A441]/50',
    ringBorder: 'border-[#D9A441]',
    rimBorder: 'border-[#FBBF24]',
  },
  'emerald-matrix': {
    frameBorder: 'border-[#10B981]',
    bgGradient: 'from-[#083828] via-[#04140F] to-[#08070D]',
    headerBg: 'bg-[#047857]/75 border-[#10B981]/50',
    ringBorder: 'border-[#10B981]',
    rimBorder: 'border-[#34D399]',
  },
  'arctic-chrome': {
    frameBorder: 'border-[#C4B5FD]',
    bgGradient: 'from-[#251D3D] via-[#0B0914] to-[#08070D]',
    headerBg: 'bg-[#6D28D9]/75 border-[#C4B5FD]/50',
    ringBorder: 'border-[#C4B5FD]',
    rimBorder: 'border-[#F8FAFC]',
  },
};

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
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [resumeStatus, setResumeStatus] = useState<ResumeDownloadResult | null>(null);
  const [keyedPortraitSrc, setKeyedPortraitSrc] = useState<string | null>(null);
  const activeHomeTheme = getPhotoThemeConfig(homePhotoTheme);
  const mobileThemeClasses = MOBILE_PORTRAIT_THEME_CLASSES[homePhotoTheme];

  useEffect(() => {
    let active = true;
    loadKeyedDarkPortraitDataUrl(PROFILE.photoUrl)
      .then((dataUrl) => {
        if (active) setKeyedPortraitSrc(dataUrl);
      })
      .catch(() => {
        // Fallback to raw portrait image if canvas keying fails
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDownloadResume = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (downloadingResume) return;
    setDownloadingResume(true);
    try {
      const result = await triggerResumeDownload({
        apiUrl: PROFILE.resumeApiUrl,
        staticUrl: PROFILE.resumeUrl,
        filename: PROFILE.resumeFilename,
      });
      setResumeStatus(result);
    } finally {
      setDownloadingResume(false);
    }
  };

  return (
    <>
      {/* ========= SECTION 1: HOME — 3D PORTRAIT STAGE & GARAGE ========= */}
      <section
        id="home"
        aria-label="Home — 3D Portrait Garage"
        className="relative min-h-screen scroll-mt-16 flex flex-col justify-center gap-5 lg:gap-0 pt-20 pb-10 lg:pt-16 lg:pb-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 pointer-events-auto"
          >
            <div className="rounded-2xl bg-white/90 dark:bg-[#08070D]/80 lg:dark:bg-transparent lg:dark:bg-gradient-to-r lg:dark:from-[#08070D]/88 lg:dark:via-[#08070D]/62 lg:dark:to-transparent p-5 sm:p-7 lg:p-6 border border-purple-200/70 dark:border-[#6B21A8]/40 lg:dark:border-0 shadow-lg dark:shadow-none">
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
                className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-2 pt-3 border-t border-purple-200/80 dark:border-white/15 text-left"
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
                  href={PROFILE.resumeApiUrl}
                  download={PROFILE.resumeFilename}
                  onClick={handleDownloadResume}
                  aria-busy={downloadingResume}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border border-purple-400/70 dark:border-white/30 bg-white/90 dark:bg-[#17131D]/85 text-[#140F1F] dark:text-white hover:border-[#FF32C8] hover:-translate-y-0.5 transition-[transform,border-color] duration-200 whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-[#B45309] dark:text-[#D9A441]" />
                  {downloadingResume ? 'Downloading...' : 'Download Resume'}
                </a>

                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold border border-purple-300 dark:border-[#D9A441]/50 bg-purple-50 dark:bg-[#17131D]/75 text-[#4C1D95] dark:text-[#D9A441] hover:border-[#FF32C8] hover:-translate-y-0.5 transition-[transform,border-color] duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Portal → About
                </button>
              </motion.div>

              {resumeStatus && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-purple-200 dark:border-[#6B21A8]/50 bg-purple-50/90 dark:bg-[#17131D]/90 px-3 py-2 text-xs text-[#483C61] dark:text-[#D7CEE6]"
                >
                  <span>
                    {resumeStatus.ok
                      ? resumeStatus.env.shouldShowNewTabHint
                        ? 'Download triggered. If your preview frame blocks saves, open PDF in a new tab:'
                        : 'Resume download started.'
                      : resumeStatus.error}
                  </span>
                  <a
                    href={resumeStatus.viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#9333EA] dark:text-[#FF32C8] hover:underline whitespace-nowrap"
                  >
                    Open PDF
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={resumeStatus.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={PROFILE.resumeFilename}
                    className="inline-flex items-center gap-1 font-semibold text-[#B45309] dark:text-[#D9A441] hover:underline whitespace-nowrap"
                  >
                    Direct Save
                  </a>
                </div>
              )}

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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 max-w-full rounded-lg border border-purple-200 dark:border-white/15 bg-white/80 dark:bg-[#17131D]/70 text-[#140F1F] dark:text-[#E8E0F5] hover:border-[#FF32C8] transition-[transform,border-color] duration-200"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-medium truncate">{PROFILE.email}</span>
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

        {/* Home Portrait Theme Switcher (Flows below Hero on Mobile, Bottom-Center on Desktop) */}
        <div className="pointer-events-auto mx-auto w-full max-w-md lg:w-auto lg:max-w-[94vw] lg:absolute lg:bottom-4 lg:left-1/2 lg:-translate-x-1/2">
          <div className="rounded-2xl bg-white/94 dark:bg-[#120D1D]/92 border border-purple-200 dark:border-[#FF32C8]/40 px-3.5 py-2.5 sm:px-4 sm:py-2 shadow-xl flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9333EA] dark:text-[#FF32C8] pb-1 sm:pb-0 sm:pr-2 border-b sm:border-b-0 sm:border-r border-purple-200 dark:border-[#30104F]">
              <Palette className="w-3.5 h-3.5" />
              Home Theme · {activeHomeTheme.label}
            </span>
            <div role="group" aria-label="Home photo theme" className="flex flex-wrap items-center justify-center gap-1.5">
              {PHOTO_THEMES.map((t) => {
                const active = homePhotoTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeHomePhotoTheme(t.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-full text-xs font-semibold border transition-[transform,border-color] duration-200 cursor-pointer whitespace-nowrap ${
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

      {/* ========= MOBILE-ONLY PROFILE PORTRAIT BETWEEN HOME & ABOUT ========= */}
      <div
        aria-label="Profile Photo — Mobile Showcase"
        className="lg:hidden px-4 sm:px-6 pt-2 pb-10 pointer-events-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className={`relative max-w-md mx-auto overflow-hidden rounded-2xl border-2 ${mobileThemeClasses.frameBorder} bg-gradient-to-b ${mobileThemeClasses.bgGradient} shadow-2xl`}
        >
          {/* Corner Frame Accents */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 ${mobileThemeClasses.rimBorder} rounded-tl-md z-20`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 ${mobileThemeClasses.rimBorder} rounded-tr-md z-20`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 ${mobileThemeClasses.rimBorder} rounded-bl-md z-20`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 ${mobileThemeClasses.rimBorder} rounded-br-md z-20`}
          />

          {/* Top Edition Header */}
          <div
            className={`relative z-20 mx-3 mt-3 px-3 py-1.5 rounded-lg border ${mobileThemeClasses.headerBg} text-center`}
          >
            <p className="font-mono text-[11px] font-bold tracking-wider text-white uppercase">
              DHINESH JAYAVEL · {activeHomeTheme.accentText}
            </p>
          </div>

          {/* Portrait Stage with Glowing Concentric Halo */}
          <div className="relative pt-4 px-4 flex flex-col items-center justify-end overflow-hidden">
            <div
              aria-hidden="true"
              className={`absolute top-12 w-56 h-56 rounded-full border-2 ${mobileThemeClasses.ringBorder} opacity-75`}
            />
            <div
              aria-hidden="true"
              className={`absolute top-9 w-64 h-64 rounded-full border ${mobileThemeClasses.rimBorder} opacity-45`}
            />
            <img
              src={keyedPortraitSrc || PROFILE.photoUrl}
              alt="Dhinesh Jayavel — Full Stack Developer portrait"
              className="relative z-10 h-[330px] sm:h-[370px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(0,0,0,0.75)] select-none"
            />
          </div>

          {/* Bottom Pedestal Caption */}
          <div className="relative z-20 border-t border-white/15 bg-[#08070D]/80 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white">Dhinesh Jayavel</span>
            <span className="font-mono text-[11px] text-[#D9A441] truncate">
              Full Stack &amp; AI Systems
            </span>
          </div>
        </motion.div>
      </div>

      {/* ========= SECTION 2: ABOUT — 3D IDENTITY PRISM CHAMBER (PHOTO-FREE) ========= */}
      <section
        id="about"
        aria-label="About — 3D Profile Chamber"
        className="relative min-h-screen scroll-mt-16 flex items-center pt-20 pb-16 lg:pt-16 lg:pb-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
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

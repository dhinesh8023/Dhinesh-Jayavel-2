import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  CERTIFICATES,
  PROJECTS,
  SECTIONS,
  SKILLS,
  type SectionId,
  type SkillItem,
} from './data/portfolioData';
import { AutomotiveUniverseCanvas } from './scene/AutomotiveUniverseCanvas';
import { Navbar } from './components/Navbar';
import { LoadingScreen } from './components/LoadingScreen';
import { HeroAndAboutSections } from './components/HeroAndAboutSections';
import { SkillsAndProjectsSections } from './components/SkillsAndProjectsSections';
import { EducationAndCertificatesSections } from './components/EducationAndCertificatesSections';
import { ServicesAndContactSections } from './components/ServicesAndContactSections';
import {
  detectSoftwareWebGL,
  isWebGLAvailable,
  type ThemeMode,
} from './utils/webglSupport';
import {
  filterCertificatesByCategory,
  filterSkillsByCategory,
  quinticEase,
  type CertificateCategoryFilter,
  type SkillCategoryFilter,
} from './utils/cameraPath';
import {
  clampScrollRange,
  computeCorridorProgressFromStops,
  normalizeWheelDeltaPx,
  shouldYieldWheelToInnerScroller,
  stepInertiaScroll,
} from './utils/smoothScroll';
import type { PhotoThemeId } from './utils/photoThemes';
import {
  CERTIFICATE_AUTO_RESUME_MS,
  computeAutoResumeCountdown,
  computeProjectAutoReturnCountdown,
  PROJECT_AUTO_RETURN_MS,
} from './utils/certificateRotation';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);

const THEME_STORAGE_KEY = 'dj-portfolio-theme';

export default function App() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRafRef = useRef<number | null>(null);
  const sectionStopsRef = useRef<number[]>([]);
  const wheelTargetYRef = useRef<number | null>(null);
  const wheelRafRef = useRef<number | null>(null);

  const isAutostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'dark';
  });

  const [loading, setLoading] = useState(!isAutostart);
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [reducedMotion, setReducedMotion] = useState(false);

  // Portrait photo theme for Home section only
  const [homePhotoTheme, setHomePhotoTheme] = useState<PhotoThemeId>('cyber-neon');

  // Synced 2D + 3D Skill category filter
  const [skillFilter, setSkillFilter] = useState<SkillCategoryFilter>('All');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(SKILLS[0]);

  // Project Detail View with 5-second automatic return to normal Project Showroom
  const [selectedProjectIndex, setSelectedProjectIndex] = useState<number | null>(null);
  const [projectOpenedAtMs, setProjectOpenedAtMs] = useState<number | null>(null);
  const [projectReturnRemainingSec, setProjectReturnRemainingSec] = useState(0);

  // Certificates 360 gallery: synced category filter + automatic rotation (manual stop auto-resumes after 5s)
  const [certCategoryFilter, setCertCategoryFilter] =
    useState<CertificateCategoryFilter>('All');
  const [activeCertIndex, setActiveCertIndex] = useState(0);
  const [targetCertIndex, setTargetCertIndex] = useState(0);
  const [certModalIndex, setCertModalIndex] = useState<number | null>(null);
  const [autoSpinCerts, setAutoSpinCerts] = useState(true);
  const [certStoppedAtMs, setCertStoppedAtMs] = useState<number | null>(null);
  const [certResumeRemainingSec, setCertResumeRemainingSec] = useState(0);
  const [certSpinPulse, setCertSpinPulse] = useState(0);

  const filteredCertificates = useMemo(
    () => filterCertificatesByCategory(CERTIFICATES, certCategoryFilter),
    [certCategoryFilter],
  );

  const [selectedServiceIndex, setSelectedServiceIndex] = useState(0);
  const [contactSubjectPreset, setContactSubjectPreset] = useState('');
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    if (isAutostart) {
      setLoading(false);
      return;
    }
    const maxTimer = window.setTimeout(() => setLoading(false), 1300);
    return () => window.clearTimeout(maxTimer);
  }, [isAutostart]);

  const handleSceneReady = useCallback(() => {
    window.setTimeout(() => setLoading(false), isAutostart ? 0 : 400);
  }, [isAutostart]);

  const handleChangeSkillFilter = useCallback(
    (nextFilter: SkillCategoryFilter) => {
      setSkillFilter(nextFilter);
      const matching = filterSkillsByCategory(SKILLS, nextFilter);
      if (matching.length > 0) {
        setSelectedSkill((prev) =>
          prev && matching.some((s) => s.id === prev.id) ? prev : matching[0],
        );
      }
    },
    [],
  );

  const handleSelectProject = useCallback((index: number | null) => {
    setSelectedProjectIndex(index);
    if (index === null) {
      setProjectOpenedAtMs(null);
      setProjectReturnRemainingSec(0);
    } else {
      setProjectOpenedAtMs(Date.now());
      setProjectReturnRemainingSec(5);
    }
  }, []);

  // 5-second automatic return from Project Detail back to normal Project Showroom
  useEffect(() => {
    if (selectedProjectIndex === null || projectOpenedAtMs === null) {
      setProjectReturnRemainingSec(0);
      return;
    }

    const tick = () => {
      const status = computeProjectAutoReturnCountdown(
        {
          selectedProjectIndex,
          openedAtMs: projectOpenedAtMs,
        },
        Date.now(),
        PROJECT_AUTO_RETURN_MS,
      );
      setProjectReturnRemainingSec(status.remainingSeconds);
      if (status.shouldReturn) {
        setSelectedProjectIndex(null);
        setProjectOpenedAtMs(null);
        setProjectReturnRemainingSec(0);
      }
    };

    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [selectedProjectIndex, projectOpenedAtMs]);

  // 5-second manual-stop auto-resume timer for 360-degree Certificate rotation
  useEffect(() => {
    if (autoSpinCerts || certModalIndex !== null || certStoppedAtMs === null) {
      setCertResumeRemainingSec(0);
      return;
    }

    const tick = () => {
      const status = computeAutoResumeCountdown(
        {
          autoSpin: autoSpinCerts,
          isModalOpen: certModalIndex !== null,
          stoppedAtMs: certStoppedAtMs,
        },
        Date.now(),
        CERTIFICATE_AUTO_RESUME_MS,
      );
      setCertResumeRemainingSec(status.remainingSeconds);
      if (status.shouldResume) {
        setAutoSpinCerts(true);
        setCertStoppedAtMs(null);
        setCertResumeRemainingSec(0);
      }
    };

    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [autoSpinCerts, certModalIndex, certStoppedAtMs]);

  // GSAP ScrollTrigger choreography + cached stops + silky wheel inertia across all 8 sections
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const rebuildSectionStops = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      sectionStopsRef.current = SECTIONS.map((sec, idx) => {
        if (idx === 0) return 0;
        if (idx === SECTIONS.length - 1) return maxScroll;
        const el = document.getElementById(sec.id);
        return el ? el.getBoundingClientRect().top + y : (idx / (SECTIONS.length - 1)) * maxScroll;
      });
    };

    const updateProgressDom = (mapped: number) => {
      scrollProgressRef.current = mapped;
      const bar = document.querySelector<HTMLElement>('[data-scroll-progress-bar]');
      if (bar) {
        bar.style.transform = `scaleX(${Math.max(0.02, Math.min(1, mapped))})`;
      }
    };

    const syncProgressFromWindow = () => {
      if (sectionStopsRef.current.length !== SECTIONS.length) {
        rebuildSectionStops();
      }
      updateProgressDom(
        computeCorridorProgressFromStops(window.scrollY, sectionStopsRef.current),
      );
    };

    const stopWheelInertia = () => {
      if (wheelRafRef.current !== null) {
        window.cancelAnimationFrame(wheelRafRef.current);
        wheelRafRef.current = null;
      }
      wheelTargetYRef.current = null;
    };

    const cancelTweenOnUserInput = () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };

    let lastWheelFrameMs = 0;
    const stepWheel = (now: number) => {
      if (wheelTargetYRef.current === null) {
        wheelRafRef.current = null;
        return;
      }
      const dt = lastWheelFrameMs ? (now - lastWheelFrameMs) / 1000 : 1 / 60;
      lastWheelFrameMs = now;
      const { nextY, settled } = stepInertiaScroll(
        window.scrollY,
        wheelTargetYRef.current,
        dt,
        10.5,
      );
      window.scrollTo(0, nextY);
      syncProgressFromWindow();

      if (settled) {
        wheelRafRef.current = null;
        wheelTargetYRef.current = null;
        lastWheelFrameMs = 0;
        ScrollTrigger.update();
      } else {
        wheelRafRef.current = window.requestAnimationFrame(stepWheel);
      }
    };

    const onWheel = (e: WheelEvent) => {
      cancelTweenOnUserInput();
      if (reducedMotion || e.ctrlKey || e.metaKey || certModalIndex !== null) {
        stopWheelInertia();
        return;
      }

      // Yield cleanly when wheel happens inside an independently scrollable drawer (e.g., Certificates Grid)
      const ancestors: {
        scrollTop: number;
        scrollHeight: number;
        clientHeight: number;
        overflowY: string;
      }[] = [];
      let cursor = e.target as HTMLElement | null;
      while (cursor && cursor !== document.body && cursor !== document.documentElement) {
        const style = window.getComputedStyle(cursor);
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          ancestors.push({
            scrollTop: cursor.scrollTop,
            scrollHeight: cursor.scrollHeight,
            clientHeight: cursor.clientHeight,
            overflowY: style.overflowY,
          });
        }
        cursor = cursor.parentElement;
      }
      if (shouldYieldWheelToInnerScroller(e.deltaY, ancestors)) {
        stopWheelInertia();
        return;
      }

      e.preventDefault();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const deltaPx = normalizeWheelDeltaPx(e.deltaY, e.deltaMode, window.innerHeight);
      const base = wheelTargetYRef.current ?? window.scrollY;
      wheelTargetYRef.current = clampScrollRange(base + deltaPx, 0, maxScroll);
      if (wheelRafRef.current === null) {
        lastWheelFrameMs = performance.now();
        wheelRafRef.current = window.requestAnimationFrame(stepWheel);
      }
    };

    const onTouchStart = () => {
      cancelTweenOnUserInput();
      stopWheelInertia();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('resize', rebuildSectionStops, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        rebuildSectionStops();
        syncProgressFromWindow();
      });
      resizeObserver.observe(container);
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: () => {
          syncProgressFromWindow();
        },
      });

      SECTIONS.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveSection(sec.id),
          onEnterBack: () => setActiveSection(sec.id),
        });
      });
    }, container);

    rebuildSectionStops();
    syncProgressFromWindow();

    return () => {
      cancelTweenOnUserInput();
      stopWheelInertia();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('resize', rebuildSectionStops);
      resizeObserver?.disconnect();
      ctx.revert();
    };
  }, [reducedMotion, certModalIndex]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  const handleNavigate = useCallback(
    (id: SectionId) => {
      handleSelectProject(null);
      setCertModalIndex(null);
      setActiveSection(id);

      const el = document.getElementById(id);
      if (!el) return;

      const targetTop = id === 'home' ? 0 : el.getBoundingClientRect().top + window.scrollY;
      const startTop = window.scrollY;
      const currentIdx = SECTIONS.findIndex((s) => s.id === activeSection);
      const nextIdx = SECTIONS.findIndex((s) => s.id === id);
      const sectionDist = Math.abs(nextIdx - Math.max(0, currentIdx));

      const applyProgress = (p: number) => {
        scrollProgressRef.current = p;
        const bar = document.querySelector<HTMLElement>('[data-scroll-progress-bar]');
        if (bar) {
          bar.style.transform = `scaleX(${Math.max(0.02, Math.min(1, p))})`;
        }
      };

      if (wheelRafRef.current !== null) {
        window.cancelAnimationFrame(wheelRafRef.current);
        wheelRafRef.current = null;
      }
      wheelTargetYRef.current = null;

      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }

      if (reducedMotion || Math.abs(targetTop - startTop) < 4) {
        window.scrollTo({ top: targetTop, behavior: 'auto' });
        ScrollTrigger.update();
        if (nextIdx >= 0) {
          applyProgress(nextIdx / (SECTIONS.length - 1));
        }
        return;
      }

      // Silky C2 quintic dolly scroll across sections with zero React re-renders
      const durationMs = Math.min(1450, Math.max(840, sectionDist * 210));
      const startTime = performance.now();
      const startProgress = scrollProgressRef.current;
      const endProgress = nextIdx >= 0 ? nextIdx / (SECTIONS.length - 1) : startProgress;

      const stepScroll = (now: number) => {
        const elapsed = now - startTime;
        const rawT = Math.min(1, Math.max(0, elapsed / durationMs));
        const eased = quinticEase(rawT);
        const nextY = startTop + (targetTop - startTop) * eased;
        window.scrollTo(0, nextY);
        applyProgress(startProgress + (endProgress - startProgress) * eased);

        if (rawT < 1) {
          scrollRafRef.current = window.requestAnimationFrame(stepScroll);
        } else {
          scrollRafRef.current = null;
          ScrollTrigger.update();
          applyProgress(endProgress);
        }
      };

      scrollRafRef.current = window.requestAnimationFrame(stepScroll);
    },
    [activeSection, reducedMotion, handleSelectProject],
  );

  const pauseCertificatesForFiveSeconds = useCallback(() => {
    setAutoSpinCerts(false);
    setCertStoppedAtMs(Date.now());
  }, []);

  const handleToggleAutoSpin = useCallback(() => {
    setAutoSpinCerts((prev) => {
      const next = !prev;
      if (next) {
        setCertStoppedAtMs(null);
        setCertResumeRemainingSec(0);
      } else {
        setCertStoppedAtMs(Date.now());
        setCertResumeRemainingSec(5);
      }
      return next;
    });
  }, []);

  const handleChangeCertCategoryFilter = useCallback(
    (nextFilter: CertificateCategoryFilter) => {
      setCertCategoryFilter(nextFilter);
      setActiveCertIndex(0);
      setTargetCertIndex(0);
      setCertModalIndex(null);
    },
    [],
  );

  const handlePrevCert = useCallback(() => {
    const count = Math.max(1, filteredCertificates.length);
    const current = Math.min(activeCertIndex, count - 1);
    const next = (current - 1 + count) % count;
    setTargetCertIndex(next);
    setActiveCertIndex(next);
    pauseCertificatesForFiveSeconds();
    if (certModalIndex !== null) setCertModalIndex(next);
  }, [activeCertIndex, certModalIndex, filteredCertificates.length, pauseCertificatesForFiveSeconds]);

  const handleNextCert = useCallback(() => {
    const count = Math.max(1, filteredCertificates.length);
    const current = Math.min(activeCertIndex, count - 1);
    const next = (current + 1) % count;
    setTargetCertIndex(next);
    setActiveCertIndex(next);
    pauseCertificatesForFiveSeconds();
    if (certModalIndex !== null) setCertModalIndex(next);
  }, [activeCertIndex, certModalIndex, filteredCertificates.length, pauseCertificatesForFiveSeconds]);

  const handleFocusCert = useCallback(
    (index: number) => {
      setTargetCertIndex(index);
      setActiveCertIndex(index);
      pauseCertificatesForFiveSeconds();
    },
    [pauseCertificatesForFiveSeconds],
  );

  const handleInspectCert = useCallback(
    (index: number) => {
      setTargetCertIndex(index);
      setActiveCertIndex(index);
      setCertModalIndex(index);
      pauseCertificatesForFiveSeconds();
    },
    [pauseCertificatesForFiveSeconds],
  );

  const handleCloseCertModal = useCallback(() => {
    setCertModalIndex(null);
    if (!autoSpinCerts) {
      setCertStoppedAtMs(Date.now());
    }
  }, [autoSpinCerts]);

  const handleSpinCertificates = useCallback(() => {
    setAutoSpinCerts(true);
    setCertStoppedAtMs(null);
    setCertResumeRemainingSec(0);
    setCertSpinPulse((n) => n + 1);
  }, []);

  const handleInquireService = useCallback(
    (serviceTitle: string) => {
      setContactSubjectPreset(`Inquiry: ${serviceTitle}`);
      handleNavigate('contact');
    },
    [handleNavigate],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        if (certModalIndex !== null) handleCloseCertModal();
        else if (selectedProjectIndex !== null) handleSelectProject(null);
      } else if (selectedProjectIndex !== null) {
        if (e.key === 'ArrowRight') {
          handleSelectProject((selectedProjectIndex + 1) % PROJECTS.length);
        } else if (e.key === 'ArrowLeft') {
          handleSelectProject((selectedProjectIndex - 1 + PROJECTS.length) % PROJECTS.length);
        }
      } else if (certModalIndex !== null) {
        if (e.key === 'ArrowRight') handleNextCert();
        else if (e.key === 'ArrowLeft') handlePrevCert();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    certModalIndex,
    selectedProjectIndex,
    handleNextCert,
    handlePrevCert,
    handleCloseCertModal,
    handleSelectProject,
  ]);

  const activeIdx = Math.max(
    0,
    SECTIONS.findIndex((s) => s.id === activeSection),
  );
  const prevSection = activeIdx > 0 ? SECTIONS[activeIdx - 1] : null;
  const nextSection = activeIdx < SECTIONS.length - 1 ? SECTIONS[activeIdx + 1] : null;
  const currentSectionInfo = SECTIONS[activeIdx] || SECTIONS[0];

  const safeActiveCertIndex = Math.min(
    activeCertIndex,
    Math.max(0, filteredCertificates.length - 1),
  );
  const inspectedCertificate =
    certModalIndex !== null ? filteredCertificates[certModalIndex] || null : null;

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div
        data-active-section={activeSection}
        data-theme={theme}
        data-reduced-motion={reducedMotion ? 'true' : 'false'}
        data-door-state="closed"
        data-door-open="0.00"
        className="relative min-h-screen bg-[#F4F0FA] text-[#140F1F] dark:bg-[#08070D] dark:text-[#F5F2FA] transition-colors duration-300"
      >
        <LoadingScreen visible={loading} />

        {webglSupported ? (
          <AutomotiveUniverseCanvas
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
            isCertificatesActive={activeSection === 'certificates'}
            reducedMotion={reducedMotion}
            isSoftwareGl={isSoftwareGl}
            theme={theme}
            homePhotoTheme={homePhotoTheme}
            skillFilter={skillFilter}
            selectedProjectIndex={selectedProjectIndex}
            projectsCount={PROJECTS.length}
            selectedSkillId={selectedSkill?.id || null}
            onSelectSkill={setSelectedSkill}
            onSelectProject={handleSelectProject}
            certificates={filteredCertificates}
            targetCertIndex={targetCertIndex}
            certModalOpen={certModalIndex !== null}
            autoSpinCerts={autoSpinCerts}
            certSpinPulse={certSpinPulse}
            onActiveFrontCertChange={setActiveCertIndex}
            onSelectCertificate={handleInspectCert}
            onCertManualInteraction={pauseCertificatesForFiveSeconds}
            selectedServiceIndex={selectedServiceIndex}
            onSelectService={setSelectedServiceIndex}
            envelopeOpen={envelopeOpen}
            onReady={handleSceneReady}
          />
        ) : (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-0 bg-gradient-to-b from-[#EDE6F8] via-[#F4F0FA] to-[#DDD2F0] dark:from-[#17131D] dark:via-[#08070D] dark:to-[#30104F]/40"
          />
        )}

        <Navbar
          activeSection={activeSection}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
        />

        {/* Smooth Bottom-Right Section Stepper Control */}
        <aside
          aria-label="Section Transition Controls"
          className="hidden xl:flex fixed bottom-5 right-6 z-30 pointer-events-auto items-center gap-1.5 rounded-full bg-white/90 dark:bg-[#120D1D]/90 border border-purple-200 dark:border-[#6B21A8]/55 px-2.5 py-1.5 shadow-xl"
        >
          <button
            type="button"
            disabled={!prevSection}
            onClick={() => prevSection && handleNavigate(prevSection.id)}
            aria-label={prevSection ? `Go to previous section: ${prevSection.label}` : 'At first section'}
            className="p-1.5 rounded-full text-[#483C61] dark:text-[#C9BEDB] hover:text-[#FF32C8] disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <span className="font-mono text-[11px] font-semibold text-[#140F1F] dark:text-[#E8E0F5] px-1.5 tabular-nums whitespace-nowrap">
            0{activeIdx + 1}/0{SECTIONS.length} · {currentSectionInfo.label}
          </span>
          <button
            type="button"
            disabled={!nextSection}
            onClick={() => nextSection && handleNavigate(nextSection.id)}
            aria-label={nextSection ? `Go to next section: ${nextSection.label}` : 'At final section'}
            className="p-1.5 rounded-full text-[#483C61] dark:text-[#C9BEDB] hover:text-[#FF32C8] disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </aside>

        <main ref={scrollContainerRef} className="relative z-10 pointer-events-none">
          <HeroAndAboutSections
            onNavigate={handleNavigate}
            homePhotoTheme={homePhotoTheme}
            onChangeHomePhotoTheme={setHomePhotoTheme}
          />

          <SkillsAndProjectsSections
            skillFilter={skillFilter}
            onChangeSkillFilter={handleChangeSkillFilter}
            selectedSkill={selectedSkill}
            onSelectSkill={setSelectedSkill}
            selectedProjectIndex={selectedProjectIndex}
            projectReturnRemainingSec={projectReturnRemainingSec}
            onSelectProject={handleSelectProject}
          />

          <EducationAndCertificatesSections
            filteredCertificates={filteredCertificates}
            certCategoryFilter={certCategoryFilter}
            onChangeCertCategoryFilter={handleChangeCertCategoryFilter}
            activeCertIndex={safeActiveCertIndex}
            autoSpin={autoSpinCerts}
            resumeRemainingSec={certResumeRemainingSec}
            onToggleAutoSpin={handleToggleAutoSpin}
            onSpinGallery={handleSpinCertificates}
            onFocusCertificate={handleFocusCert}
            onPrevCertificate={handlePrevCert}
            onNextCertificate={handleNextCert}
            onInspectCertificate={handleInspectCert}
            inspectedCertificate={inspectedCertificate}
            onCloseCertificateModal={handleCloseCertModal}
          />

          <ServicesAndContactSections
            selectedServiceIndex={selectedServiceIndex}
            onSelectService={setSelectedServiceIndex}
            onInquireService={handleInquireService}
            contactSubjectPreset={contactSubjectPreset}
            onContactFocusChange={setEnvelopeOpen}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={() => setReducedMotion((v) => !v)}
          />
        </main>
      </div>
    </MotionConfig>
  );
}

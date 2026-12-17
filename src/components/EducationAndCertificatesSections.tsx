import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  RotateCw,
  X,
} from 'lucide-react';
import {
  CERTIFICATES,
  EDUCATION_MILESTONES,
  type CertificateItem,
} from '../data/portfolioData';
import type { CertificateCategoryFilter } from '../utils/cameraPath';

interface EducationAndCertificatesProps {
  filteredCertificates: CertificateItem[];
  certCategoryFilter: CertificateCategoryFilter;
  onChangeCertCategoryFilter: (filter: CertificateCategoryFilter) => void;
  activeCertIndex: number;
  autoSpin: boolean;
  resumeRemainingSec: number;
  onToggleAutoSpin: () => void;
  onSpinGallery: () => void;
  onFocusCertificate: (index: number) => void;
  onPrevCertificate: () => void;
  onNextCertificate: () => void;
  onInspectCertificate: (index: number) => void;
  inspectedCertificate: CertificateItem | null;
  onCloseCertificateModal: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function EducationAndCertificatesSections({
  filteredCertificates,
  certCategoryFilter,
  onChangeCertCategoryFilter,
  activeCertIndex,
  autoSpin,
  resumeRemainingSec,
  onToggleAutoSpin,
  onSpinGallery,
  onFocusCertificate,
  onPrevCertificate,
  onNextCertificate,
  onInspectCertificate,
  inspectedCertificate,
  onCloseCertificateModal,
}: EducationAndCertificatesProps) {
  const [showAllEduDetails, setShowAllEduDetails] = useState(true);
  const [showAllCertsGrid, setShowAllCertsGrid] = useState(false);

  const visibleCertificates =
    filteredCertificates.length > 0 ? filteredCertificates : CERTIFICATES;
  const safeActiveIdx = Math.min(
    activeCertIndex,
    Math.max(0, visibleCertificates.length - 1),
  );
  const currentCert = visibleCertificates[safeActiveIdx] || CERTIFICATES[0];

  return (
    <>
      {/* ========= SECTION 5: EDUCATION — 3D ROAD TIMELINE ========= */}
      <section
        id="education"
        aria-label="Education — 3D Road Timeline"
        className="relative min-h-screen scroll-mt-16 flex items-center pt-20 pb-16 lg:py-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 pointer-events-auto"
          >
            <div className="rounded-2xl bg-white/90 dark:bg-[#120D1D]/88 border border-purple-200 dark:border-[#6B21A8]/55 p-4 sm:p-5 shadow-xl">
            <h2 className="float-chip font-display text-3xl sm:text-4xl font-bold text-[#140F1F] dark:text-white">
              My <span className="text-[#C026D3] dark:text-[#FF32C8]">Education</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#483C61] dark:text-[#C9BEDB]">
              Verified academic milestones along the illuminated engineering road.
            </p>

            {/* Primary Verified Academic Banner */}
            <div className="mt-3 p-3 rounded-xl bg-purple-50/90 dark:bg-[#17131D]/90 border border-purple-200 dark:border-[#D9A441]/50 space-y-0.5">
              <p className="font-mono text-[11px] font-semibold text-[#9333EA] dark:text-[#FF32C8] tabular-nums">
                2024 – Started B.Tech Information Technology · Current CGPA – 7.5
              </p>
              <p className="font-display text-sm sm:text-base font-bold text-[#140F1F] dark:text-white">
                2024–2028 · Hindusthan College of Engineering and Technology
              </p>
            </div>

            <AnimatePresence initial={false}>
              {showAllEduDetails && (
                <motion.div
                  key="edu-details"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
                  className="mt-3 space-y-2 overflow-hidden"
                >
                  {EDUCATION_MILESTONES.map((item, idx) => (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                    >
                      <div className={`float-chip ${idx === 1 ? 'float-delay-1' : idx === 2 ? 'float-delay-2' : ''} p-2.5 sm:p-3 rounded-xl bg-purple-50/75 dark:bg-[#17131D]/85 border border-purple-200/80 dark:border-[#30104F]/75`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-mono text-[11px] text-[#B45309] dark:text-[#D9A441] tabular-nums">
                          0{idx + 1} · {item.period}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#9333EA] dark:text-[#FF32C8] tabular-nums">
                          {item.highlight}
                        </span>
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#140F1F] dark:text-white mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-[11px] font-medium text-[#483C61] dark:text-[#E8E0F5]">
                        {item.institution} · {item.location}
                      </p>
                      <ul className="mt-1.5 pt-1.5 border-t border-purple-200/60 dark:border-[#30104F]/60 space-y-0.5 text-[11px] text-[#483C61] dark:text-[#B8AECB] leading-snug">
                        {item.details.map((detail) => (
                          <li key={detail} className="flex items-start gap-1.5">
                            <span className="text-[#B45309] dark:text-[#D9A441]" aria-hidden="true">·</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                      </div>
                    </motion.article>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setShowAllEduDetails((v) => !v)}
              className="mt-3.5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              {showAllEduDetails ? 'Compact View' : 'View Academic Coursework'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            </div>
          </motion.div>

          <div className="hidden lg:block lg:col-span-7" aria-hidden="true" />
        </div>
      </section>

      {/* ========= SECTION 6: CERTIFICATES — 360° AUTOMATIC GALLERY ========= */}
      <section
        id="certificates"
        aria-label="Certificates — 360° Automatic 3D Certificate Gallery"
        className="relative min-h-screen scroll-mt-16 flex flex-col justify-between pt-20 pb-16 lg:py-24 px-4 sm:px-6 lg:px-10 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-6 items-start">
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className="lg:col-span-4 pointer-events-auto"
          >
            <div className="rounded-2xl bg-white/90 dark:bg-[#120D1D]/88 border border-purple-200 dark:border-[#6B21A8]/55 p-4 sm:p-6 shadow-xl">
            <div className="float-chip flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#C026D3] dark:text-[#FF32C8]">
                Certificates
              </h2>
              <span className="font-mono text-xs text-[#B45309] dark:text-[#D9A441] tabular-nums">
                {visibleCertificates.length} of {CERTIFICATES.length} Verified
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#483C61] dark:text-[#C9BEDB]">
              Continuous 360° automatic showcase across {CERTIFICATES.length} verified internships, courses, hackathons, and workshops. Stop manually anytime — rotation automatically resumes after 5 seconds.
            </p>

            {/* Category Filter Tabs (Matching Skills Section) */}
            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Certificate category filter">
              {(['All', 'Internship', 'Course', 'Hackathon', 'Workshop'] as const).map(
                (cat) => {
                  const count =
                    cat === 'All'
                      ? CERTIFICATES.length
                      : CERTIFICATES.filter((c) => c.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={certCategoryFilter === cat}
                      onClick={() => onChangeCertCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                        certCategoryFilter === cat
                          ? 'border-[#FF32C8] bg-gradient-to-r from-[#7E22CE] to-[#C026D3] text-white shadow-sm'
                          : 'border-purple-200 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                },
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowAllCertsGrid((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                {showAllCertsGrid ? 'Hide Gallery Grid' : `View All (${visibleCertificates.length})`}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onSpinGallery}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-purple-300 dark:border-[#D9A441]/55 bg-white/90 dark:bg-[#17131D] text-[#B45309] dark:text-[#D9A441] hover:border-[#FF32C8] hover:-translate-y-0.5 transition-[transform,border-color] duration-200 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Spin 360°
              </button>
            </div>
            </div>
          </motion.div>

          <div className="hidden lg:block lg:col-span-8" aria-hidden="true" />
        </div>

        {/* Bottom Gallery Controls & Front-Center Certificate HUD */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="max-w-4xl mx-auto w-full mt-auto pt-8 pointer-events-auto space-y-4"
        >
          <AnimatePresence>
            {showAllCertsGrid && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.985 }}
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className="rounded-2xl bg-white/96 dark:bg-[#08070D]/95 border border-purple-200 dark:border-[#D9A441]/50 p-4 sm:p-5 shadow-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="font-display text-lg font-bold text-[#140F1F] dark:text-white">
                    {certCategoryFilter === 'All'
                      ? `Verified Credentials (${visibleCertificates.length})`
                      : `${certCategoryFilter} Certificates (${visibleCertificates.length})`}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Certificate drawer category filter">
                    {(['All', 'Internship', 'Course', 'Hackathon', 'Workshop'] as const).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => onChangeCertCategoryFilter(cat)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                            certCategoryFilter === cat
                              ? 'border-[#FF32C8] bg-[#7E22CE] text-white'
                              : 'border-purple-200 dark:border-[#30104F] text-[#483C61] dark:text-[#C9BEDB]'
                          }`}
                        >
                          {cat}
                        </button>
                      ),
                    )}
                    <button
                      type="button"
                      onClick={() => setShowAllCertsGrid(false)}
                      className="ml-2 text-xs text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 max-h-[48dvh] overflow-y-auto pr-1">
                  {visibleCertificates.map((cert, idx) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => {
                        setShowAllCertsGrid(false);
                        onInspectCertificate(idx);
                      }}
                      className="text-left rounded-xl border border-purple-200 dark:border-[#30104F] bg-purple-50/70 dark:bg-[#17131D] p-2.5 hover:border-[#FF32C8] transition-[transform,border-color] duration-200 cursor-pointer"
                    >
                      <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#08070D] mb-2">
                        <img
                          src={cert.imageUrl}
                          alt={cert.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-mono text-[10px] text-[#B45309] dark:text-[#D9A441]">
                        {cert.category} · {cert.date}
                      </p>
                      <p className="text-xs font-semibold text-[#140F1F] dark:text-white truncate">
                        {cert.title}
                      </p>
                      <p className="text-[11px] text-[#483C61] dark:text-[#C9BEDB] truncate">
                        {cert.provider}
                      </p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="rounded-2xl bg-white/94 dark:bg-[#08070D]/92 border border-purple-200 dark:border-[#D9A441]/45 p-4 sm:p-5 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="float-chip float-delay-1">
                <p className="font-mono text-xs text-[#B45309] dark:text-[#D9A441] tabular-nums">
                  {String(safeActiveIdx + 1).padStart(2, '0')} / {String(visibleCertificates.length).padStart(2, '0')} · {currentCert.category} · {currentCert.date}
                  {!autoSpin && resumeRemainingSec > 0
                    ? ` · Manual Pause (Auto-360° in ${resumeRemainingSec}s)`
                    : ' · Auto-360° Active'}
                </p>
                <h3 className="font-display text-xl font-bold text-[#140F1F] dark:text-white mt-0.5">
                  {currentCert.title}
                </h3>
                <p className="text-sm text-[#9333EA] dark:text-[#FF32C8]">{currentCert.provider}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onToggleAutoSpin}
                  aria-pressed={!autoSpin}
                  aria-label={autoSpin ? 'Stop 360 rotation manually' : 'Resume 360 rotation'}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-full text-xs font-semibold border transition-[transform,border-color] duration-200 cursor-pointer whitespace-nowrap ${
                    autoSpin
                      ? 'border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                      : 'border-[#FF32C8] bg-[#FF32C8]/15 text-[#9D174D] dark:text-[#FF32C8]'
                  }`}
                >
                  {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {autoSpin ? 'Stop Rotation' : `Resume (${resumeRemainingSec || 5}s)`}
                </button>
                <button
                  type="button"
                  onClick={onPrevCertificate}
                  aria-label="Previous certificate"
                  className="p-2.5 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={onNextCertificate}
                  aria-label="Next certificate"
                  className="p-2.5 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#17131D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onInspectCertificate(safeActiveIdx)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-xs font-semibold bg-[#D9A441] text-[#08070D] hover:bg-[#e5b557] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-4 h-4" />
                  Inspect
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-purple-200 dark:border-[#30104F]/60 flex items-center gap-2 overflow-x-auto pb-1">
              {visibleCertificates.map((cert, idx) => {
                const isFront = idx === safeActiveIdx;
                return (
                  <button
                    key={cert.id}
                    type="button"
                    onClick={() => onFocusCertificate(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-[transform,border-color] duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      isFront
                        ? 'border-[#FF32C8] bg-gradient-to-r from-[#7E22CE] to-[#C026D3] text-white'
                        : 'border-purple-200 dark:border-[#30104F]/60 bg-purple-50 dark:bg-[#17131D] text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                    }`}
                  >
                    {cert.category === 'Internship'
                      ? `${cert.title} · ${cert.provider}`
                      : cert.title}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ========= CERTIFICATE LARGE DETAILED PREVIEW MODAL ========= */}
      <AnimatePresence>
        {inspectedCertificate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Certificate preview: ${inspectedCertificate.title}`}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-6 pointer-events-auto"
            onClick={onCloseCertificateModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#17131D] border border-purple-300 dark:border-[#D9A441] p-4 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 pb-3 sm:pb-4 border-b border-purple-200 dark:border-[#30104F]">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-[#B45309] dark:text-[#D9A441]">
                    {inspectedCertificate.category} · {inspectedCertificate.date}
                  </p>
                  <h3 className="font-display text-lg sm:text-2xl font-bold text-[#140F1F] dark:text-white mt-0.5">
                    {inspectedCertificate.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9333EA] dark:text-[#FF32C8]">
                    {inspectedCertificate.provider}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCloseCertificateModal}
                  aria-label="Close certificate preview"
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#08070D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  Close
                </button>
              </div>

              <div className="mt-4 sm:mt-5 rounded-xl bg-purple-50 dark:bg-[#08070D] border border-purple-200 dark:border-[#30104F] flex items-center justify-center max-h-[56dvh] sm:max-h-[66vh] overflow-hidden">
                <img
                  src={inspectedCertificate.imageUrl}
                  alt={`${inspectedCertificate.title} — ${inspectedCertificate.provider}`}
                  referrerPolicy="no-referrer"
                  className="max-h-[54dvh] sm:max-h-[65vh] w-auto object-contain"
                />
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onPrevCertificate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#08070D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={onNextCertificate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#08070D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

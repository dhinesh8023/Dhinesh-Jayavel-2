import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Github,
  Layers,
  MoveHorizontal,
  X,
} from 'lucide-react';
import {
  MINI_PROJECTS,
  PROJECTS,
  SKILLS,
  type SkillItem,
} from '../data/portfolioData';
import {
  filterSkillsByCategory,
  type SkillCategoryFilter,
} from '../utils/cameraPath';

interface SkillsAndProjectsProps {
  skillFilter: SkillCategoryFilter;
  onChangeSkillFilter: (filter: SkillCategoryFilter) => void;
  selectedSkill: SkillItem | null;
  onSelectSkill: (skill: SkillItem) => void;
  selectedProjectIndex: number | null;
  projectReturnRemainingSec: number;
  onSelectProject: (index: number | null) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SkillsAndProjectsSections({
  skillFilter,
  onChangeSkillFilter,
  selectedSkill,
  onSelectSkill,
  selectedProjectIndex,
  projectReturnRemainingSec,
  onSelectProject,
}: SkillsAndProjectsProps) {
  const [showMinis, setShowMinis] = useState(false);
  const [showAllProjectsGrid, setShowAllProjectsGrid] = useState(false);

  const filteredSkills = filterSkillsByCategory(SKILLS, skillFilter);

  const activeSkill =
    selectedSkill && filteredSkills.some((s) => s.id === selectedSkill.id)
      ? selectedSkill
      : filteredSkills[0] || SKILLS[0];

  const activeProject =
    selectedProjectIndex !== null ? PROJECTS[selectedProjectIndex] : null;

  return (
    <>
      {/* ========= SECTION 3: SKILLS — 3D TECHNOLOGY UNIVERSE ========= */}
      <section
        id="skills"
        aria-label="Skills — 3D Technology Universe"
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
            <div className="rounded-2xl bg-white/90 dark:bg-[#120D1D]/88 border border-purple-200 dark:border-[#6B21A8]/55 p-4 sm:p-6 shadow-xl">
            <div className="float-chip flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#140F1F] dark:text-white">
                My <span className="text-[#C026D3] dark:text-[#FF32C8]">Skills</span>
              </h2>
              <span className="font-mono text-xs text-[#B45309] dark:text-[#D9A441] tabular-nums">
                {filteredSkills.length} of {SKILLS.length} Verified
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#483C61] dark:text-[#C9BEDB]">
              Full-stack engineering, database systems, UI/UX prototyping, and ML workflows.
            </p>

            {/* Category Filter Tabs */}
            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Skill category filter">
              {(['All', 'Frontend', 'Backend & Data', 'Languages', 'Tools & AI'] as const).map(
                (cat) => {
                  const count =
                    cat === 'All' ? SKILLS.length : SKILLS.filter((s) => s.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={skillFilter === cat}
                      onClick={() => onChangeSkillFilter(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                        skillFilter === cat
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

            {/* Active Skill Readout with Verified Proficiency Hairline Bar */}
            <motion.div
              key={activeSkill.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="float-gentle mt-4 p-4 rounded-xl bg-purple-50/90 dark:bg-[#17131D]/90 border border-purple-200 dark:border-[#D9A441]/40"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#140F1F] dark:text-white">
                  {activeSkill.name}
                </h3>
                <span className="font-mono text-xs font-semibold text-[#B45309] dark:text-[#D9A441] tabular-nums">
                  {activeSkill.category}
                  {typeof activeSkill.proficiency === 'number'
                    ? ` · ${activeSkill.proficiency}%`
                    : ''}
                </span>
              </div>
              {typeof activeSkill.proficiency === 'number' && (
                <div className="mt-2 h-1.5 w-full rounded-full bg-purple-200/80 dark:bg-[#2C1E42] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7E22CE] via-[#FF32C8] to-[#D9A441]"
                    style={{ width: `${activeSkill.proficiency}%` }}
                  />
                </div>
              )}
              <p className="mt-2 text-xs sm:text-sm text-[#483C61] dark:text-[#D7CEE6] leading-relaxed">
                {activeSkill.description}
              </p>
            </motion.div>

            {/* All 16 Verified Skills Selector */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {filteredSkills.map((skill, sIdx) => {
                const isSelected = activeSkill.id === skill.id;
                const delayCls =
                  sIdx % 4 === 1
                    ? 'float-delay-1'
                    : sIdx % 4 === 2
                      ? 'float-delay-2'
                      : sIdx % 4 === 3
                        ? 'float-delay-3'
                        : '';
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => onSelectSkill(skill)}
                    className={`text-left px-2.5 sm:px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 rounded-lg border transition-[transform,border-color,box-shadow] duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-[#FF32C8] bg-purple-100 dark:bg-[#30104F]/60 text-[#140F1F] dark:text-white'
                        : 'border-purple-200/80 dark:border-[#30104F]/75 bg-white/80 dark:bg-[#17131D]/80 text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]/60 hover:text-[#140F1F] dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] sm:text-xs font-semibold truncate">{skill.name}</span>
                      {typeof skill.proficiency === 'number' ? (
                        <span className="font-mono text-[10px] sm:text-[11px] text-[#B45309] dark:text-[#D9A441] tabular-nums shrink-0">
                          {skill.proficiency}%
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-[#7E22CE] dark:text-[#A99DC0] shrink-0">
                          {skill.category.split(' ')[0]}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            </div>
          </motion.div>

          <div className="hidden lg:block lg:col-span-7" aria-hidden="true" />
        </div>
      </section>

      {/* ========= SECTION 4: PROJECTS — INTERACTIVE 3D PROJECT SHOWROOM ========= */}
      <section
        id="projects"
        aria-label="Projects — Interactive 3D Project Showroom"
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
            <h2 className="float-chip font-display text-3xl sm:text-4xl font-bold text-[#140F1F] dark:text-white">
              My <span className="text-[#C026D3] dark:text-[#FF32C8]">Projects</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#483C61] dark:text-[#C9BEDB]">
              {PROJECTS.length} flagship builds &amp; {MINI_PROJECTS.length} internship web utilities spanning AI systems, full-stack platforms, and ML models.
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#B45309] dark:text-[#D9A441]">
              <MoveHorizontal className="w-3.5 h-3.5" />
              Drag the 3D showroom arc or click any panel below
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowAllProjectsGrid((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#E11D9C] text-white hover:brightness-110 hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
              >
                {showAllProjectsGrid ? 'Hide Grid' : `View All (${PROJECTS.length})`}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowMinis((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-purple-300 dark:border-[#D9A441]/55 bg-white/90 dark:bg-[#17131D] text-[#B45309] dark:text-[#D9A441] hover:border-[#FF32C8] hover:-translate-y-0.5 transition-[transform,border-color] duration-200 cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" />
                {showMinis ? 'Hide Minis (6)' : 'Mini Builds (6)'}
              </button>
            </div>
            </div>
          </motion.div>

          <div className="hidden lg:block lg:col-span-8" aria-hidden="true" />
        </div>

        {/* Bottom Showroom Selector Strip & Focused 3D Inspection Panel */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="max-w-7xl mx-auto w-full mt-auto pt-8 space-y-3 pointer-events-auto"
        >
          <AnimatePresence mode="wait">
            {activeProject && (
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.985 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                role="region"
                aria-label={`Project details for ${activeProject.title}`}
                className="rounded-2xl bg-white/95 dark:bg-[#17131D]/95 border border-purple-300 dark:border-[#D9A441]/55 p-4 sm:p-5 shadow-2xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[#B45309] dark:text-[#D9A441]">
                      Project {activeProject.number} · {activeProject.subtitle}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#140F1F] dark:text-white mt-0.5">
                      {activeProject.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {projectReturnRemainingSec > 0 && (
                      <span
                        data-testid="project-return-countdown"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[11px] font-semibold border border-[#FF32C8]/50 bg-[#FF32C8]/10 text-[#9D174D] dark:text-[#FF32C8] tabular-nums"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Returning in {projectReturnRemainingSec}s
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label="Previous project"
                      onClick={() =>
                        onSelectProject(
                          (selectedProjectIndex! - 1 + PROJECTS.length) % PROJECTS.length,
                        )
                      }
                      className="p-2 rounded-full border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#08070D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next project"
                      onClick={() =>
                        onSelectProject((selectedProjectIndex! + 1) % PROJECTS.length)
                      }
                      className="p-2 rounded-full border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#08070D] text-[#140F1F] dark:text-white hover:border-[#FF32C8] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Reset showroom camera"
                      onClick={() => onSelectProject(null)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#08070D] text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Overview
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-8 space-y-2">
                    <p className="text-xs sm:text-sm text-[#140F1F] dark:text-[#E8E0F5] leading-relaxed">
                      {activeProject.description}
                    </p>
                    <ul className="grid sm:grid-cols-3 gap-2 pt-1 text-xs text-[#483C61] dark:text-[#C9BEDB]">
                      {activeProject.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C026D3] dark:text-[#FF32C8] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="font-mono text-xs text-[#9333EA] dark:text-[#FF32C8]">
                      Stack: {activeProject.techStack.join(' · ')}
                    </p>
                  </div>
                  <div className="md:col-span-4 flex flex-wrap items-center justify-start md:justify-end gap-2.5">
                    {activeProject.githubUrl && (
                      <a
                        href={activeProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-purple-300 dark:border-[#30104F] bg-purple-50 dark:bg-[#08070D] text-[#140F1F] dark:text-white hover:border-[#FF32C8]"
                      >
                        <Github className="w-3.5 h-3.5" />
                        GitHub Source
                      </a>
                    )}
                    {activeProject.liveUrl && (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-[#7E22CE] to-[#FF32C8] text-white hover:brightness-110"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Live Demo
                      </a>
                    )}
                    {!activeProject.githubUrl && !activeProject.liveUrl && activeProject.availabilityNote && (
                      <span className="text-xs font-mono text-[#B45309] dark:text-[#D9A441]">
                        {activeProject.availabilityNote}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Horizontal Project Showroom Selector Strip (Swipeable row on mobile, 4/8-col grid on sm/lg) */}
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-2 sm:pb-0 sm:grid sm:grid-cols-4 lg:grid-cols-8">
            {PROJECTS.map((project, idx) => {
              const isSelected = selectedProjectIndex === idx;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectProject(isSelected ? null : idx)}
                  className={`w-[164px] shrink-0 snap-start sm:w-auto text-left p-3 rounded-xl border transition-[transform,border-color,box-shadow] duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-[#FF32C8] bg-purple-100 dark:bg-[#30104F]/65 text-[#140F1F] dark:text-white'
                      : 'border-purple-200 dark:border-[#30104F]/80 bg-white/90 dark:bg-[#08070D]/88 text-[#483C61] dark:text-[#C9BEDB] hover:border-[#FF32C8]'
                  }`}
                >
                  <p className="font-mono text-[11px] text-[#B45309] dark:text-[#D9A441] tabular-nums">
                    {project.number} {project.liveUrl ? '· Live' : ''}
                  </p>
                  <p className="font-display text-xs sm:text-sm font-semibold text-[#140F1F] dark:text-white mt-0.5 line-clamp-2">
                    {project.title}
                  </p>
                  <p className="text-[11px] text-[#6B5B8A] dark:text-[#9D8EB8] mt-1 truncate">
                    {project.techStack.join(' · ')}
                  </p>
                </button>
              );
            })}
          </div>

          <AnimatePresence initial={false}>
            {showAllProjectsGrid && (
              <motion.div
                key="all-projects-grid"
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.985 }}
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className="rounded-2xl bg-white/96 dark:bg-[#08070D]/95 border border-purple-200 dark:border-[#30104F] p-5 shadow-2xl"
              >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold text-[#140F1F] dark:text-white">
                  All Flagship Projects ({PROJECTS.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAllProjectsGrid(false)}
                  className="text-xs font-medium text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PROJECTS.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="rounded-xl border border-purple-200 dark:border-[#30104F]/75 bg-purple-50/70 dark:bg-[#17131D] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="font-mono text-[11px] text-[#B45309] dark:text-[#D9A441]">
                        {proj.number} · {proj.subtitle}
                      </p>
                      <h4 className="font-display text-base font-bold text-[#140F1F] dark:text-white mt-1">
                        {proj.title}
                      </h4>
                      <p className="text-xs text-[#483C61] dark:text-[#C9BEDB] mt-1.5 leading-relaxed">
                        {proj.description}
                      </p>
                      <ul className="mt-2 space-y-1 text-[11px] text-[#483C61] dark:text-[#B8AECB]">
                        {proj.features.map((f) => (
                          <li key={f}>· {f}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-purple-200 dark:border-[#30104F]/60 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProject(idx);
                          setShowAllProjectsGrid(false);
                        }}
                        className="text-[#7E22CE] dark:text-[#FF32C8] font-semibold hover:underline cursor-pointer"
                      >
                        Zoom in 3D
                      </button>
                      <div className="flex items-center gap-3">
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#140F1F] dark:text-white hover:text-[#FF32C8]"
                          >
                            GitHub
                          </a>
                        )}
                        {proj.liveUrl && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#B45309] dark:text-[#D9A441] font-semibold"
                          >
                            Live
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showMinis && (
              <motion.div
                key="mini-projects-grid"
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.985 }}
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className="rounded-2xl bg-white/96 dark:bg-[#08070D]/95 border border-purple-200 dark:border-[#30104F] p-5 shadow-2xl"
              >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold text-[#140F1F] dark:text-white">
                  Internship Mini Web Applications ({MINI_PROJECTS.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setShowMinis(false)}
                  className="text-xs text-[#483C61] dark:text-[#C9BEDB] hover:text-[#140F1F] dark:hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {MINI_PROJECTS.map((mini) => (
                  <div
                    key={mini.id}
                    className="rounded-xl border border-purple-200 dark:border-[#30104F]/70 bg-purple-50/70 dark:bg-[#17131D] p-3 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="aspect-video rounded-lg overflow-hidden bg-[#08070D] border border-purple-200 dark:border-[#30104F]/50 mb-3">
                        <img
                          src={mini.screenshotUrl}
                          alt={`${mini.title} screenshot`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-mono text-[11px] text-[#B45309] dark:text-[#D9A441]">
                        {mini.number}
                      </p>
                      <h4 className="font-display text-sm font-semibold text-[#140F1F] dark:text-white mt-0.5">
                        {mini.title}
                      </h4>
                      <p className="text-xs text-[#483C61] dark:text-[#C9BEDB] mt-1">
                        {mini.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-purple-200 dark:border-[#30104F]/50 text-xs">
                      <span className="font-mono text-[#6B5B8A] dark:text-[#9D8EB8]">
                        {mini.techStack.join(' · ')}
                      </span>
                      <a
                        href={mini.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#9333EA] dark:text-[#FF32C8] font-semibold hover:underline whitespace-nowrap"
                      >
                        Source Code
                      </a>
                    </div>
                  </div>
                ))}
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </>
  );
}

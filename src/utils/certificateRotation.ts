export const CERTIFICATE_AUTO_RESUME_MS = 5_000;
export const PROJECT_AUTO_RETURN_MS = 5_000;

export interface CertificateAutoResumeState {
  autoSpin: boolean;
  isModalOpen: boolean;
  stoppedAtMs: number | null;
}

/**
 * Pure helper computing whether 360-degree certificate rotation should resume
 * automatically after 5 seconds of being manually stopped.
 */
export function computeAutoResumeCountdown(
  state: CertificateAutoResumeState,
  nowMs: number,
  delayMs = CERTIFICATE_AUTO_RESUME_MS,
): { shouldResume: boolean; remainingSeconds: number } {
  if (state.autoSpin || state.isModalOpen || state.stoppedAtMs === null) {
    return { shouldResume: false, remainingSeconds: 0 };
  }

  const elapsed = Math.max(0, nowMs - state.stoppedAtMs);
  const remainingMs = Math.max(0, delayMs - elapsed);
  const remainingSeconds = Math.ceil(remainingMs / 1000);

  return {
    shouldResume: elapsed >= delayMs,
    remainingSeconds,
  };
}

export interface ProjectAutoReturnState {
  selectedProjectIndex: number | null;
  openedAtMs: number | null;
}

/**
 * Pure helper computing when a focused project detail view should return
 * automatically back to the normal Project Showroom after 5 seconds.
 */
export function computeProjectAutoReturnCountdown(
  state: ProjectAutoReturnState,
  nowMs: number,
  delayMs = PROJECT_AUTO_RETURN_MS,
): { shouldReturn: boolean; remainingSeconds: number } {
  if (state.selectedProjectIndex === null || state.openedAtMs === null) {
    return { shouldReturn: false, remainingSeconds: 0 };
  }

  const elapsed = Math.max(0, nowMs - state.openedAtMs);
  const remainingMs = Math.max(0, delayMs - elapsed);
  const remainingSeconds = Math.ceil(remainingMs / 1000);

  return {
    shouldReturn: elapsed >= delayMs,
    remainingSeconds,
  };
}


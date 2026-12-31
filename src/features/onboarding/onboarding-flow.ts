import { ONBOARDING_STEPS, type OnboardingStep } from "@/constants/onboarding";

function getAdjacentStep(step: OnboardingStep, direction: -1 | 1) {
  const index = ONBOARDING_STEPS.indexOf(step);
  const nextIndex = Math.max(
    0,
    Math.min(ONBOARDING_STEPS.length - 1, index + direction),
  );
  return ONBOARDING_STEPS[nextIndex];
}

export const getNextOnboardingStep = (step: OnboardingStep) =>
  getAdjacentStep(step, 1);

export const getPreviousOnboardingStep = (step: OnboardingStep) =>
  getAdjacentStep(step, -1);

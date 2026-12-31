import { File, Paths } from "expo-file-system";

const onboardingStateFile = new File(Paths.document, "onboarding-state.json");

type OnboardingState = {
  version: 1;
  completed: boolean;
};

function isOnboardingState(value: unknown): value is OnboardingState {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "version" in value &&
    value.version === 1 &&
    "completed" in value &&
    typeof value.completed === "boolean"
  );
}

export async function hasCompletedOnboarding() {
  if (!onboardingStateFile.exists) return false;

  const state: unknown = await onboardingStateFile.json();
  if (!isOnboardingState(state)) {
    throw new Error("The saved onboarding state has an unsupported format.");
  }

  return state.completed;
}

export async function markOnboardingComplete() {
  const state: OnboardingState = { version: 1, completed: true };
  await onboardingStateFile.write(JSON.stringify(state));
}

export const ONBOARDING_PROGRESS_STEPS = [
  "welcome",
  "playback",
  "lyrics",
  "sonicLab",
  "library",
] as const;

export const ONBOARDING_STEPS = [...ONBOARDING_PROGRESS_STEPS, "ready"] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const ONBOARDING_COVERS = [
  require("../../assets/images/onboarding/amber-horizon.jpg"),
  require("../../assets/images/onboarding/bronze-echo.jpg"),
  require("../../assets/images/onboarding/crimson-stage.jpg"),
  require("../../assets/images/onboarding/harbor-midnight.jpg"),
  require("../../assets/images/onboarding/obsidian-vinyl.jpg"),
  require("../../assets/images/onboarding/prism-studies.jpg"),
  require("../../assets/images/onboarding/rain-glasshouse.jpg"),
  require("../../assets/images/onboarding/solstice-mist.jpg"),
  require("../../assets/images/onboarding/travertine-chambers.jpg"),
  require("../../assets/images/onboarding/velvet-dusk.jpg"),
] as const;

export const ONBOARDING_ARTWORK_GAP = 12;
export const ONBOARDING_TOP_FADE = 36;
export const ONBOARDING_BOTTOM_FADE = 80;
export const ONBOARDING_EQ_BANDS = [38, 56, 44, 76, 61, 86, 52, 70, 48, 64] as const;

import { ImportedAudioFilesScreen } from "./components/imported-audio-files-screen";
import { OnboardingImportPanel } from "./components/onboarding-import-panel";
import type { LibraryAccessPanelProps } from "./types";

export default function LibraryAccessPanel({
  mode,
}: LibraryAccessPanelProps) {
  if (mode === "library") {
    return (
      <ImportedAudioFilesScreen
        title="Library"
        description="Choose the audio files you want to keep in your VYRA library."
      />
    );
  }

  return <OnboardingImportPanel />;
}

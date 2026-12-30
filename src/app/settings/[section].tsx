import { useLocalSearchParams } from "expo-router";
import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function SettingsSectionScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const title = section
    ? section.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Settings";

  return (
    <PlaceholderScreen
      eyebrow="SETTINGS"
      title={title}
      description={`The ${title.toLowerCase()} preferences screen will live here.`}
    />
  );
}

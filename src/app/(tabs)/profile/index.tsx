import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function ProfileScreen() {
  return (
    <PlaceholderScreen
      eyebrow="YOUR VYRA"
      title="Profile"
      description="Personal listening preferences, appearance, and app tools will live here."
      links={[
        {
          href: {
            pathname: "/settings/[section]",
            params: { section: "appearance" },
          },
          title: "Settings",
          description: "Appearance, playback, lyrics, and accessibility.",
        },
        {
          href: "/visuals",
          title: "Visuals",
          description: "Visualizer modes and ambient listening.",
        },
        {
          href: "/sonic-lab",
          title: "Sonic Lab",
          description: "Equalizer, effects, and audio output.",
        },
        {
          href: { pathname: "/onboarding", params: { replay: "true" } },
          title: "Onboarding",
          description: "The first-run introduction from the prototype.",
        },
      ]}
    />
  );
}

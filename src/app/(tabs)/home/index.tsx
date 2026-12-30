import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function HomeScreen() {
  return (
    <PlaceholderScreen
      eyebrow="YOUR LISTENING SPACE"
      title="Home"
      description="Featured listening, recent plays, and your favorite collections will live here."
      links={[
        {
          href: "/search",
          title: "Search your music",
          description: "Find a track, album, artist, or playlist.",
        },
        {
          href: {
            pathname: "/details/[type]/[id]",
            params: { type: "album", id: "amber-horizon" },
          },
          title: "Featured album",
          description: "Open a sample album detail screen.",
        },
      ]}
    />
  );
}

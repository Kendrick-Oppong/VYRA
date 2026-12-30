import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function NowPlayingScreen() {
  return (
    <PlaceholderScreen
      eyebrow="NOW PLAYING"
      title="The full player"
      description="Artwork, playback controls, lyrics, and track details will come together here."
      links={[
        {
          href: "/queue",
          title: "Queue",
          description: "Up next and listening history.",
        },
        {
          href: "/lyrics-studio",
          title: "Lyrics Studio",
          description: "Lyrics sources and timing tools.",
        },
      ]}
    />
  );
}

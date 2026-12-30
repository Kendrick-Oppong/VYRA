import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function LibraryScreen() {
  return (
    <PlaceholderScreen
      eyebrow="YOUR COLLECTION"
      title="Library"
      description="Your local music, organized by songs, albums, artists, and playlists, will live here."
      links={[
        {
          href: {
            pathname: "/details/[type]/[id]",
            params: { type: "playlist", id: "personal-collection" },
          },
          title: "Playlist detail",
          description: "A starting point for collection detail screens.",
        },
        {
          href: "/queue",
          title: "Listening queue",
          description: "Preview the queue sheet route.",
        },
      ]}
    />
  );
}

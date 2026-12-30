import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function ExploreScreen() {
  return (
    <PlaceholderScreen
      eyebrow="DISCOVERY"
      title="Explore"
      description="Curated albums, listening ideas, and recommendations will be built here."
      links={[
        {
          href: {
            pathname: "/details/[type]/[id]",
            params: { type: "artist", id: "featured-artist" },
          },
          title: "Artist detail",
          description: "A starting point for artist pages.",
        },
      ]}
    />
  );
}

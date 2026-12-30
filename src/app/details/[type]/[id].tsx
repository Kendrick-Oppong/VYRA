import { useLocalSearchParams } from "expo-router";
import { PlaceholderScreen } from "@/components/ui/placeholder-screen";

export default function DetailScreen() {
  const { type, id } = useLocalSearchParams<{ type: string; id: string }>();
  const title = type
    ? type.replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Content";

  return (
    <PlaceholderScreen
      eyebrow="YOUR LIBRARY"
      title={`${title} detail`}
      description={`The ${title.toLowerCase()} detail screen for "${id}" will live here.`}
    />
  );
}

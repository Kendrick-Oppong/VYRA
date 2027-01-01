import { useCallback, useMemo, useState } from "react";
import type { ListRenderItem } from "react-native";
import { ARTWORK_PRELOADED_TRACK_LIMIT } from "../constants/artwork";
import { AudioFileRow } from "../components/audio-file-row";
import type { LibraryTrack } from "../types";

type TrackIdentity = Pick<LibraryTrack, "id" | "title">;

function hasTrackIdentity(item: unknown): item is TrackIdentity {
  return (
    typeof item === "object" &&
    item !== null &&
    "id" in item &&
    typeof item.id === "string" &&
    "title" in item &&
    typeof item.title === "string"
  );
}

const viewabilityConfig = {
  itemVisiblePercentThreshold: 35,
  minimumViewTime: 100,
};

export function useLibraryList(tracks: readonly LibraryTrack[]) {
  const [selectedTrack, setSelectedTrack] = useState<LibraryTrack | null>(null);
  const [artworkIds, setArtworkIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const onViewableItemsChanged = useCallback(
    ({
      viewableItems,
    }: {
      viewableItems: { item: unknown; isViewable: boolean }[];
    }) => {
      setArtworkIds((previous) => {
        const next = new Set(previous);
        let changed = false;
        for (const token of viewableItems) {
          if (!hasTrackIdentity(token.item)) continue;
          if (token.isViewable && !next.has(token.item.id)) {
            next.add(token.item.id);
            changed = true;
          }
        }
        while (next.size > ARTWORK_PRELOADED_TRACK_LIMIT) {
          next.delete(next.values().next().value!);
          changed = true;
        }
        return changed ? next : previous;
      });
    },
    [],
  );
  const openTrackMenu = useCallback(
    (track: LibraryTrack) => setSelectedTrack(track),
    [],
  );
  const closeTrackMenu = useCallback(() => setSelectedTrack(null), []);
  const selectedId = selectedTrack?.id;
  const renderTrack = useCallback<ListRenderItem<LibraryTrack>>(
    ({ item }) => (
      <AudioFileRow
        track={item}
        queue={tracks}
        menuSelected={item.id === selectedId}
        loadArtwork={artworkIds.has(item.id)}
        onOpenMenu={openTrackMenu}
      />
    ),
    [openTrackMenu, selectedId, artworkIds, tracks],
  );
  const extraData = useMemo(
    () => ({ selectedId, artworkIds }),
    [selectedId, artworkIds],
  );
  return {
    selectedTrack,
    closeTrackMenu,
    renderTrack,
    extraData,
    onViewableItemsChanged,
    viewabilityConfig,
  };
}

export type PersistedFavorites = {
  favoriteIds: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function migrateFavorites(value: unknown): PersistedFavorites {
  if (!isRecord(value)) {
    throw new Error("Persisted favorites data is not an object.");
  }
  const ids = value.favoriteIds ?? value.ids;
  if (!isStringArray(ids)) {
    throw new Error("Persisted favorites data contains invalid track IDs.");
  }
  return { favoriteIds: ids };
}

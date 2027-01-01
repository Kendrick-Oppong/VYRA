import { audioFileFormat } from "./track-labels";

const AUDIO_EXTENSION = /\.(mp3|m4a|aac|flac|wav|ogg|opus|wma|aiff|alac)$/i;

export function formatDeviceTrackMetadata(filename: string | null, durationMs: number | null) {
  const name = (filename ?? "").replace(AUDIO_EXTENSION, "").trim();
  const separator = name.indexOf(" - ");
  const artist = separator > 0 ? name.slice(0, separator).trim() : "";
  const title = separator > 0 ? name.slice(separator + 3).trim() || name : name;
  const seconds = durationMs !== null && Number.isFinite(durationMs) && durationMs > 0
    ? Math.floor(durationMs / 1000)
    : null;
  const duration = seconds === null
    ? "On this device"
    : Math.floor(seconds / 60) + ":" + (seconds % 60).toString().padStart(2, "0");

  return {
    title: title || "Untitled audio",
    subtitle: artist ? artist + " · " + duration : duration,
    format: filename ? audioFileFormat(filename) : undefined,
  };
}

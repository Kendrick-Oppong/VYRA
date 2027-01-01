export function audioFileFormat(filename: string): string | undefined {
  const extension = filename.match(/\.([a-z0-9]{1,24})$/i)?.[1];
  return extension?.toUpperCase();
}

export function splitTrackSubtitle(subtitle: string) {
  const match = subtitle.match(/^(?:(.*?) · )?(\d+:\d{2})$/);
  return match
    ? { description: match[1] ?? "On this device", duration: match[2] }
    : { description: subtitle, duration: undefined };
}

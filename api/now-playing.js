// Album artwork
let albumArt = null;

// 1. ListenBrainz artwork
if (mapping.caa_release_mbid && mapping.caa_id) {
  albumArt =
    `https://coverartarchive.org/release/${mapping.caa_release_mbid}/${mapping.caa_id}-250.jpg`;
}

// 2. Deezer artwork fallback
if (!albumArt) {
  try {
    const query = encodeURIComponent(
      `${track.track_name} ${track.artist_name}`
    );

    const response = await fetch(
      `https://api.deezer.com/search?q=${query}&limit=10`,
      { signal: AbortSignal.timeout(3000) }
    );

    if (response.ok) {
      const result = await response.json();

      const normalize = (s) =>
        (s || "").toLowerCase().trim();

      const match = result.data?.find(
        (song) =>
          normalize(song.artist?.name) ===
            normalize(track.artist_name) &&
          [song.title, song.title_short].some(
            (title) =>
              normalize(title) === normalize(track.track_name)
          )
      );

      albumArt =
        match?.album?.cover_medium ||
        match?.album?.cover_big ||
        null;
    }
  } catch (error) {
    console.error("Artwork lookup failed:", error.message);
  }
}

// 3. MusicBrainz fallback
if (!albumArt) {
  const releaseId =
    mapping.caa_release_mbid ||
    info.release_mbid ||
    mapping.release_mbid;

  if (releaseId) {
    albumArt =
      `https://coverartarchive.org/release/${encodeURIComponent(releaseId)}/front-250`;
  }
}

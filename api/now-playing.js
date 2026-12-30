/**
 * Vercel Serverless Function — /api/now-playing
 * Powered by ListenBrainz
 */

const BASE_URL = "https://api.listenbrainz.org/1/user";

const headers = {
  "User-Agent":
    "PranavPortfolio/1.0 (https://github.com/Pranav-Sharma-Official)",
  Accept: "application/json",
};

export default async function handler(req, res) {
  const username = process.env.LISTENBRAINZ_USERNAME?.trim();

  res.setHeader("Cache-Control", "no-store");

  if (!username) {
    return res.status(200).json({
      isPlaying: false,
      configured: false,
    });
  }

  const user = encodeURIComponent(username);
  const signal = AbortSignal.timeout(8000);

  async function getTrack(endpoint) {
    const response = await fetch(
      `${BASE_URL}/${user}/${endpoint}`,
      { headers, signal }
    );

    if (!response.ok) {
      throw new Error(`ListenBrainz HTTP ${response.status}`);
    }

    const data = await response.json();

    return data.payload?.listens?.[0]?.track_metadata ?? null;
  }

  try {
    // Check currently playing song
    const current = await getTrack("playing-now");

    // Fall back to most recently played song
    const track = current ?? await getTrack("listens?count=1");

    res.setHeader(
      "Cache-Control",
      "public, max-age=0, s-maxage=15"
    );

    if (!track) {
      return res.status(200).json({
        isPlaying: false,
        configured: true,
      });
    }

    const info = track.additional_info ?? {};
    const mapping = track.mbid_mapping ?? {};

    // Album artwork
    const releaseId =
      mapping.caa_release_mbid ||
      info.release_mbid ||
      mapping.release_mbid;

    const albumArt = releaseId
      ? `https://coverartarchive.org/release/${encodeURIComponent(releaseId)}/front-250`
      : null;

    // Song URL
    const recordingId =
      mapping.recording_mbid || info.recording_mbid;

    const songUrl =
      typeof info.origin_url === "string" &&
      info.origin_url.startsWith("https://")
        ? info.origin_url
        : recordingId
          ? `https://musicbrainz.org/recording/${encodeURIComponent(recordingId)}`
          : `https://listenbrainz.org/user/${user}/`;

    return res.status(200).json({
      isPlaying: Boolean(current),
      configured: true,
      title: track.track_name ?? "Unknown Track",
      artist: track.artist_name ?? "Unknown Artist",
      album: track.release_name ?? "",
      albumArt,
      songUrl,
    });

  } catch (error) {
    console.error("ListenBrainz error:", error.message);

    return res.status(502).json({
      isPlaying: false,
      configured: true,
      error: true,
    });
  }
}

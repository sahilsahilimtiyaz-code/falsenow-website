/**
 * ============================================================================
 * FalseNow (@FalseNow) — Automatic YouTube Feed Sync Endpoint
 * Fetches the official public YouTube Atom RSS feed for UC4OtZ6asp80gtq1BNH82-uQ
 * Zero API key needed. Edge-cached for 5 minutes with stale-while-revalidate.
 * ============================================================================
 */

const DEFAULT_CHANNEL_ID = 'UC4OtZ6asp80gtq1BNH82-uQ';

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function extractTag(block, tagName) {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = block.match(re);
  return match ? decodeXmlEntities(match[1].trim()) : '';
}

function parseChaptersFromDescription(description) {
  const lines = String(description || '').split(/\r?\n/);
  const chapters = [];
  for (const raw of lines) {
    const line = raw.trim();
    const m = line.match(/^(?:[-*•]\s*)?(\d{1,2}:\d{2}(?::\d{2})?)\s+[-–—:]?\s*(.+)$/);
    if (!m) continue;
    const time = m[1];
    const label = m[2].trim();
    if (!label) continue;
    const parts = time.split(':').map((n) => parseInt(n, 10) || 0);
    const seconds =
      parts.length === 3
        ? parts[0] * 3600 + parts[1] * 60 + parts[2]
        : parts[0] * 60 + parts[1];
    chapters.push({ time, seconds, label });
  }
  return chapters;
}

function parseFeedEntries(xml) {
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
  const videos = [];
  let m;

  while ((m = entryRegex.exec(xml)) !== null) {
    const entry = m[1];
    const id = extractTag(entry, 'yt:videoId');
    if (!id) continue;

    const title = extractTag(entry, 'media:title') || extractTag(entry, 'title');
    const published = extractTag(entry, 'published');
    const updated = extractTag(entry, 'updated');
    const description = extractTag(entry, 'media:description');
    const viewsMatch = entry.match(/<media:statistics[^>]*views="(\d+)"/i);
    const views = viewsMatch ? Number(viewsMatch[1]) : 0;

    videos.push({
      id,
      title,
      published,
      updated,
      views,
      description,
      chapters: parseChaptersFromDescription(description),
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnailHigh: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      thumbnailFallback: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
    });
  }
  return videos;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const rawId = req.query && req.query.channelId ? String(req.query.channelId) : DEFAULT_CHANNEL_ID;
  const channelId = /^UC[A-Za-z0-9_-]{22}$/.test(rawId) ? rawId : DEFAULT_CHANNEL_ID;
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;

  try {
    const upstream = await fetch(feedUrl, {
      headers: {
        'User-Agent': 'FalseNow-Studio-Sync/1.0 (+https://falsenow.com)'
      }
    });

    if (!upstream.ok) {
      return res.status(502).json({
        ok: false,
        error: `YouTube feed returned HTTP ${upstream.status}`
      });
    }

    const xml = await upstream.text();
    const videos = parseFeedEntries(xml);

    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({
      ok: true,
      channelId,
      syncedAt: new Date().toISOString(),
      count: videos.length,
      videos
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err && err.message ? err.message : 'Failed to fetch YouTube feed'
    });
  }
};

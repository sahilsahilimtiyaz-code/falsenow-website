/**
 * ============================================================================
 * FalseNow (@FalseNow) — Real-Time YouTube Channel & Feed Sync Endpoint
 * Fetches:
 *   1. Official YouTube Atom RSS feed (videos, exact views, timestamps, descriptions)
 *   2. Public YouTube /about metadata (real-time subscribers, channel total views, video count)
 *   3. Public YouTube /videos metadata (video durations for new & existing uploads)
 * Zero API key required. Supports ?refresh=1 to bypass CDN cache.
 * ============================================================================
 */

const DEFAULT_CHANNEL_ID = 'UC4OtZ6asp80gtq1BNH82-uQ';

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9'
};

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

function durationToIso(durationText) {
  const parts = String(durationText || '')
    .trim()
    .split(':')
    .map((n) => parseInt(n, 10));
  if (!parts.length || parts.some(Number.isNaN)) return '';
  if (parts.length === 3) {
    return `PT${parts[0]}H${parts[1]}M${parts[2]}S`;
  }
  if (parts.length === 2) {
    return `PT${parts[0]}M${parts[1]}S`;
  }
  return '';
}

function formatCompactPlus(num) {
  const n = Number(num || 0);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n >= 1000000) {
    return `${(Math.floor(n / 100000) / 10).toFixed(1).replace(/\.0$/, '')}M+`;
  }
  if (n >= 10000) {
    return `${Math.floor(n / 1000)}K+`;
  }
  if (n >= 1000) {
    return `${(Math.floor(n / 10) / 100).toFixed(2).replace(/\.?0+$/, '')}K+`;
  }
  return `${n.toLocaleString('en-US')}`;
}

function parseSubscriberLabel(rawText) {
  const clean = String(rawText || '')
    .replace(/subscribers?/i, '')
    .trim();
  if (!clean) return '';
  return clean.endsWith('+') ? clean : `${clean}+`;
}

function parseIntegerCount(rawText) {
  const digits = String(rawText || '').replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

function extractAboutStats(html) {
  if (!html) return {};
  const matchField = (key) => {
    const direct = html.match(new RegExp(`"${key}":"([^"]+)"`));
    if (direct) return direct[1];
    const simple = html.match(new RegExp(`"${key}":\\s*\\{"simpleText":"([^"]+)"\\}`));
    return simple ? simple[1] : '';
  };
  const subRaw = matchField('subscriberCountText');
  const viewsRaw = matchField('viewCountText');
  const videosRaw = matchField('videoCountText');

  return {
    subscribersRaw: subRaw,
    subscribersLabel: parseSubscriberLabel(subRaw),
    aboutViews: parseIntegerCount(viewsRaw),
    videoCount: parseIntegerCount(videosRaw)
  };
}

function extractDurationsMap(html) {
  const map = {};
  if (!html) return map;
  const mData = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!mData) return map;

  try {
    const data = JSON.parse(mData[1]);
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      const vm = node.lockupViewModel;
      if (vm && vm.contentId) {
        const overlays =
          (vm.contentImage &&
            vm.contentImage.thumbnailViewModel &&
            vm.contentImage.thumbnailViewModel.overlays) ||
          [];
        for (const ov of overlays) {
          const badges =
            (ov &&
              ov.thumbnailBottomOverlayViewModel &&
              ov.thumbnailBottomOverlayViewModel.badges) ||
            [];
          for (const b of badges) {
            const txt = b && b.thumbnailBadgeViewModel && b.thumbnailBadgeViewModel.text;
            if (txt && /^\d+:\d{2}/.test(txt)) {
              map[vm.contentId] = txt.trim();
            }
          }
        }
      }
      if (
        node.videoRenderer &&
        node.videoRenderer.videoId &&
        node.videoRenderer.lengthText &&
        node.videoRenderer.lengthText.simpleText
      ) {
        map[node.videoRenderer.videoId] = node.videoRenderer.lengthText.simpleText.trim();
      }
      if (Array.isArray(node)) {
        for (const item of node) walk(item);
      } else {
        for (const val of Object.values(node)) walk(val);
      }
    };
    walk(data);
  } catch {
    // Fallback cleanly if YouTube changes inline JSON shape
  }
  return map;
}

function parseFeedEntries(xml, durationsMap = {}) {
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
    const duration = durationsMap[id] || '';
    const durationISO = durationToIso(duration);

    videos.push({
      id,
      title,
      published,
      updated,
      views,
      duration,
      durationISO,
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
  const forceRefresh = req.query && String(req.query.refresh || '') === '1';

  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const aboutUrl = `https://www.youtube.com/channel/${encodeURIComponent(channelId)}/about`;
  const videosUrl = `https://www.youtube.com/channel/${encodeURIComponent(channelId)}/videos`;

  try {
    const [feedRes, aboutRes, videosRes] = await Promise.allSettled([
      fetch(feedUrl, { headers: { 'User-Agent': 'FalseNow-Studio-Sync/2.0 (+https://falsenow.com)' } }),
      fetch(aboutUrl, { headers: BROWSER_HEADERS }),
      fetch(videosUrl, { headers: BROWSER_HEADERS })
    ]);

    if (feedRes.status !== 'fulfilled' || !feedRes.value.ok) {
      const status = feedRes.status === 'fulfilled' ? feedRes.value.status : 502;
      return res.status(502).json({
        ok: false,
        error: `YouTube feed returned HTTP ${status}`
      });
    }

    const xml = await feedRes.value.text();
    const aboutHtml =
      aboutRes.status === 'fulfilled' && aboutRes.value.ok ? await aboutRes.value.text() : '';
    const videosHtml =
      videosRes.status === 'fulfilled' && videosRes.value.ok ? await videosRes.value.text() : '';

    const aboutStats = extractAboutStats(aboutHtml);
    const durationsMap = extractDurationsMap(videosHtml);
    const videos = parseFeedEntries(xml, durationsMap);

    const rssSumViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);
    const totalViews = Math.max(aboutStats.aboutViews || 0, rssSumViews);
    const breakout = videos.reduce(
      (best, v) => ((v.views || 0) > (best.views || 0) ? v : best),
      videos[0] || { id: '', title: '', views: 0 }
    );

    const videoCount = Math.max(aboutStats.videoCount || 0, videos.length);
    const channelStats = {
      subscribersRaw: aboutStats.subscribersRaw || '',
      subscribersLabel: aboutStats.subscribersLabel || '',
      totalViews,
      totalViewsLabel: formatCompactPlus(totalViews),
      breakoutViews: breakout.views || 0,
      breakoutViewsLabel: formatCompactPlus(breakout.views || 0),
      breakoutVideoId: breakout.id || '',
      breakoutTitle: breakout.title || '',
      videoCount
    };

    res.setHeader(
      'Cache-Control',
      forceRefresh ? 'no-store' : 'public, s-maxage=60, stale-while-revalidate=120'
    );
    return res.status(200).json({
      ok: true,
      channelId,
      syncedAt: new Date().toISOString(),
      channelStats,
      count: videos.length,
      videos
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err && err.message ? err.message : 'Failed to fetch YouTube data'
    });
  }
};

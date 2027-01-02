/**
 * Dynamic SEO & Structured Data Engine (JSON-LD)
 * Updates <title>, <meta description>, OpenGraph, Twitter, and Schema.org JSON-LD per view.
 */

window.FALSENOW_SEO = (function () {
  function setMeta(selector, attr, value) {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  }

  function injectSchema(schemaObj) {
    let script = document.getElementById('falsenow-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'falsenow-jsonld';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schemaObj);
  }

  function update({ title, description, image, episode }) {
    const data = window.FALSENOW_DATA;
    const domain = data.config.domain;
    const finalTitle = title || `${data.config.brandName} (${data.config.handle}) — Sci-Fi & Theoretical Physics Studio`;
    const finalDesc =
      description ||
      'Official studio hub of @FalseNow. Cinematic sci-fi dialogues exploring theoretical physics, higher dimensions, deep time, and consciousness.';
    const finalImage = image || `${domain}/assets/falsenow-banner.png`;

    document.title = finalTitle;
    setMeta('meta[name="description"]', 'content', finalDesc);
    setMeta('meta[property="og:title"]', 'content', finalTitle);
    setMeta('meta[property="og:description"]', 'content', finalDesc);
    setMeta('meta[property="og:image"]', 'content', finalImage);
    setMeta('meta[name="twitter:title"]', 'content', finalTitle);
    setMeta('meta[name="twitter:description"]', 'content', finalDesc);
    setMeta('meta[name="twitter:image"]', 'content', finalImage);

    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: data.config.brandName,
      alternateName: data.config.handle,
      url: domain,
      sameAs: [data.config.youtubeChannelUrl],
      description: finalDesc
    };

    if (episode) {
      const thumb = `https://i.ytimg.com/vi/${episode.id}/maxresdefault.jpg`;
      const videoSchema = {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: episode.title,
        description: episode.excerpt,
        thumbnailUrl: [thumb],
        uploadDate: episode.date,
        duration: episode.durationISO || 'PT6M',
        embedUrl: `https://www.youtube.com/embed/${episode.id}`,
        publisher: {
          '@type': 'Organization',
          name: data.config.brandName,
          url: data.config.youtubeChannelUrl
        }
      };

      const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: `${episode.title} — Research Dossier`,
        description: episode.article.lead,
        datePublished: episode.date,
        author: {
          '@type': 'Organization',
          name: data.config.handle
        },
        publisher: {
          '@type': 'Organization',
          name: data.config.brandName
        }
      };

      injectSchema([orgSchema, videoSchema, articleSchema]);
    } else {
      injectSchema(orgSchema);
    }
  }

  return { update };
})();

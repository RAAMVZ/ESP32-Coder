/* Current release number for RU/EN documentation.
 * Resolved from the latest GitHub release (GitHub API, then Shields.io fallback);
 * the static badge / publication-time fallback stays visible until it resolves.
 */
(() => {
  'use strict';
  const nodes = [...document.querySelectorAll('[data-doc-version]')];
  if (!nodes.length) return;
  const settings = window.ESP32_SITE_CONFIG || {};
  const validVersion = /^v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/;
  const normalized = v => {
    const s = String(v || '').trim();
    return validVersion.test(s) ? (s.startsWith('v') ? s : 'v' + s) : null;
  };
  const render = version => nodes.forEach(el => { el.textContent = version; });
  const staticFallback = nodes.map(el => normalized(el.textContent)).find(Boolean);
  const fallback = normalized(settings.publishedVersion) || normalized(settings.documentationVersion) || staticFallback || 'v1.1.24';
  // Only fill empty placeholders immediately; real pages keep their static text
  // until the live GitHub release check completes (so a stale config cannot flash).
  if (nodes.some(el => !normalized(el.textContent))) render(staticFallback || fallback);

  const repo = String(settings.repository || 'RAAMVZ/ESP32-Coder');
  if (!/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9_.-]{1,100}$/.test(repo)) return;
  const get = async (url, pick) => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), 8000) : null;
    try {
      const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json, application/json' }, cache: 'no-store', ...(controller ? { signal: controller.signal } : {}) });
      if (!response.ok) return null;
      return normalized(pick(await response.json()));
    } catch (_) { return null; } finally { if (timeout !== null) clearTimeout(timeout); }
  };
  (async () => {
    let live = await get(`https://api.github.com/repos/${repo}/releases/latest`, d => d && d.tag_name);
    if (!live) live = await get(`https://img.shields.io/github/v/release/${repo}.json?cacheBust=${Date.now()}`, d => d && (d.value || d.message));
    if (live) render(live);
    else if (!staticFallback) render(fallback);
  })();
})();

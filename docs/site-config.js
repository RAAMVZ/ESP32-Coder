// Publishing script updates this repository field to the GitHub account actually in use.
// Do not put credentials, tokens, or signing keys here: all website files are public.
window.ESP32_SITE_CONFIG = Object.freeze({
  repository: 'RAAMVZ/ESP32-Coder',
  // Updated by the website publisher after a stable GitHub Release is published.
  // Offline fallback prevents a temporary GitHub API error from hiding the version.
  publishedVersion: 'v2027.1'
});

/* Resolve the displayed release version from the latest GitHub release.
 * GitHub API is the primary source; Shields.io is a CORS-friendly fallback when
 * the anonymous API limit is exhausted. The bundled version is only a last resort. */
(() => {
  const cfg = window.ESP32_SITE_CONFIG || {};
  const repo = String(cfg.repository || 'RAAMVZ/ESP32-Coder').trim();
  const valid = v => {
    const s = String(v || '').trim();
    return /^v?\d+\.\d+(?:\.\d+)?(?:[-+][\w.-]+)?$/.test(s) ? (s.startsWith('v') ? s : 'v' + s) : '';
  };
  const fallback = valid(cfg.publishedVersion) || 'v2027.1';
  let memo = '';
  const get = async (url, pick) => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 6000) : null;
    try {
      const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json, application/json' }, cache: 'no-store', ...(controller ? { signal: controller.signal } : {}) });
      if (!response.ok) return '';
      return valid(pick(await response.json()));
    } catch (_) { return ''; } finally { if (timer !== null) clearTimeout(timer); }
  };
  const latest = async () => {
    if (memo) return memo;
    let tag = await get('https://api.github.com/repos/' + repo + '/releases/latest', d => d && d.tag_name);
    if (!tag) tag = await get('https://img.shields.io/github/v/release/' + repo + '.json?cacheBust=' + Date.now(), d => d && (d.value || d.message));
    if (tag) memo = tag;
    return tag || fallback;
  };
  window.CoderLatestRelease = { repo, latest, valid, fallback };
})();

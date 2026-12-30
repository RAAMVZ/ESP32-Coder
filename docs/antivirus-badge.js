(() => {
  'use strict';

  const providers = Object.freeze({
    virustotal: 'VirusTotal',
    hybrid_analysis: 'Hybrid Analysis',
    microsoft_defender: 'Microsoft Defender'
  });
  const sha256 = /^[0-9a-f]{64}$/;
  const releaseBase = 'https://github.com/RAAMVZ/ESP32-Coder/releases/tag/';

  function validEvidence(scan, provider, filename, hash) {
    if (!scan || scan.filename !== filename || scan.sha256 !== hash || scan.status !== 'passed' ||
        !Number.isFinite(Date.parse(scan.scan_utc)) || Date.parse(scan.scan_utc) > Date.now() + 300000) return false;
    if (provider === 'virustotal') {
      return scan.malicious === 0 && scan.suspicious === 0 &&
        Number.isInteger(scan.completed_engines) && scan.completed_engines >= 20 &&
        Number.isInteger(scan.total_engines) && scan.total_engines >= scan.completed_engines &&
        scan.url === 'https://www.virustotal.com/gui/file/' + hash + '/detection';
    }
    if (provider === 'hybrid_analysis') {
      return scan.state === 'SUCCESS' && scan.verdict === 'no specific threat' &&
        /^[a-f0-9]{24}$/.test(scan.job_id || '') && Number.isInteger(scan.environment_id) && scan.environment_id > 0 &&
        scan.url === 'https://hybrid-analysis.com/sample/' + hash + '/' + scan.job_id;
    }
    return scan.exit_code === 0 && /^[0-9.]+$/.test(scan.engine_version || '') &&
      /^[0-9.]+$/.test(scan.signature_version || '') && !scan.url;
  }

  function auditConfig() {
    return window.ESP32_SITE_CONFIG || window.AVR_SITE_CONFIG || null;
  }
  function repositoryName(config) {
    return config && typeof config.repository === 'string' &&
      /^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(config.repository) ? config.repository : '';
  }
  async function resolvePublishedVersion() {
    const config = auditConfig();
    const configured = config && typeof config.publishedVersion === 'string' ? config.publishedVersion.trim() : '';
    if (/^v\d+\.\d+(?:\.\d+)?$/.test(configured)) return configured;
    const repository = repositoryName(config);
    if (!repository) return '';
    try {
      const response = await fetch('https://api.github.com/repos/' + repository + '/releases/latest', {
        headers: {'Accept': 'application/vnd.github+json'}, cache: 'no-store'
      });
      if (!response.ok) return '';
      const release = await response.json();
      const tag = String(release && release.tag_name || '').trim();
      return /^v\d+\.\d+(?:\.\d+)?$/.test(tag) ? tag : '';
    } catch (_) { return ''; }
  }

  async function loadReport() {
    const current = await resolvePublishedVersion();
    if (!/^v\d+\.\d+(?:\.\d+)?$/.test(current || '')) return null;
    const config = auditConfig();
    const repository = repositoryName(config);
    const localProtocol = typeof location !== 'undefined' && location.protocol ? location.protocol : 'https:';
    const securityBase = localProtocol === 'file:' && repository
      ? 'https://' + repository.split('/')[0].toLowerCase() + '.github.io/' + repository.split('/')[1] + '/security/'
      : './security/';
    const fetchJson = async name => {
      const response = await fetch(securityBase + name + '.json?cacheBust=' + Date.now(), {cache: 'no-store'});
      return response.ok ? response.json() : null;
    };
    const report = await fetchJson('latest');
    if (!report || ![3, 4].includes(report.schema_version) || report.status !== 'passed' ||
        report.application !== 'ESP32 Coder' || report.release_tag !== current ||
        report.version !== current.slice(1) || report.filename !== 'esp32coder.exe' ||
        report.zip_filename !== 'ESP32-Coder-' + report.version + '.zip' ||
        !sha256.test(report.sha256 || '') || !sha256.test(report.zip_sha256 || '') ||
        report.github_release !== releaseBase + current || report.updater_ed25519_verified !== true ||
        typeof report.windows_authenticode?.verified !== 'boolean') return null;

    for (const provider of (report.schema_version === 4 ? ["microsoft_defender"] : Object.keys(providers))) {
      if (!validEvidence(report.scans?.[provider]?.exe, provider, report.filename, report.sha256) ||
          !validEvidence(report.scans?.[provider]?.zip, provider, report.zip_filename, report.zip_sha256)) return null;
    }
    const auditReports = await Promise.all([fetchJson('ai-latest'), fetchJson('deepseek-latest')]);
    const auditModels = {'OpenAI Codex CLI': 'Codex CLI default (ChatGPT account)', 'DeepSeek API': 'deepseek-chat'};
    for (const ai of auditReports) {
      if (!ai || ai.schema_version !== 2 || ai.status !== 'completed') continue;
      if (auditModels[ai.provider] !== ai.model) return null;
      // Historical reports for another release stay on the site for auditability
      // and must not hide the antivirus badge of the currently published release.
      if (ai.release_tag === current && (ai.exe_sha256 !== report.sha256 || ai.zip_sha256 !== report.zip_sha256)) return null;
    }
    return report;
  }

  window.ESP32_ANTIVIRUS_PROVIDERS = providers;
  let reportPromise;
  window.loadAntivirusReport = () => reportPromise ??= loadReport().catch(() => null);

  // The hero audit button identifies which provider(s) actually audited the
  // published release. The release tag in site-config.js selects the matching
  // report(s); historical reports for another release never change the label.
  const auditProviders = Object.freeze({
    codex: Object.freeze({ provider: 'OpenAI Codex CLI', model: 'Codex CLI default (ChatGPT account)', signature: 'ai-latest.json.sig' }),
    deepseek: Object.freeze({ provider: 'DeepSeek API', model: 'deepseek-chat', signature: 'deepseek-latest.json.sig' })
  });

  function validAuditReport(report, def, current, latest) {
    if (!report || typeof report !== 'object') return false;
    if (report.schema_version !== 2 || report.public_report !== true || report.status !== 'completed' ||
        report.audit_purpose !== 'first-party-malicious-behavior' ||
        report.provider !== def.provider || report.model !== def.model ||
        report.signature_file !== def.signature ||
        report.release_tag !== current || report.version !== current.slice(1) ||
        !sha256.test(report.exe_sha256 || '') || !sha256.test(report.zip_sha256 || '')) return false;
    if (latest && latest.release_tag === current) {
      if (sha256.test(latest.sha256 || '') && report.exe_sha256 !== latest.sha256) return false;
      if (sha256.test(latest.zip_sha256 || '') && report.zip_sha256 !== latest.zip_sha256) return false;
      if (latest.audit_session_utc && report.audit_session_utc && report.audit_session_utc !== latest.audit_session_utc) return false;
    }
    return true;
  }

  async function updateHeroAuditLink() {
    const link = document.getElementById && document.getElementById('hero-audit-link');
    if (!link || typeof link.getAttribute !== 'function' || typeof link.setAttribute !== 'function') return;
    const href = link.getAttribute('href') || '';
    const locale = href.includes('audit-ru') || (document.documentElement && document.documentElement.lang === 'ru') ? 'ru' : 'en';
    const baseHref = './audit-' + locale + '.html';
    const noneLabel = locale === 'ru' ? 'Аудит безопасности кода · после релиза' : 'Code security audit · after release';
    const noneAria = locale === 'ru' ? 'Аудит безопасности кода' : 'Code security audit';
    const apply = (provider, label, nextHref, aria) => {
      link.setAttribute('data-audit-provider', provider);
      link.textContent = label;
      link.setAttribute('href', nextHref);
      const panel = typeof link.closest === 'function' ? link.closest('.hero-security-panel') : null;
      if (panel) panel.setAttribute('aria-label', aria);
    };
    const config = window.ESP32_SITE_CONFIG || window.AVR_SITE_CONFIG || null;
    const current = config && typeof config.publishedVersion === 'string' ? config.publishedVersion : '';
    if (!/^v\d+\.\d+(?:\.\d+)?$/.test(current)) {
      apply('none', noneLabel, baseHref, noneAria);
      return;
    }
    const repository = config && typeof config.repository === 'string' && /^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(config.repository) ? config.repository : '';
    const localProtocol = typeof location !== 'undefined' && location.protocol ? location.protocol : 'https:';
    // Local file:// previews cannot fetch sibling JSON files; use the public
    // Pages origin for the same repository so the preview matches the live site.
    const securityBase = localProtocol === 'file:' && repository
      ? 'https://' + repository.split('/')[0].toLowerCase() + '.github.io/' + repository.split('/')[1] + '/security/'
      : './security/';
    const fetchJson = async name => {
      try {
        const response = await fetch(securityBase + name + '?cacheBust=' + Date.now(), {cache: 'no-store'});
        return response.ok ? await response.json() : null;
      } catch (_) { return null; }
    };
    const fetchLatestReleaseTag = async repository => {
      try {
        const response = await fetch('https://api.github.com/repos/' + repository + '/releases/latest', {
          headers: {'Accept': 'application/vnd.github+json'}, cache: 'no-store'
        });
        if (!response.ok) return '';
        const release = await response.json();
        const tag = String(release && release.tag_name || '').trim();
        return /^v\d+\.\d+(?:\.\d+)?$/.test(tag) ? tag : '';
      } catch (_) { return ''; }
    };
    const [latest, codex, deepseek] = await Promise.all([
      fetchJson('latest.json'), fetchJson('ai-latest.json'), fetchJson('deepseek-latest.json')
    ]);
    const auditMatches = (release, manifest) => {
      const found = [];
      if (validAuditReport(codex, auditProviders.codex, release, manifest)) found.push('codex');
      if (validAuditReport(deepseek, auditProviders.deepseek, release, manifest)) found.push('deepseek');
      return found;
    };
    let providersFound = auditMatches(current, latest);
    // A local preview can have an older site-config.js than the reports it ships.
    // Resolve the actual latest GitHub release before falling back to "after release".
    if (!providersFound.length && repository) {
      const latestRelease = await fetchLatestReleaseTag(repository);
      if (latestRelease && latestRelease !== current) {
        providersFound = auditMatches(latestRelease, latest && latest.release_tag === latestRelease ? latest : null);
      }
    }
    const key = providersFound.length === 2 ? 'both' : (providersFound[0] || 'none');
    if (key === 'none') {
      apply('none', noneLabel, baseHref, noneAria);
      return;
    }
    if (key === 'both') {
      apply('both',
        locale === 'ru' ? 'Аудит безопасности кода · Codex CLI / DeepSeek API' : 'Codex CLI / DeepSeek API code security audit',
        baseHref,
        locale === 'ru' ? 'Аудит безопасности кода: OpenAI Codex CLI и DeepSeek API' : 'OpenAI Codex CLI and DeepSeek API code security audit');
      return;
    }
    if (key === 'codex') {
      apply('codex',
        locale === 'ru' ? 'Аудит безопасности кода · Codex CLI' : 'Codex CLI code security audit',
        baseHref + '?provider=codex',
        locale === 'ru' ? 'Аудит безопасности кода: OpenAI Codex CLI' : 'OpenAI Codex CLI code security audit');
    } else {
      apply('deepseek',
        locale === 'ru' ? 'Аудит безопасности кода · DeepSeek API' : 'DeepSeek API code security audit',
        baseHref + '?provider=deepseek',
        locale === 'ru' ? 'Аудит безопасности кода: DeepSeek API' : 'DeepSeek API code security audit');
    }
  }

  const badge = document.querySelector('[data-antivirus-badge]');
  if (badge) {
    window.loadAntivirusReport().then(report => {
      if (!report) return;
      badge.classList.add('is-verified');
      const label = badge.querySelector('.trust-badge-text');
      if (label) label.textContent = badge.getAttribute('data-antivirus-badge') === 'ru'
        ? 'Антивирусный отчёт доступен'
        : 'Antivirus report available';
    });
  }
  updateHeroAuditLink().catch(() => {});
})();


/* Documentation-page download buttons: resolve the latest GitHub release and
   point every a[data-download-zip] straight at its ZIP asset. Until the lookup
   resolves (or if it fails), the links keep their release-page fallback. */
(()=>{
  'use strict';
  const cfg=window.ESP32_SITE_CONFIG||window.AVR_SITE_CONFIG||window.PICO_SITE_CONFIG||{};
  const match=/^([A-Za-z0-9-]{1,39})\/([A-Za-z0-9_.-]{1,100})$/.exec(String(cfg.repository||'').trim());
  if(!match)return;
  const links=[...document.querySelectorAll('a[data-download-zip]')];
  if(!links.length)return;
  const product=match[2].replace(/-Coder$/i,'');
  const zipPattern=new RegExp('^'+product.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[-_ ]?Coder.*\\.zip$','i');
  const controller=typeof AbortController==='function'?new AbortController():null;
  const timeout=controller?setTimeout(()=>controller.abort(),8000):null;
  fetch(`https://api.github.com/repos/${match[1]}/${match[2]}/releases/latest`,{
    headers:{'Accept':'application/vnd.github+json'},cache:'no-store',...(controller?{signal:controller.signal}:{})
  })
  .then(response=>{if(!response.ok)throw new Error('GitHub '+response.status);return response.json();})
  .then(release=>{
    const assets=Array.isArray(release.assets)?release.assets:[];
    const zip=assets.find(asset=>zipPattern.test(String(asset.name||'')) && /^https:\/\/github\.com\//.test(String(asset.browser_download_url||'')));
    if(!zip)return;
    links.forEach(link=>{link.href=zip.browser_download_url;});
  })
  .catch(()=>{/* keep the release-page fallback */})
  .finally(()=>{if(timeout!==null)clearTimeout(timeout);});
})();

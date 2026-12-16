// Goliath install prompt: offers to put the app on the home screen when it isn't installed yet.
// Android/desktop Chrome and Edge: one-tap install through the browser's own prompt.
// iPhone/iPad: Safari has no install prompt, so show the three Add to Home Screen steps.
(function(){
  const KEY = 'goliath-install-later';
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone() || window.GOLIATH_NATIVE) return;
  const snoozed = () => { try { return Date.now() < +(localStorage.getItem(KEY) || 0); } catch (e) { return false; } };
  const ua = navigator.userAgent || '';
  const ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  let deferred = null, el = null, steps = false;

  const css = document.createElement('style');
  css.textContent = `
  .ins{position:fixed;z-index:1000;top:calc(env(safe-area-inset-top,0px) + 8px);left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));max-width:520px;margin:0 auto;padding:12px 14px;border:1.5px solid var(--line);background:var(--surface);border-radius:16px;display:grid;gap:10px;box-shadow:0 10px 30px color-mix(in srgb,#000 35%,transparent)}
  .ins-row{display:flex;align-items:center;gap:12px}
  .ins-row img{width:40px;height:40px;border-radius:10px;flex:none}
  .ins-row span{flex:1;min-width:0;font-size:13.5px;color:var(--muted);line-height:1.35}
  .ins-row b{display:block;color:var(--ink);font-size:15px}
  .ins-btns{display:flex;gap:8px;flex-wrap:wrap}
  .ins-btns button{flex:1 1 auto;min-height:44px;border-radius:12px;font:600 14px var(--f-body,inherit);padding:0 14px;border:1.5px solid var(--line);background:var(--surface-2);color:var(--ink)}
  .ins-btns .go{background:var(--ink);color:var(--bg);border-color:var(--ink)}
  .ins ol{margin:0;padding-left:20px;font-size:14px;line-height:1.5;color:var(--ink)}
  .ins ol svg{width:16px;height:16px;vertical-align:-3px}`;
  document.head.appendChild(css);

  const shareIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Share"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
  function render(){
    if (!el) { el = document.createElement('div'); el.className = 'ins'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Install the app');
      document.body.appendChild(el); }
    el.innerHTML = `<div class="ins-row"><img src="icons/icon-192.png" alt=""><span><b>Get the Goliath app</b>${ios ? 'Add it to your home screen for full-screen workouts and notifications.' : 'Install it for full-screen workouts, quicker opening and notifications.'}</span></div>
      ${ios && steps ? `<ol><li>Tap the Share button ${shareIcon} in Safari's toolbar.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Open Goliath from your home screen from now on.</li></ol>` : ''}
      <div class="ins-btns">${ios ? (steps ? '' : '<button class="go" data-ins="how">Show me how</button>') : '<button class="go" data-ins="go">Install</button>'}<button data-ins="later">Not now</button></div>`;
  }
  function hide(){ if (el) { el.remove(); el = null; } }

  // Chrome / Edge / Samsung Internet hand us their install prompt when the app is installable
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!snoozed()) render(); });
  window.addEventListener('appinstalled', () => { deferred = null; hide(); if (window.toast) toast('Goliath is installed. Open it from your home screen.'); });
  if (ios && !snoozed()) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render(); }

  document.addEventListener('click', async ev => {
    const b = ev.target.closest && ev.target.closest('[data-ins]'); if (!b) return;
    const a = b.dataset.ins;
    if (a === 'how') { steps = true; render(); }
    else if (a === 'later') { try { localStorage.setItem(KEY, String(Date.now() + 14 * 864e5)); } catch (e) {} hide(); }
    else if (a === 'go' && deferred) { const d = deferred; deferred = null; d.prompt(); try { const r = await d.userChoice; if (r && r.outcome === 'accepted') hide(); } catch (e) {} }
  });
})();

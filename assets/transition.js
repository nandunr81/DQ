/* Digi Quarters · page transition (gradient sweep)
   Leaving: the brand gradient sweeps up from the bottom and covers the screen, then the next page loads.
   Arriving: the page starts covered and the gradient lifts away upwards.
   Loaded in <head> on every page so the cover is in place before the first paint. Off for reduced motion. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const KEY = 'dq-pt', DUR = 700, EASE = 'cubic-bezier(.76,0,.24,1)';
  const img = new URL('../img/silk-gradient.jpg', document.currentScript.src).href;
  new Image().src = img;   // warm the image so the sweep shows the gradient, not a flat colour

  const css = document.createElement('style');
  css.textContent = `
    html::before{content:"";position:fixed;inset:0;z-index:2147483000;pointer-events:none;
      background:#D7262F url("${img}") 30% 60%/cover no-repeat;transform:translate3d(0,100%,0)}
    html.pt-in::before{transform:translate3d(0,0,0)}
    html.pt-out::before{transform:translate3d(0,0,0);transition:transform ${DUR}ms ${EASE};pointer-events:auto}
    html.pt-lift::before{transform:translate3d(0,-100%,0);transition:transform ${DUR}ms ${EASE}}`;
  document.head.append(css);

  // arriving from another page of the site: start covered, then lift once the page is ready
  let arrived = false;
  try { arrived = sessionStorage.getItem(KEY) === '1'; sessionStorage.removeItem(KEY); } catch (e) {}
  if (arrived) {
    root.classList.add('pt-in');
    const lift = () => setTimeout(() => {
      root.classList.add('pt-lift');
      setTimeout(() => root.classList.remove('pt-in', 'pt-lift'), DUR + 50);
    }, 120);
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', lift, { once: true }); else lift();
  }

  // leaving to another page of the site: sweep up, then go
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;   // same page (e.g. #section): let the page handle it
    e.preventDefault();
    try { sessionStorage.setItem(KEY, '1'); } catch (err) {}
    root.classList.remove('pt-in', 'pt-lift');
    root.classList.add('pt-out');
    setTimeout(() => { location.href = url.href; }, DUR);
  });

  // coming back with the browser's back button from a cached page: make sure nothing stays covered
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('pt-out', 'pt-in', 'pt-lift'); });
})();

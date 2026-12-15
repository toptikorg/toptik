/** Own only the body-level bar; leave source links and their tracking intact. */
export function mountMobileStoreBar(root: HTMLElement, className: string) {
  let bar: HTMLElement | undefined;
  let name: HTMLSpanElement | undefined;
  let link: HTMLAnchorElement | undefined;
  const ensureBar = () => {
    if (bar) return;
    bar = document.createElement('aside');
    bar.className = className;
    bar.dataset.mobileStoreBar = '';
    bar.dir = 'rtl';
    bar.setAttribute('aria-label', 'מעבר למוצר בחנות');
    bar.hidden = true;
    name = document.createElement('span');
    link = document.createElement('a');
    link.textContent = 'למוצר בחנות';
    bar.append(name, link);
    document.body.appendChild(bar);
  };
  const mobile = window.matchMedia('(max-width:767px)');
  let original: HTMLAnchorElement | undefined;
  let source: HTMLAnchorElement | undefined;
  const intro = root.querySelector<HTMLElement>('[data-mobile-store-intro]');
  let introLink: HTMLAnchorElement | undefined;
  let passed = false;
  const sync = () => { if (bar) bar.hidden = !mobile.matches || !original || !passed; };
  // Extending only the bottom detects fast jumps from below to above the
  // viewport, even when the source link never intersects the visible screen.
  const observer = new IntersectionObserver(entries => {
    const entry = entries.find(value => value.target === original);
    if (!entry) return;
    passed = !entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0);
    sync();
  }, { threshold: 0, rootMargin: '0px 0px 100000px 0px' });
  const bind = () => {
    const candidate = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]')).find(anchor => {
      try {
        const url = new URL(anchor.href);
        const bounds = anchor.getBoundingClientRect();
        return url.protocol === 'https:' && url.hostname === 'www.toptik.co.il' && url.pathname.startsWith('/products/') &&
          bounds.height > 0 && bounds.right > 0 && bounds.left < window.innerWidth && getComputedStyle(anchor).visibility !== 'hidden' &&
          !anchor.closest('[aria-hidden="true"]') && !anchor.closest('[data-mobile-store-intro]');
      } catch { return false; }
    });
    if (candidate !== source) {
      introLink?.remove();
      introLink = undefined;
      source = candidate;
      // A text/card-only article can put its first product link thousands of
      // pixels down. Surface the same exact destination below the title on
      // mobile, retaining the authored source and all desktop layout in DOM.
      if (intro && source && source.getBoundingClientRect().top + window.scrollY >= 812) {
        introLink = document.createElement('a');
        introLink.textContent = 'לפרטי המוצר בחנות ←';
        intro.appendChild(introLink);
      }
    }
    if (introLink && source) {
      if (introLink.href !== source.href) introLink.href = source.href;
      introLink.dataset.productName = source.dataset.productName || source.querySelector('img')?.alt || source.textContent?.trim() || 'המוצר';
    }
    const next = mobile.matches && introLink ? introLink : source;
    if (next !== original) {
      observer.disconnect();
      original = next;
      if (original) observer.observe(original);
    }
    if (original) ensureBar();
    else {
      bar?.remove();
      bar = undefined;
      name = undefined;
      link = undefined;
    }
    if (original && name && link) {
      const title = original.dataset.productName || original.querySelector('img')?.alt || original.textContent?.trim() || 'המוצר';
      if (name.textContent !== title) name.textContent = title;
      if (link.href !== original.href) link.href = original.href;
      link.setAttribute('aria-label', `למוצר בחנות: ${title}`);
    }
    passed = !!original && original.getBoundingClientRect().bottom < 0;
    sync();
  };
  // The promoted intro link is a mirror, never a source. A temporary href
  // change on activation must survive until the browser follows that link.
  const mutations = new MutationObserver((records) => {
    if (records.length && records.every(r => r.attributeName === 'href' && r.target === introLink)) return;
    bind();
  });
  mutations.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'aria-hidden', 'style'] });
  document.addEventListener('DOMContentLoaded', bind);
  window.addEventListener('load', bind);
  window.addEventListener('pageshow', bind);
  window.addEventListener('resize', bind);
  mobile.addEventListener('change', bind);
  bind();
  return () => {
    observer.disconnect();
    mutations.disconnect();
    document.removeEventListener('DOMContentLoaded', bind);
    window.removeEventListener('load', bind);
    window.removeEventListener('pageshow', bind);
    window.removeEventListener('resize', bind);
    mobile.removeEventListener('change', bind);
    bar?.remove();
    introLink?.remove();
  };
}

(() => {
  const section = document.querySelector('.care-section');
  const promo = section?.querySelector('.care-promo');
  const frame = promo?.querySelector('.care-promo__frame');
  const sound = promo?.querySelector('.care-promo__sound');
  if (!frame || !sound || !('IntersectionObserver' in window)) return;

  const phone = matchMedia('(max-width: 640px), (max-height: 500px) and (hover: none) and (pointer: coarse)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const video = 'https://kinescope.io/uCStrw3ALsMgkGqZ3J1v3X';
  const supportsPromo = () => !phone.matches && !reduced.matches;
  let factoryPromise, player, pending, visible = false;
  let eligible = false, muted = true;

  function paintSound(value) {
    muted = value;
    const label = muted ? 'Включить звук' : 'Выключить звук';
    sound.setAttribute('aria-pressed', String(!muted));
    sound.setAttribute('aria-label', label);
    sound.title = label;
  }
  function loadFactory() {
    if (factoryPromise) return factoryPromise;
    factoryPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://player.kinescope.io/latest/iframe.player.js';
      script.async = true;
      const timeout = setTimeout(() => reject(new Error('Kinescope API timed out')), 15000);
      window.onKinescopeIframeAPIReady = (factory) => { clearTimeout(timeout); resolve(factory); };
      script.onerror = (error) => { clearTimeout(timeout); reject(error); };
      document.head.append(script);
    });
    return factoryPromise;
  }
  function canPlay() { return eligible && visible && !document.hidden && !document.documentElement.classList.contains('deos-loading'); }
  function syncPlayback() {
    if (!player) return;
    if (canPlay()) player.play().catch(() => {});
    else player.pause().catch(() => {});
  }
  async function mount() {
    if (!eligible || player || pending) return;
    pending = (async () => {
      const factory = await loadFactory();
      if (!eligible) return;
      const iframe = document.createElement('iframe');
      iframe.id = 'care-promo-player';
      iframe.title = 'Дэос — проморолик';
      iframe.tabIndex = -1;
      iframe.setAttribute('allow', 'autoplay; encrypted-media;');
      iframe.setAttribute('aria-hidden', 'true');
      frame.replaceChildren(iframe);
      const created = await factory.create(iframe.id, {
        url: video,
        size: { width: '100%', height: '100%' },
        behavior: { autoPlay: false, muted: true, loop: true, playsInline: true, keyboard: false, preload: true, localStorage: false },
        ui: { controls: false, mainPlayButton: false }
      });
      if (!eligible) { await created.destroy(); return; }
      player = created;
      paintSound(true);
      sound.hidden = false;
      sound.disabled = false;
      player.on(player.Events.VolumeChange, ({ data }) => {
        if (typeof data?.muted === 'boolean') paintSound(data.muted || data.volume === 0);
      });
      player.on(player.Events.Loaded, syncPlayback);
      syncPlayback();
    })();
    try { await pending; }
    catch (error) {
      // Fail open to the original photo if the third-party service is unavailable.
      console.warn('Deos promo unavailable', error);
      eligible = false;
      section.classList.remove('has-promo');
      section.setAttribute('aria-labelledby', 'care-title');
      section.removeAttribute('aria-label');
      promo.hidden = true;
      frame.replaceChildren();
    } finally { pending = null; }
  }
  sound.addEventListener('click', async () => {
    if (!player || sound.disabled) return;
    sound.disabled = true;
    try {
      if (muted) {
        await player.unmute();
        if (await player.getVolume() === 0) await player.setVolume(0.7);
        paintSound(await player.isMuted());
      } else {
        await player.mute();
        paintSound(true);
      }
    } catch (error) { console.warn('Deos promo sound unavailable', error); }
    finally { sound.disabled = false; }
  });
  const nearby = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) mount(); }, { rootMargin: '350px 0px' });
  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .15;
    if (visible) mount();
    syncPlayback();
  }, { threshold: [.15] });
  function syncLayout() {
    eligible = supportsPromo();
    section.classList.toggle('has-promo', eligible);
    promo.hidden = !eligible;
    if (eligible) {
      section.removeAttribute('aria-labelledby');
      section.setAttribute('aria-label', 'Проморолик о Дэос');
      nearby.observe(promo);
      inView.observe(promo);
    } else {
      visible = false;
      nearby.unobserve(promo);
      inView.unobserve(promo);
      section.setAttribute('aria-labelledby', 'care-title');
      section.removeAttribute('aria-label');
      syncPlayback();
      // No player or external requests are ever created on an initially mobile layout.
    }
  }
  phone.addEventListener('change', syncLayout);
  reduced.addEventListener('change', syncLayout);
  document.addEventListener('visibilitychange', syncPlayback);
  new MutationObserver(syncPlayback).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  syncLayout();
})();

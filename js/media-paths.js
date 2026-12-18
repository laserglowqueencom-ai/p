/*
 * Editable media manifest for Laser Glow Queen.
 * Set a URL below to show an image; use an empty string to fall back cleanly.
 * Inline SVG is supported in logo.svg (as a data URL or <svg>...</svg> string).
 */
const MEDIA_PATHS = {
  logo: {
    png: "",
    svg: ""
  },
  banners: ["assets/banners/WhatsApp Image 2026-12-15 at 1.03.12 AM.jpeg", "", ""],
  services: {
    1: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.43 AM.jpeg", 2: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.49 AM (1).jpeg.jpeg", 3: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.41 AM (1).jpeg", 4: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.40 AM (1).jpeg", 5: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.39 AM.jpeg", 6: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.46 AM.jpeg", 7: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.42 AM (1).jpeg",
    8: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.39 AM (1).jpeg", 9: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.45 AM (1).jpeg", 10: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.41 AM.jpeg", 11: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.47 AM (1).jpeg", 12: "assets/photos/WhatsApp Image 2026-12-15 at 12.12.43 AM (1).jpeg", 13: ""
  },
  serviceNames: {
    1: "Carbon Laser Facial",
    2: "Hydrafacial Skin Care",
    3: "Laser Hair Removal",
    4: "CO2 Fractional Laser",
    5: "PRP + Microneedling",
    6: "BiBiGlow / Korean Glass Skin Facial",
    7: "Mole / Wart / Skin Tag Removal",
    8: "Freckles & Spot Removal",
    9: "Laser Tattoo Removal",
    10: "Plasma Fibroblast Skin Tightening",
    11: "Stretch Marks Removal",
    12: "ইসলামিক হিজামা থেরাপি (Cupping Therapy)",
    13: "MBBS ডাক্তার পরামর্শ (Consultation)"
  },
  clinicPhotos: ["", "", ""]
};

// Keep the existing SITE_MEDIA schema compatible with admin features and current renderers.
const clinicalIcon = (emoji) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#fdf2f6"/><text x="32" y="44" text-anchor="middle" font-size="38">${emoji}</text></svg>`)}`;
const clinicalIcons = {
  laser: clinicalIcon('✨'), microneedling: clinicalIcon('💉'), facial: clinicalIcon('🧴'),
  hijama: clinicalIcon('🩺'), consultation: clinicalIcon('👩‍⚕️'), skin: clinicalIcon('🔬'),
  shield: clinicalIcon('🛡️'), support: clinicalIcon('💬')
};
const SITE_MEDIA = {
  siteVersion: 7,
  logoSvg: clinicalIcons.laser,
  banners: [],
  categories: {
    all: clinicalIcons.consultation, laser: clinicalIcons.laser, hijama: clinicalIcons.hijama,
    facial: clinicalIcons.facial, skinglow: clinicalIcons.skin, scar: clinicalIcons.microneedling,
    consult: clinicalIcons.consultation
  },
  servicePhotos: {},
  serviceIcons: {
    1: clinicalIcons.laser, 2: clinicalIcons.facial, 3: clinicalIcons.laser,
    4: clinicalIcons.microneedling, 5: clinicalIcons.microneedling, 6: clinicalIcons.skin,
    7: clinicalIcons.laser, 8: clinicalIcons.skin, 9: clinicalIcons.laser,
    10: clinicalIcons.skin, 11: clinicalIcons.microneedling, 12: clinicalIcons.hijama,
    13: clinicalIcons.consultation
  },
  icons: {
    craft: clinicalIcons.consultation, laser: clinicalIcons.laser, custom: clinicalIcons.laser,
    finish: clinicalIcons.shield, hijama: clinicalIcons.hijama, support: clinicalIcons.support
  }
};

(() => {
  const nonEmpty = (value) => typeof value === 'string' && value.trim() !== '';

  // GitHub Pages এবং লোকালহোস্টের রিপোজিটরি পাথ সঠিকভাবে পাওয়ার হেল্পার
  const getRepositoryBasePath = () => {
    try {
      let path = window.location.pathname || '/';
      // যদি ফাইলের নাম থাকে (যেমন index.html), সেটি বাদ দিয়ে ডিরেক্টরি বের করা
      path = path.replace(/\/[^/]+\.[^/]+$/, '/');
      if (!path.endsWith('/')) path += '/';
      return window.location.origin + path;
    } catch (_) {
      return document.baseURI || './';
    }
  };

  const mediaUrl = (value) => {
    if (!nonEmpty(value)) return '';
    let source = value.trim();
    if (source.startsWith('<svg')) {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
    }
    if (source.startsWith('data:') || source.startsWith('http://') || source.startsWith('https://')) {
      return source;
    }

    // শুরুর './' বা '/' বাদ দেওয়া যাতে রিপোজিটরি ফোল্ডার থেকে পাথ না হারায়
    source = source.replace(/^\.?\//, '');

    // হোয়াটসঅ্যাপ ইমেজের স্পেস এবং ব্র্যাকেটকে ব্রাউজার-বান্ধব URL এ এনকোড করা
    try {
      source = encodeURI(decodeURI(source));
    } catch (_) {
      source = encodeURI(source);
    }

    try {
      return new URL(source, getRepositoryBasePath()).href;
    } catch (_) {
      return getRepositoryBasePath() + source;
    }
  };

  const safeImage = (source, alt, className = '') => {
    const img = document.createElement('img');
    img.src = source;
    img.alt = alt || '';
    img.loading = 'lazy';
    if (className) img.className = className;
    img.addEventListener('error', () => {
      console.warn('Failed to load image at:', source);
      img.remove();
    }, { once: true });
    return img;
  };

  function renderLogo() {
    const mark = document.getElementById('brandLogoMark');
    if (!mark) return;
    const activeContent = typeof getActiveContent === 'function' ? getActiveContent() : null;
    const activeMedia = typeof getActiveMedia === 'function' ? getActiveMedia() : SITE_MEDIA;
    const customLogo = mediaUrl(activeContent?.logoSvgCustom || activeMedia?.customLogoSvg || '');
    const svg = customLogo || mediaUrl(MEDIA_PATHS.logo.svg);
    const png = mediaUrl(MEDIA_PATHS.logo.png);
    mark.replaceChildren();
    if (svg && svg.startsWith('data:image/svg+xml')) {
      const img = safeImage(svg, 'Laser Glow Queen logo');
      img.addEventListener('error', () => { if (png) mark.replaceChildren(safeImage(png, 'Laser Glow Queen logo')); }, { once: true });
      mark.append(img);
    } else if (svg) {
      mark.append(safeImage(svg, 'Laser Glow Queen logo'));
    } else if (png) {
      mark.append(safeImage(png, 'Laser Glow Queen logo'));
    } else if (typeof SITE_MEDIA !== 'undefined' && SITE_MEDIA.logoSvg) {
      mark.append(safeImage(SITE_MEDIA.logoSvg, 'Laser Glow Queen logo'));
    }
  }

  function mediaForService(service) {
    const id = String(service?.id ?? '');
    const custom = mediaUrl(MEDIA_PATHS.services[id]);
    if (custom) return custom;
    const activeMedia = typeof getActiveMedia === 'function' ? getActiveMedia() : SITE_MEDIA;
    return mediaUrl(activeMedia?.servicePhotos?.[id]) || '';
  }

  function patchServiceCards() {
    const grid = document.getElementById('sg');
    if (!grid || typeof getActiveContent !== 'function') return;
    const c = getActiveContent();
    const isHideShow = Boolean(window.isHideShowModeActive);
    const activeCategory = document.querySelector('.cpill.active')?.dataset.category || 'all';
    const services = (activeCategory === 'all' ? c.services : c.services.filter((item) => item.cat === activeCategory))
      .filter((item) => isHideShow || item.hidden !== true);
    grid.querySelectorAll('.sc').forEach((card, index) => {
      const service = c.services.find((item) => String(item.id) === String(card.dataset.serviceId)) || services[index];
      if (!service) return;
      let imageWrap = card.querySelector('.srv-img, .sc-img-wrap');
      if (!imageWrap) {
        imageWrap = document.createElement('div');
        imageWrap.className = 'srv-img sc-img-wrap';
        card.prepend(imageWrap);
      }
      imageWrap.dataset.serviceId = String(service.id);
      const isPhotoHidden = Boolean(c.hiddenElements?.servicePhotos?.[service.id]);
      if (isPhotoHidden && !isHideShow) {
        imageWrap.classList.add('hidden');
        return;
      }
      imageWrap.classList.remove('hidden');
      imageWrap.classList.toggle('admin-item-hidden-preview', isPhotoHidden && isHideShow);
      const source = mediaForService(service);
      if (source) {
        const image = safeImage(source, service.name);
        image.addEventListener('error', () => {
          const fallback = getActiveMedia()?.serviceIcons?.[service.id] || SITE_MEDIA.serviceIcons[service.id];
          if (fallback) imageWrap.replaceChildren(safeImage(fallback, service.name, 'product-icon'));
        }, { once: true });
        imageWrap.replaceChildren(image);
      }
      imageWrap.classList.add('srv-img', 'sc-img-wrap');
    });
    if (typeof window.refreshAdminVisualOverlays === 'function') {
      window.refreshAdminVisualOverlays();
    }
  }

  function bannerSources() {
    const custom = Array.isArray(MEDIA_PATHS.banners) ? MEDIA_PATHS.banners.map(mediaUrl).filter(Boolean) : [];
    if (custom.length) return custom;
    const activeMedia = typeof getActiveMedia === 'function' ? getActiveMedia() : SITE_MEDIA;
    return (activeMedia?.banners || []).map((banner) => mediaUrl(typeof banner === 'string' ? banner : banner?.image)).filter(Boolean);
  }

  function patchBanners() {
    const track = document.getElementById('bannerSliderTrack');
    const dots = document.getElementById('bannerDots');
    if (!track) return;
    const c = typeof getActiveContent === 'function' ? getActiveContent() : { hiddenElements: {} };
    const isHideShow = Boolean(window.isHideShowModeActive);
    const allSources = bannerSources();
    const visibleItems = allSources
      .map((source, index) => ({ source, index, hidden: Boolean(c.hiddenElements?.banners?.[index]) }))
      .filter((item) => isHideShow || !item.hidden);
    if (!visibleItems.length) {
      track.replaceChildren();
      if (dots) dots.replaceChildren();
      return;
    }
    currentBannerIndex = Math.min(currentBannerIndex || 0, visibleItems.length - 1);
    track.replaceChildren(...visibleItems.map((item) => {
      const slide = document.createElement('div');
      slide.className = 'banner-slide' + (item.hidden && isHideShow ? ' admin-item-hidden-preview' : '');
      slide.dataset.bannerIndex = String(item.index);
      slide.append(safeImage(item.source, `Clinic banner ${item.index + 1}`));
      const overlay = document.createElement('div');
      overlay.className = 'banner-overlay';
      slide.append(overlay);
      return slide;
    }));
    track.style.transform = `translateX(-${currentBannerIndex * 100}%)`;
    if (dots) {
      dots.replaceChildren(...visibleItems.map((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `bdot${index === currentBannerIndex ? ' active' : ''}`;
        dot.setAttribute('aria-label', `ব্যানার ${index + 1}`);
        dot.addEventListener('click', () => {
          currentBannerIndex = index;
          patchBanners();
        });
        return dot;
      }));
    }
    if (typeof window.refreshAdminVisualOverlays === 'function') {
      window.refreshAdminVisualOverlays();
    }
  }

  // Public refresh hook: edit MEDIA_PATHS, then call refreshMediaPaths() for immediate updates.
  window.refreshMediaPaths = () => {
    renderLogo();
    patchServiceCards();
    patchBanners();
  };

  document.addEventListener('DOMContentLoaded', () => {
    // site.js registers its initializer before this deferred callback; patch after its first render.
    window.setTimeout(() => {
      renderLogo();
      if (typeof renderServices === 'function') {
        const originalRenderServices = renderServices;
        window.renderServices = function (...args) {
          const result = originalRenderServices.apply(this, args);
          window.setTimeout(patchServiceCards, 0);
          return result;
        };
      }
      if (typeof renderBanners === 'function') {
        const originalRenderBanners = renderBanners;
        window.renderBanners = function (...args) {
          const result = originalRenderBanners.apply(this, args);
          window.setTimeout(patchBanners, 0);
          return result;
        };
      }
      if (typeof initContent === 'function') {
        const originalInitContent = initContent;
        window.initContent = function (...args) {
          const result = originalInitContent.apply(this, args);
          window.setTimeout(renderLogo, 0);
          return result;
        };
      }
      const grid = document.getElementById('sg');
      if (grid && 'MutationObserver' in window) {
        new MutationObserver(() => window.setTimeout(patchServiceCards, 0)).observe(grid, { childList: true });
      }
      document.addEventListener('click', (event) => {
        if (event.target.closest('.cpill')) window.setTimeout(patchServiceCards, 0);
      });
      window.refreshMediaPaths();
    }, 0);
  });
})();

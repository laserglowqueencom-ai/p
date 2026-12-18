let currentBannerIndex = 0;
let bannerTimer = null;
let revealObserver = null;

document.addEventListener('DOMContentLoaded', () => {
  applySectionOrderAndVisibility();
  initContent();
  renderCategories();
  renderServices('all');
  renderBanners();
  initPixel();
  initScrollReveals();
  setupAppointmentValidation();
});

function getActiveContent() {
  const base = SITE_CONTENT;
  const saved = localStorage.getItem('SITE_CONTENT_CUSTOM');
  if (!saved) return base;
  try {
    const c = JSON.parse(saved);
    return {
      ...base,
      ...c,
      admin: { ...base.admin, ...(c.admin || {}) },
      contact: { ...base.contact, ...(c.contact || {}) },
      topbar: { ...base.topbar, ...(c.topbar || {}) },
      about: {
        ...base.about,
        ...(c.about || {}),
        features: Array.isArray(c.about?.features) ? c.about.features : base.about.features
      },
      services: Array.isArray(c.services) ? c.services : base.services,
      categories: Array.isArray(c.categories) ? c.categories : base.categories,
      reviews: Array.isArray(c.reviews) ? c.reviews : base.reviews,
      navMenu: Array.isArray(c.navMenu) ? c.navMenu : base.navMenu,
      customTexts: { ...(base.customTexts || {}), ...(c.customTexts || {}) },
      sectionOrder: Array.isArray(c.sectionOrder) ? c.sectionOrder : (base.sectionOrder || []),
      sectionVisibility: { ...(base.sectionVisibility || {}), ...(c.sectionVisibility || {}) },
      hiddenElements: {
        categories: { ...(base.hiddenElements?.categories || {}), ...(c.hiddenElements?.categories || {}) },
        servicePhotos: { ...(base.hiddenElements?.servicePhotos || {}), ...(c.hiddenElements?.servicePhotos || {}) },
        banners: { ...(base.hiddenElements?.banners || {}), ...(c.hiddenElements?.banners || {}) },
        aboutFeatures: { ...(base.hiddenElements?.aboutFeatures || {}), ...(c.hiddenElements?.aboutFeatures || {}) },
        reviews: { ...(base.hiddenElements?.reviews || {}), ...(c.hiddenElements?.reviews || {}) },
        introHighlight: Boolean(c.hiddenElements?.introHighlight),
        mapCard: Boolean(c.hiddenElements?.mapCard)
      },
      chatSettings: { ...(base.chatSettings || {}), ...(c.chatSettings || {}) }
    };
  } catch (_) {
    return base;
  }
}

function getActiveMedia() {
  const fallback = typeof SITE_MEDIA !== 'undefined'
    ? SITE_MEDIA
    : { banners: [], servicePhotos: {}, serviceIcons: {}, icons: {}, categories: {} };
  const saved = localStorage.getItem('hundred_site_media');
  if (!saved) return fallback;
  try {
    return { ...fallback, ...JSON.parse(saved) };
  } catch (_) {
    return fallback;
  }
}

function applySectionOrderAndVisibility() {
  const c = getActiveContent();
  const wrapper = document.getElementById('main-sections-wrapper');
  let order = null;
  try {
    order = JSON.parse(localStorage.getItem('hundred_section_order') || 'null');
  } catch (_) {}
  if ((!order || !order.length) && Array.isArray(c.sectionOrder) && c.sectionOrder.length) {
    order = c.sectionOrder;
  }
  if (order && wrapper) {
    order.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.parentElement === wrapper) wrapper.appendChild(el);
    });
  }

  let vis = {};
  try {
    vis = JSON.parse(localStorage.getItem('hundred_section_vis') || '{}');
  } catch (_) {}
  const mergedVis = { ...(c.sectionVisibility || {}), ...vis };
  const isHideShow = Boolean(window.isHideShowModeActive);
  const allSectionIds = [
    'sec-topbar', 'sec-navbar', 'sec-banner', 'sec-cats', 'sec-services',
    'sec-about', 'sec-reviews', 'sec-map', 'sec-appointment', 'sec-footer'
  ];
  allSectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const isHidden = mergedVis[id] === false;
    el.classList.toggle('hidden', isHidden && !isHideShow);
    el.classList.toggle('admin-item-hidden-preview', isHidden && isHideShow);
  });
}

function applyCustomTextsToDOM(c) {
  const map = c.customTexts || {};
  document.querySelectorAll('[data-text-key]').forEach((el) => {
    const key = el.getAttribute('data-text-key');
    if (key && Object.prototype.hasOwnProperty.call(map, key) && typeof map[key] === 'string') {
      if (el.tagName === 'LI' && el.querySelector('span')) {
        el.querySelector('span').textContent = map[key];
      } else {
        el.textContent = map[key];
      }
    }
  });
}

function initContent() {
  const c = getActiveContent();
  const m = getActiveMedia();
  const isHideShow = Boolean(window.isHideShowModeActive);
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && typeof text === 'string') el.innerText = text;
  };

  setText('topbarText', c.topbar.text);
  setText('topbarBtn', c.topbar.btnText);

  const brand = document.getElementById('brandNameText');
  if (brand) {
    brand.replaceChildren();
    c.brandName.split('|').forEach((part, i) => {
      const s = document.createElement('span');
      s.className = i ? 'brand-name-secondary' : 'brand-name-primary';
      s.textContent = part.trim();
      brand.appendChild(s);
    });
  }

  const logo = document.getElementById('brandLogoMark');
  const logoSrc = c.logoSvgCustom || m.logoSvg;
  if (logo && logoSrc) {
    logo.innerHTML = `<img src="${logoSrc}" alt="" aria-hidden="true"/>`;
  }
  setText('footBrandName', c.brandName);

  const nav = document.getElementById('mainNavLinks');
  if (nav && c.navMenu) {
    nav.innerHTML = c.navMenu
      .map((n, i) => `<li><a href="#${n.id}" data-nav-idx="${i}" class="${i ? '' : 'active'}">${n.name}</a></li>`)
      .join('');
  }

  const phone = document.getElementById('navPhone');
  if (phone) {
    phone.innerHTML = `<i class="fas fa-phone"></i> ${c.contact.phone}`;
    phone.href = `tel:+88${c.contact.phone}`;
  }
  ['navWa', 'mobileWa', 'chatWaLink', 'chatMsLink'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = `https://wa.me/${c.contact.whatsapp}`;
  });

  setText('aboutTag', c.about.tag);
  setText('aboutTitle', c.about.title);
  setText('aboutDesc', c.about.desc);

  const introBox = document.querySelector('#sec-about .video-container');
  if (introBox) {
    const introHidden = Boolean(c.hiddenElements?.introHighlight);
    introBox.classList.toggle('hidden', introHidden && !isHideShow);
    introBox.classList.toggle('admin-item-hidden-preview', introHidden && isHideShow);
  }

  const features = document.getElementById('aboutFeatures');
  if (features) {
    features.innerHTML = c.about.features
      .map((f, idx) => {
        const hidden = Boolean(c.hiddenElements?.aboutFeatures?.[idx]);
        if (hidden && !isHideShow) return '';
        return `<div class="cf${hidden && isHideShow ? ' admin-item-hidden-preview' : ''}" data-feature-idx="${idx}"><div><h4>${f.title}</h4><p>${f.desc}</p></div></div>`;
      })
      .join('');
  }

  const reviews = document.getElementById('reviewsGrid');
  if (reviews) {
    reviews.innerHTML = c.reviews
      .map((r, idx) => {
        const hidden = Boolean(c.hiddenElements?.reviews?.[idx]);
        if (hidden && !isHideShow) return '';
        return `<div class="rc${hidden && isHideShow ? ' admin-item-hidden-preview' : ''}" data-review-idx="${idx}"><p class="rc-text">"${r.text}"</p><strong class="rc-author">— ${r.name}, ${r.location}</strong><div class="rc-stars">${r.stars || '★★★★★'}</div></div>`;
      })
      .join('');
  }

  const mapCard = document.querySelector('#sec-map .map-card');
  if (mapCard) {
    const mapHidden = Boolean(c.hiddenElements?.mapCard);
    mapCard.classList.toggle('hidden', mapHidden && !isHideShow);
    mapCard.classList.toggle('admin-item-hidden-preview', mapHidden && isHideShow);
  }

  setText('infoPhone', c.contact.phone);
  setText('infoWa', c.contact.whatsapp);
  setText('infoAddress', c.contact.address);
  setText('mapAddressText', `📍 ${c.contact.address} — ${c.contact.chamberTime}`);
  setText('footPhone', c.contact.phone);
  setText('footAddress', `ঠিকানা: ${c.contact.address} | ${c.contact.chamberTime}`);
  const mapUrl = c.contact.mapUrl || 'https://maps.app.goo.gl/mpPNYT4m4DH4VpFZ9?g_st=ic';
  const mapDirLink = document.getElementById('mapDirectionLink');
  if (mapDirLink) mapDirLink.href = mapUrl;
  const infoAddrLink = document.getElementById('infoAddressLink');
  if (infoAddrLink) infoAddrLink.href = mapUrl;
  const infoPhoneLink = document.querySelector('#infoPhone')?.closest('a');
  if (infoPhoneLink) infoPhoneLink.href = `tel:+88${c.contact.phone}`;
  const foot = document.getElementById('footPhone');
  if (foot) foot.href = `tel:+88${c.contact.phone}`;

  const sel = document.getElementById('custService');
  if (sel) {
    sel.innerHTML = '<option value="">-- চিকিৎসা সেবা বেছে নিন (ঐচ্ছিক) --</option>' +
      c.services
        .filter((s) => s.hidden !== true)
        .map((s) => `<option value="${s.name}">${s.name}${s.price ? ' — ' + s.price : ''}</option>`)
        .join('');
  }

  applyCustomTextsToDOM(c);
  if (typeof window.refreshAdminVisualOverlays === 'function') {
    window.refreshAdminVisualOverlays();
  }
}

function renderBanners() {
  const m = getActiveMedia();
  const track = document.getElementById('bannerSliderTrack');
  const dots = document.getElementById('bannerDots');
  if (!track) return;
  const banners = m.banners?.length ? m.banners : [];
  if (!banners.length) {
    clearInterval(bannerTimer);
    if (track.querySelector('[data-initial-banner]')) return;
    track.replaceChildren();
    if (dots) dots.replaceChildren();
    return;
  }
  track.innerHTML = banners
    .map((b, i) => `<div class="banner-slide" data-banner-index="${i}">${b.image ? `<img src="${b.image}" alt="ক্লিনিক ব্যানার ${i + 1}" loading="${i === 0 ? 'eager' : 'lazy'}" fetchpriority="${i === 0 ? 'high' : 'auto'}" decoding="async" onerror="this.style.display='none'"/>` : ''}<div class="banner-overlay"></div></div>`)
    .join('');
  if (dots) {
    dots.innerHTML = banners
      .map((_, i) => `<span class="bdot ${i ? '' : 'active'}" onclick="goToBannerSlide(${i})"></span>`)
      .join('');
  }
  clearInterval(bannerTimer);
  if (banners.length > 1) {
    bannerTimer = setInterval(() => slideBannerManual(1), 3500);
  }
}

function slideBannerManual(dir) {
  const slides = document.querySelectorAll('#bannerSliderTrack .banner-slide');
  if (!slides.length) return;
  currentBannerIndex = (currentBannerIndex + dir + slides.length) % slides.length;
  updateBannerTrack();
}

function goToBannerSlide(i) {
  currentBannerIndex = i;
  updateBannerTrack();
}

function updateBannerTrack() {
  const track = document.getElementById('bannerSliderTrack');
  if (track) track.style.transform = `translateX(-${currentBannerIndex * 100}%)`;
  document.querySelectorAll('.bdot').forEach((d, i) => d.classList.toggle('active', i === currentBannerIndex));
}

function renderCategories() {
  const c = getActiveContent();
  const box = document.getElementById('categoryRow');
  if (!box) return;
  const isHideShow = Boolean(window.isHideShowModeActive);
  const currentCat = box.querySelector('.cpill[data-category].active')?.dataset.category || 'all';
  const currentSvc = box.querySelector('.cpill-service.active')?.dataset.serviceFilter || '';

  const allCat = c.categories.find((cat) => cat.id === 'all');
  const allHidden = Boolean(c.hiddenElements?.categories?.all);
  const allBtnHtml = allCat && (!allHidden || isHideShow)
    ? `<button type="button" class="cpill cats-all-button ${!currentSvc && currentCat === 'all' ? 'active' : ''}${allHidden && isHideShow ? ' admin-item-hidden-preview' : ''}" data-category="all" aria-pressed="${!currentSvc && currentCat === 'all'}" onclick="filterServices('all')"><span class="cpill-label">${allCat.name}</span></button>`
    : '';

  const otherCatsHtml = c.categories
    .filter((cat) => cat.id !== 'all')
    .map((cat) => {
      const isHidden = Boolean(c.hiddenElements?.categories?.[cat.id]);
      if (isHidden && !isHideShow) return '';
      const active = !currentSvc && cat.id === currentCat;
      return `<button type="button" class="cpill ${active ? 'active' : ''}${isHidden && isHideShow ? ' admin-item-hidden-preview' : ''}" data-category="${cat.id}" aria-pressed="${active}" onclick="filterServices('${cat.id}')"><span class="cpill-label">${cat.name}</span></button>`;
    })
    .join('');

  const servicesHtml = c.services
    .filter((s) => isHideShow || s.hidden !== true)
    .map((s) => {
      const active = String(s.id) === String(currentSvc);
      return `<button type="button" class="cpill cpill-service ${active ? 'active' : ''}${s.hidden && isHideShow ? ' admin-item-hidden-preview' : ''}" data-service-filter="${s.id}" aria-pressed="${active}" onclick="filterBySingleService(${s.id})"><span class="cpill-svc-label">${s.name}</span></button>`;
    })
    .join('');

  const groupItems = `${otherCatsHtml}${servicesHtml}`;
  box.innerHTML = `
    ${allBtnHtml}
    <div class="cats-marquee" aria-label="সেবা ও ক্যাটাগরি সমূহ">
      <div class="cats-marquee-track">
        <div class="cats-marquee-group">${groupItems}</div>
        <div class="cats-marquee-group" aria-hidden="true">${groupItems}</div>
      </div>
    </div>
  `;

  if (typeof window.refreshAdminVisualOverlays === 'function') {
    window.refreshAdminVisualOverlays();
  }
}

function renderServices(catId = 'all', singleServiceId = null) {
  const c = getActiveContent();
  const m = getActiveMedia();
  const box = document.getElementById('sg');
  if (!box) return;
  const isHideShow = Boolean(window.isHideShowModeActive);
  let items = catId === 'all' ? c.services : c.services.filter((s) => s.cat === catId);
  if (singleServiceId !== null && singleServiceId !== undefined) {
    items = items.filter((s) => Number(s.id) === Number(singleServiceId));
  }
  items = items.filter((s) => isHideShow || s.hidden !== true);

  box.innerHTML = items.length
    ? items
        .map((s) => {
          const photo = m.servicePhotos?.[s.id] || '';
          const icon = m.serviceIcons?.[s.id] || m.icons?.[s.cat] || '';
          const isPhotoHidden = Boolean(c.hiddenElements?.servicePhotos?.[s.id]);
          const photoHtml = isPhotoHidden && !isHideShow
            ? ''
            : `<div class="sc-img-wrap${isPhotoHidden && isHideShow ? ' admin-item-hidden-preview' : ''}" data-service-id="${s.id}">${
                photo
                  ? `<img src="${photo}" alt="${s.name}"/>`
                  : icon
                    ? `<img src="${icon}" alt="" class="product-icon"/>`
                    : `<div class="clinical-placeholder"><i class="fas fa-spa"></i></div>`
              }</div>`;
          const bookLabel = c.customTexts?.['service.bookBtn'] || 'বুক করুন';
          return `<div class="sc${s.hidden && isHideShow ? ' admin-item-hidden-preview' : ''}" data-service-id="${s.id}">
            ${photoHtml}
            <div class="sc-body">
              <h3>${s.name}</h3>
              <p class="sc-desc">${s.desc || ''}</p>
              <div class="sc-price">${s.price || ''}</div>
              <button type="button" class="sc-book" onclick="quickBook('${String(s.name).replace(/'/g, "\\'")}')">${bookLabel}</button>
            </div>
          </div>`;
        })
        .join('')
    : '<p class="services-empty">কোনো সেবা পাওয়া যায়নি।</p>';

  initScrollReveals(box);
  if (typeof window.refreshAdminVisualOverlays === 'function') {
    window.refreshAdminVisualOverlays();
  }
}

function filterServices(catId) {
  if (window.isLiveVisualEditActive || window.isHideShowModeActive) return;
  document.querySelectorAll('.cpill[data-category]').forEach((b) => {
    const active = b.dataset.category === catId;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('.cpill-service').forEach((b) => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });
  renderServices(catId);
}

function filterBySingleService(serviceId) {
  if (window.isLiveVisualEditActive || window.isHideShowModeActive) return;
  document.querySelectorAll('.cpill[data-category]').forEach((b) => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });
  document.querySelectorAll('.cpill-service').forEach((b) => {
    const active = Number(b.dataset.serviceFilter) === Number(serviceId);
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  renderServices('all', serviceId);
  document.getElementById('sec-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function quickBook(name) {
  if (window.isLiveVisualEditActive || window.isHideShowModeActive) return;
  const sel = document.getElementById('custService');
  if (sel) sel.value = name;
  document.getElementById('sec-appointment')?.scrollIntoView({ behavior: 'smooth' });
}

function initScrollReveals(root = document) {
  const els = root.querySelectorAll('.sortable-section,.sc');
  if (!('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('reveal-visible'));
    return;
  }
  els.forEach((e) => e.classList.add('reveal-ready'));
  if (revealObserver) revealObserver.disconnect();
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05 }
  );
  els.forEach((e) => revealObserver.observe(e));
}

function isAppointmentFormValid() {
  const name = document.getElementById('custName')?.value.trim() || '';
  const phoneRaw = document.getElementById('custPhone')?.value.trim() || '';
  const phoneDigits = phoneRaw.replace(/\D/g, '');
  return name.length >= 2 && phoneDigits.length >= 6;
}

function updateAppointmentSubmitState() {
  const btn = document.getElementById('apptSubmitBtn');
  const hint = document.getElementById('apptValidationHint');
  const valid = isAppointmentFormValid();
  if (btn) btn.disabled = !valid;
  if (hint) {
    if (valid) {
      hint.textContent = '';
      hint.classList.add('valid');
    } else {
      const name = document.getElementById('custName')?.value.trim() || '';
      const phone = document.getElementById('custPhone')?.value.trim() || '';
      if (name || phone) {
        hint.textContent = 'অ্যাপয়েন্টমেন্ট পাঠাতে রোগীর নাম ও কমপক্ষে ৬ ডিজিটের মোবাইল নম্বর দিন।';
      } else {
        hint.textContent = '* রোগীর নাম ও মোবাইল নম্বর অবশ্যই দিতে হবে (বাকি ঘরগুলো ঐচ্ছিক)।';
      }
      hint.classList.remove('valid');
    }
  }
}

function setupAppointmentValidation() {
  const nameEl = document.getElementById('custName');
  const phoneEl = document.getElementById('custPhone');
  [nameEl, phoneEl].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', updateAppointmentSubmitState);
    el.addEventListener('change', updateAppointmentSubmitState);
  });
  updateAppointmentSubmitState();
}

async function handleAppointmentSubmit(e) {
  e.preventDefault();
  if (window.isLiveVisualEditActive) return;
  const c = getActiveContent();
  const name = document.getElementById('custName')?.value.trim() || '';
  const phone = document.getElementById('custPhone')?.value.trim() || '';
  const phoneDigits = phone.replace(/\D/g, '');
  const service = document.getElementById('custService')?.value || '';
  const address = document.getElementById('custAddress')?.value.trim() || '';
  const msg = document.getElementById('custMsg')?.value.trim() || '';

  if (name.length < 2 || phoneDigits.length < 6) {
    updateAppointmentSubmitState();
    alert('অনুগ্রহ করে রোগীর পূর্ণ নাম এবং সঠিক মোবাইল নম্বর দিন।');
    return;
  }

  const booking = {
    name,
    phone,
    service: service || 'নির্বাচন করা হয়নি',
    address: address || 'দেওয়া হয়নি',
    msg,
    createdAt: new Date().toISOString()
  };

  const my = JSON.parse(localStorage.getItem('hundred_my_bookings') || '[]');
  const all = JSON.parse(localStorage.getItem('hundred_all_bookings') || '[]');
  my.unshift(booking);
  all.unshift(booking);
  localStorage.setItem('hundred_my_bookings', JSON.stringify(my));
  localStorage.setItem('hundred_all_bookings', JSON.stringify(all));

  if (c.admin.googleSheetWebAppUrl) {
    fetch(c.admin.googleSheetWebAppUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking)
    }).catch(console.error);
  }

  const waLines = [
    'নতুন অ্যাপয়েন্টমেন্টের অনুরোধ:',
    `রোগীর নাম: ${name}`,
    `মোবাইল নম্বর: ${phone}`
  ];
  if (service) waLines.push(`চিকিৎসা/সেবা: ${service}`);
  if (address) waLines.push(`ঠিকানা: ${address}`);
  if (msg) waLines.push(`সমস্যার বিবরণ: ${msg}`);

  const status = document.getElementById('bookingStatus');
  if (status) status.innerText = '✅ অ্যাপয়েন্টমেন্টের তথ্য WhatsApp-এ পাঠানো হচ্ছে';
  const waUrl = `https://wa.me/${c.contact.whatsapp}?text=${encodeURIComponent(waLines.join('\n'))}`;
  const win = window.open(waUrl, '_blank');
  if (!win) window.location.href = waUrl;
}

function initPixel() {
  const c = getActiveContent();
  const box = document.getElementById('pixel-container');
  if (box && c.admin.pixelCode) box.innerHTML = c.admin.pixelCode;
}

function openVisitorBookingsModal() {
  const list = JSON.parse(localStorage.getItem('hundred_my_bookings') || '[]');
  alert(
    list.length
      ? '📋 আপনার অ্যাপয়েন্টমেন্ট:\n' + list.map((x) => `${x.name} (${x.phone}) — ${x.service || ''}`).join('\n')
      : 'কোনো অ্যাপয়েন্টমেন্ট নেই'
  );
}

function toggleMobileMenu() {
  const nav = document.getElementById('sec-navbar');
  const btn = document.getElementById('mobileMenuButton');
  const open = nav?.classList.toggle('mobile-menu-open');
  if (btn) btn.setAttribute('aria-expanded', String(Boolean(open)));
}

function closeMobileMenu() {
  const nav = document.getElementById('sec-navbar');
  const btn = document.getElementById('mobileMenuButton');
  nav?.classList.remove('mobile-menu-open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

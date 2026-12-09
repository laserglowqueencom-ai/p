window.isAdminModeActive = false;
window.isLiveVisualEditActive = false;
window.isHideShowModeActive = false;
let cachedProjectDirHandle = null;

const SECTION_LABELS = {
  'sec-topbar': 'টপবার নোটিশ',
  'sec-navbar': 'নেভিগেশন বার',
  'sec-banner': 'ক্লিনিক ব্যানার',
  'sec-cats': 'ক্যাটাগরি ফিল্টার',
  'sec-services': 'চিকিৎসা সেবা ও মূল্য',
  'sec-about': 'ক্লিনিক পরিচিতি',
  'sec-reviews': 'রোগীর অভিজ্ঞতা',
  'sec-map': 'চেম্বারের ঠিকানা',
  'sec-appointment': 'অ্যাপয়েন্টমেন্ট ও যোগাযোগ',
  'sec-footer': 'ফুটার সেকশন'
};

const ALL_SECTION_IDS = Object.keys(SECTION_LABELS);

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
  const trigger = document.getElementById('footerAdminTrigger');
  if (trigger) {
    trigger.addEventListener('dblclick', () => {
      if (window.isLiveVisualEditActive) return;
      const c = getActiveContent();
      const p = prompt('অ্যাডমিন পাসওয়ার্ড দিন');
      if (p === c.admin.password) enableAdminMode();
      else if (p !== null) alert('পাসওয়ার্ড সঠিক নয়');
    });
  }
});

function enableAdminMode() {
  if (document.getElementById('adminMasterBar')) return;
  window.isAdminModeActive = true;
  const bar = document.createElement('div');
  bar.id = 'adminMasterBar';
  bar.className = 'admin-top-bar';
  bar.innerHTML = `
    <div>🔒 <strong>ক্লিনিক অ্যাডমিন প্যানেল</strong></div>
    <div class="admin-bar-actions">
      <button type="button" id="btnToggleTextEdit" class="admin-btn" onclick="toggleLiveTextEdit()"><i class="fas fa-pen"></i> লেখা এডিট</button>
      <button type="button" class="admin-btn" onclick="openAllTextsEditorModal()"><i class="fas fa-font"></i> সব লেখা</button>
      <button type="button" id="btnToggleHideShow" class="admin-btn" onclick="toggleVisualHideShowMode()"><i class="fas fa-eye"></i> হাইড / শো</button>
      <button type="button" class="admin-btn" onclick="openSvgLogoModal()"><i class="fas fa-palette"></i> SVG লোগো</button>
      <button type="button" class="admin-btn blue" onclick="openMessageSettingsModal()"><i class="fas fa-comments"></i> মেসেজ সেটিংস</button>
      <button type="button" class="admin-btn" onclick="openAddServiceModal()"><i class="fas fa-plus"></i> সেবা যোগ</button>
      <button type="button" class="admin-btn" onclick="openServiceManagerModal()"><i class="fas fa-tools"></i> সেবাসমূহ</button>
      <button type="button" class="admin-btn" onclick="openContactSettingsModal()"><i class="fas fa-cog"></i> চেম্বার</button>
      <button type="button" class="admin-btn" onclick="openBookingsListModal()"><i class="fas fa-list"></i> বুকিং</button>
      <button type="button" class="admin-btn green" onclick="saveAllProjectChanges()"><i class="fas fa-save"></i> সেভ</button>
    </div>
  `;
  document.body.prepend(bar);
  document.body.style.paddingTop = `${bar.offsetHeight + 4}px`;
  const plusBtn = document.getElementById('adminHeaderPlusBtn');
  if (plusBtn) plusBtn.style.display = 'inline-flex';
  attachAdminSectionControls();
  setupLiveEditClickBlocker();
}

function persistContent(c, { rerender = true } = {}) {
  localStorage.setItem('SITE_CONTENT_CUSTOM', JSON.stringify(c));
  localStorage.removeItem('hundred_site_content');
  if (c.sectionOrder && c.sectionOrder.length) {
    localStorage.setItem('hundred_section_order', JSON.stringify(c.sectionOrder));
  }
  if (c.sectionVisibility) {
    localStorage.setItem('hundred_section_vis', JSON.stringify(c.sectionVisibility));
  }
  if (rerender) {
    applySectionOrderAndVisibility();
    initContent();
    renderCategories();
    const activeCat = document.querySelector('.cpill.active')?.dataset.category || 'all';
    renderServices(activeCat);
    if (typeof window.refreshMediaPaths === 'function') window.refreshMediaPaths();
    if (typeof window.applyChatSettings === 'function') window.applyChatSettings();
    attachAdminSectionControls();
    window.refreshAdminVisualOverlays();
    if (window.isLiveVisualEditActive) applyLiveTextEditAttributes();
  }
}

function saveContent(c) {
  persistContent(c, { rerender: true });
}

function showModal(title, body) {
  document.getElementById('adminDynamicModal')?.remove();
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="admin-modal-overlay" id="adminDynamicModal">
      <div class="admin-modal-box">
        <div class="admin-modal-head">
          <h3>${title}</h3>
          <button type="button" class="admin-modal-close" onclick="this.closest('.admin-modal-overlay').remove()">×</button>
        </div>
        ${body}
      </div>
    </div>`
  );
}

/* ---------------- Section Up / Down & Section Hide/Show Controls ---------------- */
function attachAdminSectionControls() {
  if (!window.isAdminModeActive) return;
  ALL_SECTION_IDS.forEach((secId) => {
    const sec = document.getElementById(secId);
    if (!sec) return;
    sec.querySelector(':scope > .admin-sec-controls')?.remove();
    const c = getActiveContent();
    const isHidden = c.sectionVisibility?.[secId] === false;
    const isSortable = sec.classList.contains('sortable-section');
    const bar = document.createElement('div');
    bar.className = 'admin-sec-controls';
    const label = sec.getAttribute('data-sec-name') || SECTION_LABELS[secId] || secId;
    bar.innerHTML = `
      <span class="sec-badge-name">${escapeHtml(label)}</span>
      ${isSortable ? `<button type="button" class="admin-ctrl-btn" title="উপরে নিন" onclick="moveSection('${secId}', -1)">▲</button>
      <button type="button" class="admin-ctrl-btn" title="নিচে নামান" onclick="moveSection('${secId}', 1)">▼</button>` : ''}
      <button type="button" class="admin-ctrl-btn ${isHidden ? 'is-hidden-state' : ''}" title="${isHidden ? 'দেখান' : 'লুকান'}" onclick="toggleSectionVisibility('${secId}')">
        <i class="fas ${isHidden ? 'fa-eye-slash' : 'fa-eye'}"></i>
      </button>
    `;
    if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
    sec.appendChild(bar);
  });
}

function moveSection(secId, dir) {
  const wrapper = document.getElementById('main-sections-wrapper');
  const el = document.getElementById(secId);
  if (!wrapper || !el || el.parentElement !== wrapper) return;
  const siblings = Array.from(wrapper.children).filter((ch) => ch.classList.contains('sortable-section'));
  const idx = siblings.indexOf(el);
  const targetIdx = idx + dir;
  if (idx < 0 || targetIdx < 0 || targetIdx >= siblings.length) return;
  if (dir < 0) {
    wrapper.insertBefore(el, siblings[targetIdx]);
  } else {
    wrapper.insertBefore(el, siblings[targetIdx].nextSibling);
  }
  const newOrder = Array.from(wrapper.children)
    .filter((ch) => ch.id)
    .map((ch) => ch.id);
  const c = getActiveContent();
  c.sectionOrder = newOrder;
  persistContent(c, { rerender: false });
  localStorage.setItem('hundred_section_order', JSON.stringify(newOrder));
  attachAdminSectionControls();
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function toggleSectionVisibility(secId) {
  const c = getActiveContent();
  c.sectionVisibility = c.sectionVisibility || {};
  const currentlyHidden = c.sectionVisibility[secId] === false;
  c.sectionVisibility[secId] = currentlyHidden ? true : false;
  persistContent(c, { rerender: true });
}

/* ---------------- Visual Hide / Show Eye Icons Mode ---------------- */
function toggleVisualHideShowMode() {
  window.isHideShowModeActive = !window.isHideShowModeActive;
  document.getElementById('btnToggleHideShow')?.classList.toggle('active', window.isHideShowModeActive);
  document.body.classList.toggle('admin-pause-marquee', window.isHideShowModeActive || window.isLiveVisualEditActive);
  applySectionOrderAndVisibility();
  initContent();
  renderCategories();
  const activeCat = document.querySelector('.cpill.active')?.dataset.category || 'all';
  renderServices(activeCat);
  if (typeof window.refreshMediaPaths === 'function') window.refreshMediaPaths();
  attachAdminSectionControls();
  window.refreshAdminVisualOverlays();
}

function createEyeBadge(isHidden, title, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `admin-eye-badge${isHidden ? ' is-hidden-state' : ''}`;
  btn.title = title;
  btn.innerHTML = `<i class="fas ${isHidden ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onClick();
  });
  return btn;
}

window.refreshAdminVisualOverlays = function refreshAdminVisualOverlays() {
  document.querySelectorAll('.admin-eye-badge').forEach((b) => b.remove());
  if (!window.isHideShowModeActive) return;

  const c = getActiveContent();

  // 1. Banner slides / photos
  document.querySelectorAll('#bannerSliderTrack .banner-slide').forEach((slide) => {
    const idx = Number(slide.dataset.bannerIndex);
    const isHidden = Boolean(c.hiddenElements?.banners?.[idx]);
    slide.appendChild(
      createEyeBadge(isHidden, isHidden ? 'ব্যানার ছবি দেখান' : 'ব্যানার ছবি লুকান', () => {
        const next = getActiveContent();
        next.hiddenElements.banners[idx] = !next.hiddenElements.banners[idx];
        persistContent(next, { rerender: true });
      })
    );
  });

  // 2. Category pills & sliding service pills (first group only)
  document.querySelectorAll('#categoryRow .cpill[data-category]').forEach((pill) => {
    if (pill.closest('[aria-hidden="true"]')) return;
    const catId = pill.dataset.category;
    const isHidden = Boolean(c.hiddenElements?.categories?.[catId]);
    pill.appendChild(
      createEyeBadge(isHidden, isHidden ? 'ক্যাটাগরি দেখান' : 'ক্যাটাগরি লুকান', () => {
        const next = getActiveContent();
        next.hiddenElements.categories[catId] = !next.hiddenElements.categories[catId];
        persistContent(next, { rerender: true });
      })
    );
  });

  document.querySelectorAll('#categoryRow .cpill-service[data-service-filter]').forEach((pill) => {
    if (pill.closest('[aria-hidden="true"]')) return;
    const svcId = Number(pill.dataset.serviceFilter);
    const svc = c.services.find((s) => Number(s.id) === svcId);
    const isHidden = Boolean(svc?.hidden);
    pill.appendChild(
      createEyeBadge(isHidden, isHidden ? 'সার্ভিস বাটন দেখান' : 'সার্ভিস বাটন লুকান', () => {
        const next = getActiveContent();
        const target = next.services.find((s) => Number(s.id) === svcId);
        if (target) target.hidden = !target.hidden;
        persistContent(next, { rerender: true });
      })
    );
  });

  // 3. Service cards AND their photos individually
  document.querySelectorAll('#sg .sc').forEach((card) => {
    const svcId = Number(card.dataset.serviceId);
    const svc = c.services.find((s) => Number(s.id) === svcId);
    const isSvcHidden = Boolean(svc?.hidden);
    card.appendChild(
      createEyeBadge(isSvcHidden, isSvcHidden ? 'সেবা কার্ড দেখান' : 'সেবা কার্ড লুকান', () => {
        const next = getActiveContent();
        const target = next.services.find((s) => Number(s.id) === svcId);
        if (target) target.hidden = !target.hidden;
        persistContent(next, { rerender: true });
      })
    );

    const imgWrap = card.querySelector('.sc-img-wrap');
    if (imgWrap) {
      const isPhotoHidden = Boolean(c.hiddenElements?.servicePhotos?.[svcId]);
      const photoBadge = createEyeBadge(
        isPhotoHidden,
        isPhotoHidden ? 'সার্ভিস ছবি দেখান' : 'সার্ভিস ছবি লুকান',
        () => {
          const next = getActiveContent();
          next.hiddenElements.servicePhotos[svcId] = !next.hiddenElements.servicePhotos[svcId];
          persistContent(next, { rerender: true });
        }
      );
      photoBadge.style.left = 'auto';
      photoBadge.style.right = '8px';
      imgWrap.appendChild(photoBadge);
    }
  });

  // 4. Intro highlight box
  const introBox = document.querySelector('#sec-about .video-container');
  if (introBox) {
    const introHidden = Boolean(c.hiddenElements?.introHighlight);
    introBox.appendChild(
      createEyeBadge(introHidden, introHidden ? 'পরিচিতি বক্স দেখান' : 'পরিচিতি বক্স লুকান', () => {
        const next = getActiveContent();
        next.hiddenElements.introHighlight = !next.hiddenElements.introHighlight;
        persistContent(next, { rerender: true });
      })
    );
  }

  // 5. Clinic features
  document.querySelectorAll('#aboutFeatures .cf').forEach((cf) => {
    const idx = Number(cf.dataset.featureIdx);
    const isHidden = Boolean(c.hiddenElements?.aboutFeatures?.[idx]);
    cf.appendChild(
      createEyeBadge(isHidden, isHidden ? 'বৈশিষ্ট্য দেখান' : 'বৈশিষ্ট্য লুকান', () => {
        const next = getActiveContent();
        next.hiddenElements.aboutFeatures[idx] = !next.hiddenElements.aboutFeatures[idx];
        persistContent(next, { rerender: true });
      })
    );
  });

  // 6. Reviews
  document.querySelectorAll('#reviewsGrid .rc').forEach((rc) => {
    const idx = Number(rc.dataset.reviewIdx);
    const isHidden = Boolean(c.hiddenElements?.reviews?.[idx]);
    rc.appendChild(
      createEyeBadge(isHidden, isHidden ? 'রিভিউ দেখান' : 'রিভিউ লুকান', () => {
        const next = getActiveContent();
        next.hiddenElements.reviews[idx] = !next.hiddenElements.reviews[idx];
        persistContent(next, { rerender: true });
      })
    );
  });

  // 7. Map card
  const mapCard = document.querySelector('#sec-map .map-card');
  if (mapCard) {
    const mapHidden = Boolean(c.hiddenElements?.mapCard);
    mapCard.appendChild(
      createEyeBadge(mapHidden, mapHidden ? 'ম্যাপ দেখান' : 'ম্যাপ লুকান', () => {
        const next = getActiveContent();
        next.hiddenElements.mapCard = !next.hiddenElements.mapCard;
        persistContent(next, { rerender: true });
      })
    );
  }
};

/* ---------------- Live Graphical Text Editing ---------------- */
let clickBlockerAttached = false;
function setupLiveEditClickBlocker() {
  if (clickBlockerAttached) return;
  clickBlockerAttached = true;
  document.addEventListener(
    'click',
    (e) => {
      if (!window.isLiveVisualEditActive) return;
      if (e.target.closest('#adminMasterBar, #adminDynamicModal, .admin-sec-controls, .admin-eye-badge')) return;
      const linkOrBtn = e.target.closest('a, button[type="submit"], .sc-book, .cpill');
      if (linkOrBtn) e.preventDefault();
    },
    true
  );
}

function toggleLiveTextEdit() {
  window.isLiveVisualEditActive = !window.isLiveVisualEditActive;
  document.getElementById('btnToggleTextEdit')?.classList.toggle('active', window.isLiveVisualEditActive);
  document.body.classList.toggle('admin-pause-marquee', window.isHideShowModeActive || window.isLiveVisualEditActive);
  if (window.isLiveVisualEditActive) {
    applyLiveTextEditAttributes();
    alert('✏️ লাইভ লেখা এডিট মোড চালু হয়েছে! এখন পেজের যেকোনো লেখার ওপর ক্লিক করে সরাসরি পরিবর্তন করতে পারবেন। শেষ হলে "সেভ" বাটনে ক্লিক করুন।');
  } else {
    document.querySelectorAll('.admin-editable-active').forEach((el) => {
      el.removeAttribute('contenteditable');
      el.classList.remove('admin-editable-active');
    });
    persistContent(getActiveContent(), { rerender: true });
  }
}

function makeEditable(el, onSave) {
  if (!el || el.closest('.admin-sec-controls, #adminMasterBar, #adminDynamicModal')) return;
  el.setAttribute('contenteditable', 'true');
  el.classList.add('admin-editable-active');
  if (el.dataset.liveBound) return;
  el.dataset.liveBound = '1';
  const handler = () => {
    const c = getActiveContent();
    onSave(c, el.innerText.trim());
    persistContent(c, { rerender: false });
  };
  el.addEventListener('input', handler);
  el.addEventListener('blur', handler);
}

function applyLiveTextEditAttributes() {
  if (!window.isLiveVisualEditActive) return;

  makeEditable(document.getElementById('topbarText'), (c, val) => { c.topbar.text = val; });
  makeEditable(document.getElementById('topbarBtn'), (c, val) => { c.topbar.btnText = val; });

  const brandP = document.querySelector('.brand-name-primary');
  const brandS = document.querySelector('.brand-name-secondary');
  const syncBrand = (c) => {
    const p = document.querySelector('.brand-name-primary')?.innerText.trim() || '';
    const s = document.querySelector('.brand-name-secondary')?.innerText.trim() || '';
    c.brandName = s ? `${p} | ${s}` : p;
    const footBrand = document.getElementById('footBrandName');
    if (footBrand) footBrand.innerText = c.brandName;
  };
  makeEditable(brandP, syncBrand);
  makeEditable(brandS, syncBrand);

  makeEditable(document.getElementById('footBrandName'), (c, val) => { c.brandName = val; });

  document.querySelectorAll('#mainNavLinks a').forEach((a, idx) => {
    makeEditable(a, (c, val) => {
      if (c.navMenu[idx]) c.navMenu[idx].name = val;
    });
  });

  document.querySelectorAll('#categoryRow .cpill-label').forEach((span) => {
    const catId = span.closest('.cpill')?.dataset.category;
    makeEditable(span, (c, val) => {
      const cat = c.categories.find((x) => x.id === catId);
      if (cat) cat.name = val;
    });
  });

  document.querySelectorAll('#sg .sc').forEach((card) => {
    const svcId = Number(card.dataset.serviceId);
    makeEditable(card.querySelector('h3'), (c, val) => {
      const s = c.services.find((x) => Number(x.id) === svcId);
      if (s) s.name = val;
    });
    makeEditable(card.querySelector('.sc-desc'), (c, val) => {
      const s = c.services.find((x) => Number(x.id) === svcId);
      if (s) s.desc = val;
    });
    makeEditable(card.querySelector('.sc-price'), (c, val) => {
      const s = c.services.find((x) => Number(x.id) === svcId);
      if (s) s.price = val;
    });
    makeEditable(card.querySelector('.sc-book'), (c, val) => {
      c.customTexts['service.bookBtn'] = val;
    });
  });

  makeEditable(document.getElementById('aboutTag'), (c, val) => { c.about.tag = val; });
  makeEditable(document.getElementById('aboutTitle'), (c, val) => { c.about.title = val; });
  makeEditable(document.getElementById('aboutDesc'), (c, val) => { c.about.desc = val; });

  document.querySelectorAll('#aboutFeatures .cf').forEach((cf) => {
    const idx = Number(cf.dataset.featureIdx);
    makeEditable(cf.querySelector('h4'), (c, val) => {
      if (c.about.features[idx]) c.about.features[idx].title = val;
    });
    makeEditable(cf.querySelector('p'), (c, val) => {
      if (c.about.features[idx]) c.about.features[idx].desc = val;
    });
  });

  document.querySelectorAll('#reviewsGrid .rc').forEach((rc) => {
    const idx = Number(rc.dataset.reviewIdx);
    makeEditable(rc.querySelector('.rc-text'), (c, val) => {
      if (c.reviews[idx]) c.reviews[idx].text = val.replace(/^"|"$/g, '');
    });
    makeEditable(rc.querySelector('.rc-stars'), (c, val) => {
      if (c.reviews[idx]) c.reviews[idx].stars = val;
    });
  });

  makeEditable(document.getElementById('infoPhone'), (c, val) => { c.contact.phone = val; });
  makeEditable(document.getElementById('infoWa'), (c, val) => { c.contact.whatsapp = val; });
  makeEditable(document.getElementById('infoAddress'), (c, val) => { c.contact.address = val; });

  document.querySelectorAll('[data-text-key]').forEach((el) => {
    const key = el.getAttribute('data-text-key');
    if (key === 'topbar.text' || key === 'topbar.btnText' || key.startsWith('about.tag') || key === 'about.title' || key === 'about.desc') return;
    const target = el.tagName === 'LI' && el.querySelector('span') ? el.querySelector('span') : el;
    makeEditable(target, (c, val) => {
      c.customTexts = c.customTexts || {};
      c.customTexts[key] = val;
      if (key === 'chat.welcomeMsg' && c.chatSettings) c.chatSettings.welcomeMessage = val;
    });
  });
}

/* ---------------- Structured All-Texts Editor Modal ---------------- */
function openAllTextsEditorModal() {
  const c = getActiveContent();
  const keys = [
    ['servicesSection.tag', 'সেবা সেকশন ট্যাগ'],
    ['servicesSection.title', 'সেবা সেকশন শিরোনাম'],
    ['servicesSection.desc', 'সেবা সেকশন বিবরণ'],
    ['about.highlightTitle', 'পরিচিতি হাইলাইট শিরোনাম'],
    ['about.highlightDesc', 'পরিচিতি হাইলাইট বিবরণ'],
    ['about.highlightItem1', 'পরিচিতি পয়েন্ট ১'],
    ['about.highlightItem2', 'পরিচিতি পয়েন্ট ২'],
    ['about.highlightItem3', 'পরিচিতি পয়েন্ট ৩'],
    ['reviewsSection.tag', 'রিভিউ সেকশন ট্যাগ'],
    ['reviewsSection.title', 'রিভিউ সেকশন শিরোনাম'],
    ['mapSection.tag', 'ম্যাপ সেকশন ট্যাগ'],
    ['mapSection.title', 'ম্যাপ সেকশন শিরোনাম'],
    ['mapSection.directionText', 'দিকনির্দেশনা বাটন লেখা'],
    ['apptSection.tag', 'অ্যাপয়েন্টমেন্ট ট্যাগ'],
    ['apptSection.title', 'অ্যাপয়েন্টমেন্ট শিরোনাম'],
    ['apptSection.desc', 'অ্যাপয়েন্টমেন্ট বিবরণ'],
    ['apptSection.formTitle', 'ফরম শিরোনাম'],
    ['apptSection.submitText', 'অ্যাপয়েন্টমেন্ট বাটন লেখা'],
    ['footer.desc', 'ফুটার বিবরণ'],
    ['footer.contactTitle', 'ফুটার যোগাযোগ শিরোনাম'],
    ['footer.copyright', 'ফুটার কপিরাইট লেখা'],
    ['chat.launcherText', 'চ্যাট লঞ্চার বাটন'],
    ['chat.agentTitle', 'চ্যাট এজেন্ট শিরোনাম'],
    ['chat.welcomeMsg', 'চ্যাট স্বাগতম মেসেজ']
  ];

  const getCurrentVal = (key) => {
    if (c.customTexts?.[key] !== undefined) return c.customTexts[key];
    const el = document.querySelector(`[data-text-key="${key}"]`);
    if (!el) return '';
    return (el.tagName === 'LI' && el.querySelector('span') ? el.querySelector('span').innerText : el.innerText).trim();
  };

  showModal(
    '📝 ওয়েবসাইটের সকল লেখা এডিট করুন',
    `
      <div class="admin-row"><span>টপবার লেখা:</span><input id="txt-topbar-text" value="${escapeHtml(c.topbar.text)}"></div>
      <div class="admin-row"><span>টপবার বাটন:</span><input id="txt-topbar-btn" value="${escapeHtml(c.topbar.btnText)}"></div>
      <div class="admin-row"><span>ব্র্যান্ড নাম:</span><input id="txt-brand-name" value="${escapeHtml(c.brandName)}"></div>
      <div class="admin-row"><span>আমাদের সম্পর্কে ট্যাগ:</span><input id="txt-about-tag" value="${escapeHtml(c.about.tag)}"></div>
      <div class="admin-row"><span>আমাদের সম্পর্কে শিরোনাম:</span><input id="txt-about-title" value="${escapeHtml(c.about.title)}"></div>
      <div class="admin-row"><span>আমাদের সম্পর্কে বিবরণ:</span><textarea id="txt-about-desc">${escapeHtml(c.about.desc)}</textarea></div>
      ${keys
        .map(
          ([k, label]) =>
            `<div class="admin-row"><span>${label}:</span><input data-txt-key="${k}" value="${escapeHtml(getCurrentVal(k))}"></div>`
        )
        .join('')}
      <h4 style="margin:14px 0 8px">রিভিউসমূহ এডিট</h4>
      ${c.reviews
        .map(
          (r, i) => `
          <div class="admin-row">
            <span>রিভিউ ${i + 1} (${escapeHtml(r.name)}):</span>
            <textarea id="txt-rev-text-${i}">${escapeHtml(r.text)}</textarea>
            <input id="txt-rev-name-${i}" value="${escapeHtml(r.name)}" placeholder="নাম" style="margin-bottom:4px">
          </div>`
        )
        .join('')}
      <button type="button" class="admin-btn green" onclick="saveAllTextsEditorModal()">সকল লেখা সংরক্ষণ করুন</button>
    `
  );
}

function saveAllTextsEditorModal() {
  const c = getActiveContent();
  c.topbar.text = document.getElementById('txt-topbar-text').value;
  c.topbar.btnText = document.getElementById('txt-topbar-btn').value;
  c.brandName = document.getElementById('txt-brand-name').value;
  c.about.tag = document.getElementById('txt-about-tag').value;
  c.about.title = document.getElementById('txt-about-title').value;
  c.about.desc = document.getElementById('txt-about-desc').value;
  c.customTexts = c.customTexts || {};
  document.querySelectorAll('[data-txt-key]').forEach((inp) => {
    c.customTexts[inp.dataset.txtKey] = inp.value;
  });
  if (c.customTexts['chat.welcomeMsg'] && c.chatSettings) {
    c.chatSettings.welcomeMessage = c.customTexts['chat.welcomeMsg'];
  }
  c.reviews.forEach((r, i) => {
    const tEl = document.getElementById(`txt-rev-text-${i}`);
    const nEl = document.getElementById(`txt-rev-name-${i}`);
    if (tEl) r.text = tEl.value;
    if (nEl) r.name = nEl.value;
  });
  persistContent(c, { rerender: true });
  document.getElementById('adminDynamicModal')?.remove();
  alert('✅ সকল লেখা সফলভাবে আপডেট হয়েছে!');
}

/* ---------------- SVG Logo Manager ---------------- */
function openSvgLogoModal() {
  const c = getActiveContent();
  const currentLogo = c.logoSvgCustom || MEDIA_PATHS.logo.svg || SITE_MEDIA.logoSvg || '';
  showModal(
    '🎨 SVG লোগো পরিবর্তন ও আপলোড',
    `
      <p style="margin-top:0;color:#555;font-size:13px">এখানে ক্লিনিকের নতুন SVG লোগো আপলোড করুন, অথবা সরাসরি <code>&lt;svg&gt;...&lt;/svg&gt;</code> কোড কিংবা SVG ফাইলের URL পেস্ট করুন।</p>
      <div class="svg-preview-box" id="svgLogoPreviewBox">
        ${currentLogo ? `<img src="${escapeHtml(currentLogo)}" alt="Current SVG Logo"/>` : '<span>কোনো লোগো নেই</span>'}
      </div>
      <div class="admin-row">
        <span>SVG ফাইল আপলোড (.svg / .png):</span>
        <input type="file" id="svgLogoFileInput" accept=".svg,image/svg+xml,image/png,image/webp" onchange="handleSvgLogoFileSelect(event)">
      </div>
      <div class="admin-row">
        <span>SVG কোড বা URL:</span>
        <textarea id="svgLogoCodeInput" rows="5" placeholder="<svg xmlns='http://www.w3.org/2000/svg' ...>...</svg> অথবা https://...">${escapeHtml(currentLogo)}</textarea>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="admin-btn green" onclick="saveSvgLogoSettings()">SVG লোগো সংরক্ষণ করুন</button>
        <button type="button" class="admin-btn danger" onclick="resetSvgLogoSettings()">ডিফল্ট লোগোতে ফিরুন</button>
      </div>
    `
  );
}

function handleSvgLogoFileSelect(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    reader.onload = () => {
      const svgText = String(reader.result || '').trim();
      const input = document.getElementById('svgLogoCodeInput');
      if (input) input.value = svgText;
      const box = document.getElementById('svgLogoPreviewBox');
      if (box) box.innerHTML = svgText;
    };
    reader.readAsText(file);
  } else {
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const input = document.getElementById('svgLogoCodeInput');
      if (input) input.value = dataUrl;
      const box = document.getElementById('svgLogoPreviewBox');
      if (box) box.innerHTML = `<img src="${escapeHtml(dataUrl)}" alt="Logo preview"/>`;
    };
    reader.readAsDataURL(file);
  }
}

function saveSvgLogoSettings() {
  const raw = document.getElementById('svgLogoCodeInput')?.value.trim() || '';
  let formatted = raw;
  if (raw.startsWith('<svg')) {
    formatted = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw)}`;
  }
  const c = getActiveContent();
  c.logoSvgCustom = formatted;
  if (typeof MEDIA_PATHS !== 'undefined') MEDIA_PATHS.logo.svg = formatted;
  const media = getActiveMedia();
  media.customLogoSvg = formatted;
  localStorage.setItem('hundred_site_media', JSON.stringify(media));
  persistContent(c, { rerender: true });
  document.getElementById('adminDynamicModal')?.remove();
  alert('✅ SVG লোগো আপডেট হয়েছে!');
}

function resetSvgLogoSettings() {
  const c = getActiveContent();
  c.logoSvgCustom = '';
  if (typeof MEDIA_PATHS !== 'undefined') MEDIA_PATHS.logo.svg = '';
  const media = getActiveMedia();
  delete media.customLogoSvg;
  localStorage.setItem('hundred_site_media', JSON.stringify(media));
  persistContent(c, { rerender: true });
  document.getElementById('adminDynamicModal')?.remove();
}

/* ---------------- Message Settings & Multi-Platform Connector ---------------- */
function openMessageSettingsModal() {
  const c = getActiveContent();
  const cs = c.chatSettings || {};
  showModal(
    '💬 মেসেজ সেটিংস ও লাইভ চ্যাট কানেক্টর',
    `
      <p style="margin-top:0;font-size:13px;color:#444">
        যেকোনো জায়গা থেকে ভিজিটরের <strong>ইউনিক আইডি</strong> দেখে মেসেজ, ফাইল, অডিও ও ভিডিও আদান-প্রদান করতে নিচের যেকোনো প্ল্যাটফর্মের লিংক/আইডি যুক্ত করুন।
        খালি রাখলে ডিফল্ট ৫ সেকেন্ড পর অটো-পপআপ সার্ভিস মেসেজ চালু থাকবে।
      </p>

      <div class="msg-platform-card">
        <h4>⏱️ অটো-পপআপ ও স্বাগতম মেসেজ</h4>
        <small>পেজ লোড হওয়ার কত সেকেন্ড পর চ্যাটবক্স চালু হবে (ডিফল্ট: ৫ সেকেন্ড) এবং কী মেসেজ দেখাবে:</small>
        <div class="admin-row"><span>সময় (সেকেন্ড):</span><input type="number" min="1" max="120" id="ms-delay" value="${escapeHtml(cs.autoOpenDelaySec ?? 5)}"></div>
        <div class="admin-row"><span>স্বাগতম মেসেজ:</span><textarea id="ms-welcome" rows="2">${escapeHtml(cs.welcomeMessage || '')}</textarea></div>
        <div class="admin-row"><span>অ্যাডমিন ইনস্ট্যান্ট মেসেজ (ভিজিটর বক্স কাটলেও রি-ওপেন/শো হবে):</span><textarea id="ms-proactive" rows="2" placeholder="যেমন: হ্যালো! আমাদের আজকের অফার সম্পর্কে জানতে চাইলে রিপ্লাই দিন...">${escapeHtml(cs.proactiveMessage || '')}</textarea></div>
      </div>

      <div class="msg-platform-card">
        <h4>1. Tawk.to (সবচেয়ে সেরা ফ্রি লাইভ চ্যাট — ভিজিটর আইডি + ফাইল + মোবাইল অ্যাপ)</h4>
        <small>tawk.to-তে ফ্রি অ্যাকাউন্ট খুলে Direct Chat Link বা Embed Script URL দিন (যেমন: <code>https://embed.tawk.to/PROPERTY_ID/WIDGET_ID</code> বা <code>https://tawk.to/chat/...</code>)। এতে ভিজিটর সাইটে এলেই আপনি ড্যাশবোর্ড/অ্যাপ থেকে তাকে মেসেজ ও ফাইল পাঠাতে পারবেন।</small>
        <input id="ms-tawk" placeholder="https://embed.tawk.to/... অথবা https://tawk.to/chat/..." value="${escapeHtml(cs.tawkUrl || '')}">
      </div>

      <div class="msg-platform-card">
        <h4>2. Crisp.chat (লাইভ চ্যাট + অডিও/ভিডিও কল + ফাইল শেয়ারিং)</h4>
        <small>crisp.chat থেকে পাওয়া Website ID অথবা Crisp Chat URL দিন।</small>
        <input id="ms-crisp" placeholder="Crisp Website ID (যেমন: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)" value="${escapeHtml(cs.crispId || '')}">
      </div>

      <div class="msg-platform-card">
        <h4>3. Tidio / Chatwoot (মাল্টি-চ্যানেল চ্যাট ও ফাইল আদান-প্রদান)</h4>
        <small>Tidio script URL (<code>//code.tidio.co/....js</code>) অথবা Chatwoot Web Widget URL দিন।</small>
        <input id="ms-tidio" placeholder="Tidio Script URL..." value="${escapeHtml(cs.tidioScriptOrUrl || '')}" style="margin-bottom:6px">
        <input id="ms-chatwoot" placeholder="Chatwoot Base URL / Token..." value="${escapeHtml(cs.chatwootUrl || '')}">
      </div>

      <div class="msg-platform-card">
        <h4>4. Jitsi Meet / লাইভ ভিডিও ও অডিও কল রুম</h4>
        <small>সরাসরি ওয়েবসাইটের ভেতরে বা নতুন ট্যাবে ভিডিও ও অডিও কল করতে Jitsi Meet রুম লিংক দিন (যেমন: <code>https://meet.jit.si/LaserGlowQueenCare</code>)।</small>
        <input id="ms-jitsi" placeholder="https://meet.jit.si/YourClinicRoom" value="${escapeHtml(cs.jitsiRoomUrl || '')}">
      </div>

      <div class="msg-platform-card">
        <h4>5. WhatsApp / Messenger / Telegram (মেসেজ, অডিও, ভিডিও ও ফাইল)</h4>
        <small>চ্যাটবক্সের ওপর সরাসরি কানেক্ট বাটন দেখাবে।</small>
        <input id="ms-wa" placeholder="WhatsApp Link (যেমন: https://wa.me/8801913147248)" value="${escapeHtml(cs.whatsappLink || '')}" style="margin-bottom:6px">
        <input id="ms-fb" placeholder="Messenger Link (যেমন: https://m.me/yourpage)" value="${escapeHtml(cs.messengerLink || '')}" style="margin-bottom:6px">
        <input id="ms-tg" placeholder="Telegram Link (যেমন: https://t.me/yourusername)" value="${escapeHtml(cs.telegramLink || '')}">
      </div>

      <div class="msg-platform-card">
        <h4>6. কাস্টম চ্যাট / ওয়েবসাইট লিংক ও Webhook (যেকোনো বাহ্যিক মাধ্যম)</h4>
        <small>অন্য যেকোনো ওয়েবসাইটের লাইভ চ্যাট এম্বেড লিংক বা Webhook/Google Apps Script URL যুক্ত করলে ভিজিটরের মেসেজ ও ভিজিটর আইডি সরাসরি সেখানে চলে যাবে।</small>
        <input id="ms-custom-embed" placeholder="Custom Chat Embed / Iframe URL (https://...)" value="${escapeHtml(cs.customChatEmbedUrl || '')}" style="margin-bottom:6px">
        <input id="ms-webhook" placeholder="Webhook / Apps Script URL (https://...)" value="${escapeHtml(cs.customWebhookUrl || '')}">
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button type="button" class="admin-btn green" onclick="saveMessageSettingsModal()">মেসেজ সেটিংস সেটআপ ও সেভ করুন</button>
        <button type="button" class="admin-btn" onclick="testPushProactiveChat()">এখনই ভিজিটর বক্সে মেসেজ টেস্ট করুন</button>
      </div>
    `
  );
}

function saveMessageSettingsModal() {
  const c = getActiveContent();
  c.chatSettings = {
    autoOpenDelaySec: Math.max(1, Number(document.getElementById('ms-delay').value) || 5),
    welcomeMessage: document.getElementById('ms-welcome').value.trim() || c.chatSettings.welcomeMessage,
    proactiveMessage: document.getElementById('ms-proactive').value.trim(),
    tawkUrl: document.getElementById('ms-tawk').value.trim(),
    crispId: document.getElementById('ms-crisp').value.trim(),
    tidioScriptOrUrl: document.getElementById('ms-tidio').value.trim(),
    chatwootUrl: document.getElementById('ms-chatwoot').value.trim(),
    jitsiRoomUrl: document.getElementById('ms-jitsi').value.trim(),
    whatsappLink: document.getElementById('ms-wa').value.trim(),
    messengerLink: document.getElementById('ms-fb').value.trim(),
    telegramLink: document.getElementById('ms-tg').value.trim(),
    customChatEmbedUrl: document.getElementById('ms-custom-embed').value.trim(),
    customWebhookUrl: document.getElementById('ms-webhook').value.trim()
  };
  c.customTexts = c.customTexts || {};
  c.customTexts['chat.welcomeMsg'] = c.chatSettings.welcomeMessage;
  persistContent(c, { rerender: true });
  document.getElementById('adminDynamicModal')?.remove();
  alert('✅ মেসেজ সেটিংস সফলভাবে সেটআপ হয়েছে!');
}

function testPushProactiveChat() {
  const msg = document.getElementById('ms-proactive')?.value.trim() || document.getElementById('ms-welcome')?.value.trim();
  if (typeof window.pushAdminMessageToChat === 'function' && msg) {
    window.pushAdminMessageToChat(msg);
  }
}

/* ---------------- Services & Contact Modals ---------------- */
function openAddServiceModal() {
  const c = getActiveContent();
  const cats = c.categories.filter((x) => x.id !== 'all').map((x) => `<option value="${escapeHtml(x.id)}">${escapeHtml(x.name)}</option>`).join('');
  showModal(
    'নতুন চিকিৎসা সেবা যোগ করুন',
    `<div class="admin-row"><span>সেবার নাম:</span><input id="new-svc-name" placeholder="সেবার নাম"></div>
     <div class="admin-row"><span>ক্যাটাগরি:</span><select id="new-svc-cat">${cats}</select></div>
     <div class="admin-row"><span>ফি / অফার মূল্য:</span><input id="new-svc-price" placeholder="ফি বা অফার মূল্য"></div>
     <div class="admin-row"><span>সংক্ষিপ্ত বিবরণ:</span><textarea id="new-svc-desc" placeholder="ট্রিটমেন্টের সংক্ষিপ্ত বিবরণ"></textarea></div>
     <button type="button" class="admin-btn green" onclick="addNewServiceSubmit()">সেবা যোগ করুন</button>`
  );
}

function addNewServiceSubmit() {
  const c = getActiveContent();
  const name = document.getElementById('new-svc-name').value.trim();
  if (!name) return alert('সেবার নাম দিন');
  const id = c.services.length ? Math.max(...c.services.map((s) => +s.id)) + 1 : 1;
  c.services.push({
    id,
    cat: document.getElementById('new-svc-cat').value,
    name,
    price: document.getElementById('new-svc-price').value.trim() || 'আলোচনা সাপেক্ষে',
    desc: document.getElementById('new-svc-desc').value.trim()
  });
  saveContent(c);
  document.getElementById('adminDynamicModal')?.remove();
}

function openServiceManagerModal() {
  const c = getActiveContent();
  showModal(
    'সেবাসমূহ ম্যানেজ করুন',
    c.services
      .map(
        (s) => `<div style="border-bottom:1px solid #eee;padding:8px;margin-bottom:8px">
          <div class="admin-row"><span>সেবার নাম:</span><input id="svc-name-${s.id}" value="${escapeHtml(s.name)}"></div>
          <div class="admin-row"><span>ক্যাটাগরি:</span><select id="svc-cat-${s.id}">${c.categories.filter((x) => x.id !== 'all').map((x) => `<option value="${escapeHtml(x.id)}" ${x.id === s.cat ? 'selected' : ''}>${escapeHtml(x.name)}</option>`).join('')}</select></div>
          <div class="admin-row"><span>ফি / অফার মূল্য:</span><input id="svc-price-${s.id}" value="${escapeHtml(s.price || '')}"></div>
          <div class="admin-row"><span>সংক্ষিপ্ত বিবরণ:</span><textarea id="svc-desc-${s.id}">${escapeHtml(s.desc || '')}</textarea></div>
          <button type="button" class="admin-btn" onclick="saveService(${s.id})">সংরক্ষণ</button>
          <button type="button" class="admin-btn" onclick="toggleService(${s.id})">${s.hidden ? 'দেখান' : 'লুকান'}</button>
          <button type="button" class="admin-btn danger" onclick="deleteService(${s.id})">মুছুন</button>
        </div>`
      )
      .join('')
  );
}

function saveService(id) {
  const c = getActiveContent();
  const s = c.services.find((x) => +x.id === +id);
  if (!s) return;
  s.name = document.getElementById(`svc-name-${id}`).value.trim();
  s.cat = document.getElementById(`svc-cat-${id}`).value;
  s.price = document.getElementById(`svc-price-${id}`).value.trim();
  s.desc = document.getElementById(`svc-desc-${id}`).value.trim();
  saveContent(c);
  openServiceManagerModal();
}

function toggleService(id) {
  const c = getActiveContent();
  const s = c.services.find((x) => +x.id === +id);
  if (s) {
    s.hidden = !s.hidden;
    saveContent(c);
    openServiceManagerModal();
  }
}

function deleteService(id) {
  if (!confirm('এই সেবা মুছে ফেলতে চান?')) return;
  const c = getActiveContent();
  c.services = c.services.filter((s) => +s.id !== +id);
  saveContent(c);
  openServiceManagerModal();
}

function openContactSettingsModal() {
  const c = getActiveContent();
  showModal(
    'চেম্বার ও অ্যাডমিন সেটিংস',
    `<div class="admin-row"><span>ফোন:</span><input id="adm-phone" value="${escapeHtml(c.contact.phone)}"></div>
     <div class="admin-row"><span>WhatsApp:</span><input id="adm-wa" value="${escapeHtml(c.contact.whatsapp)}"></div>
     <div class="admin-row"><span>ঠিকানা:</span><input id="adm-addr" value="${escapeHtml(c.contact.address)}"></div>
     <div class="admin-row"><span>চেম্বারের সময়:</span><input id="adm-time" value="${escapeHtml(c.contact.chamberTime)}"></div>
     <div class="admin-row"><span>অ্যাডমিন পাসওয়ার্ড:</span><input id="adm-pass" value="${escapeHtml(c.admin.password)}"></div>
     <div class="admin-row"><span>Google Sheet URL:</span><input id="adm-sheet" value="${escapeHtml(c.admin.googleSheetWebAppUrl || '')}"></div>
     <button type="button" class="admin-btn green" onclick="saveContactSettings()">সংরক্ষণ</button>`
  );
}

function saveContactSettings() {
  const c = getActiveContent();
  c.contact.phone = document.getElementById('adm-phone').value.trim();
  c.contact.whatsapp = document.getElementById('adm-wa').value.trim();
  c.contact.address = document.getElementById('adm-addr').value.trim();
  c.contact.chamberTime = document.getElementById('adm-time').value.trim();
  c.admin.password = document.getElementById('adm-pass').value.trim();
  c.admin.googleSheetWebAppUrl = document.getElementById('adm-sheet').value.trim();
  saveContent(c);
  document.getElementById('adminDynamicModal')?.remove();
}

function openBookingsListModal() {
  const all = JSON.parse(localStorage.getItem('hundred_all_bookings') || '[]');
  showModal(
    `অ্যাপয়েন্টমেন্ট তালিকা (${all.length})`,
    all.length
      ? all
          .map(
            (b, i) => `<div style="border-bottom:1px solid #eee;padding:8px">
              <strong>${i + 1}. ${escapeHtml(b.name)}</strong><br>
              মোবাইল: ${escapeHtml(b.phone)}<br>
              সেবা: ${escapeHtml(b.service || 'নির্বাচন করা হয়নি')}<br>
              ঠিকানা: ${escapeHtml(b.address || 'দেওয়া হয়নি')}<br>
              ${b.msg ? `বিবরণ: ${escapeHtml(b.msg)}<br>` : ''}
            </div>`
          )
          .join('')
      : '<p>কোনো অ্যাপয়েন্টমেন্ট নেই।</p>'
  );
}

/* ---------------- Save & Auto-Update Project Files ---------------- */
function buildContentJsSource() {
  const c = getActiveContent();
  return `// লেজার গ্লো কুইন | HijamaPlus — Clinic Content\nconst SITE_CONTENT = ${JSON.stringify(c, null, 2)};\n`;
}

function buildMediaPathsPatchNote() {
  const c = getActiveContent();
  return {
    logoSvg: c.logoSvgCustom || MEDIA_PATHS.logo.svg || '',
    banners: MEDIA_PATHS.banners,
    services: MEDIA_PATHS.services
  };
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

async function writeProjectFilesToFolder() {
  if (!window.showDirectoryPicker) {
    alert('আপনার ব্রাউজার সরাসরি ফোল্ডার রাইট সাপোর্ট করে না। নিচের ডাউনলোড বাটন ব্যবহার করুন।');
    return;
  }
  try {
    if (!cachedProjectDirHandle) {
      cachedProjectDirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
    }
    let jsDir = cachedProjectDirHandle;
    try {
      jsDir = await cachedProjectDirHandle.getDirectoryHandle('js', { create: false });
    } catch (_) {
      // User may have selected the js/ folder directly.
    }

    const contentHandle = await jsDir.getFileHandle('content.js', { create: true });
    const writable = await contentHandle.createWritable();
    await writable.write(buildContentJsSource());
    await writable.close();

    // Also update MEDIA_PATHS.logo.svg inside media-paths.js if it exists
    try {
      const mpHandle = await jsDir.getFileHandle('media-paths.js', { create: false });
      const mpFile = await mpHandle.getFile();
      let mpText = await mpFile.text();
      const logoVal = JSON.stringify(buildMediaPathsPatchNote().logoSvg || '');
      mpText = mpText.replace(/(logo:\s*\{\s*png:\s*[^,]*,\s*svg:\s*)([^}]*)(\})/, `$1${logoVal}\n  $3`);
      const mpWritable = await mpHandle.createWritable();
      await mpWritable.write(mpText);
      await mpWritable.close();
    } catch (_) {
      // Ignore if media-paths.js isn't in the selected folder
    }

    alert('✅ প্রজেক্টের js/content.js এবং js/media-paths.js ফাইল অটোমেটিক আপডেট হয়েছে!');
    document.getElementById('adminDynamicModal')?.remove();
  } catch (err) {
    if (err?.name !== 'AbortError') {
      alert('ফোল্ডারে সেভ করতে সমস্যা হয়েছে: ' + err.message);
    }
  }
}

function exportHardSaveFiles() {
  downloadTextFile('content.js', buildContentJsSource());
}

function saveAllProjectChanges() {
  const c = getActiveContent();
  persistContent(c, { rerender: true });
  showModal(
    '💾 প্রজেক্ট সেভ ও ফাইল আপডেট',
    `
      <p style="margin-top:0;font-size:13px;color:#333">
        আপনার সকল পরিবর্তন (লেখা, সেকশন অর্ডার, হাইড/শো, SVG লোগো এবং মেসেজ সেটিংস) ব্রাউজারে সেভ হয়েছে।
        প্রজেক্টের মূল ফাইলে স্থায়ীভাবে আপডেট করতে নিচের বাটনে ক্লিক করুন:
      </p>
      <div style="display:flex;flex-direction:column;gap:10px">
        <button type="button" class="admin-btn green" style="justify-content:center;padding:10px" onclick="writeProjectFilesToFolder()">
          <i class="fas fa-folder-open"></i> প্রজেক্ট ফোল্ডারে সরাসরি অটো-সেভ করুন (k-main সিলেক্ট করুন)
        </button>
        <button type="button" class="admin-btn blue" style="justify-content:center;padding:10px" onclick="exportHardSaveFiles()">
          <i class="fas fa-download"></i> আপডেট করা content.js ডাউনলোড করুন
        </button>
      </div>
    `
  );
}

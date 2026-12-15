let chatAutoOpenTimer = null;
let pendingChatAttachment = null;
const loadedExternalProviders = new Set();

document.addEventListener('DOMContentLoaded', () => {
  initVisitorIdentity();
  window.applyChatSettings();
  init5SecAutoChat();
});

function getOrCreateVisitorId() {
  let id = localStorage.getItem('lgq_visitor_id');
  if (!id) {
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    const num = String(Date.now()).slice(-4);
    id = `LGQ-${rand}-${num}`;
    localStorage.setItem('lgq_visitor_id', id);
  }
  return id;
}

function initVisitorIdentity() {
  const id = getOrCreateVisitorId();
  const badge = document.getElementById('chatVisitorIdBadge');
  if (badge) badge.textContent = `ভিজিটর ID: ${id}`;
}

function init5SecAutoChat() {
  const c = getActiveContent();
  const cs = c.chatSettings || {};
  const call = document.getElementById('chatCallLink');
  const wa = document.getElementById('chatWaLink');
  const order = document.getElementById('chatMsLink');
  if (call) call.href = `tel:+88${c.contact.phone}`;
  if (wa) wa.href = cs.whatsappLink || `https://wa.me/${c.contact.whatsapp}`;
  if (order) order.href = `https://wa.me/${c.contact.whatsapp}`;

  // ঠিক ৩০ সেকেন্ড (৩০,০০০ মিলি-সেকেন্ড) পর চ্যাটবক্স চালু হবে
  const delayMs = 30 * 1000;
  clearTimeout(chatAutoOpenTimer);
  chatAutoOpenTimer = setTimeout(() => {
    const win = document.getElementById('chat-window');
    if (win?.classList.contains('hidden')) {
      win.classList.remove('hidden');
    }
    if (cs.proactiveMessage && cs.proactiveMessage.trim()) {
      const key = `lgq_seen_proactive_${cs.proactiveMessage.trim()}`;
      if (!sessionStorage.getItem(key)) {
        window.pushAdminMessageToChat(cs.proactiveMessage.trim(), { reopen: false });
        sessionStorage.setItem(key, '1');
      }
    }
  }, delayMs);
}

window.pushAdminMessageToChat = function pushAdminMessageToChat(text, { reopen = true } = {}) {
  const body = document.getElementById('chatBody');
  const win = document.getElementById('chat-window');
  if (reopen && win) win.classList.remove('hidden');
  if (!body || !text) return;
  const div = document.createElement('div');
  div.className = 'cmsg admin-push';
  div.textContent = text;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
};

function openExternalChatEmbed(url, title) {
  const wrap = document.getElementById('chatExternalFrameWrap');
  const builtin = document.getElementById('chatBuiltinWrap');
  if (!wrap || !url) return;
  wrap.classList.remove('hidden');
  if (builtin) builtin.classList.add('hidden');
  const visitorId = getOrCreateVisitorId();
  const sep = url.includes('?') ? '&' : '?';
  const finalUrl = `${url}${sep}visitor_id=${encodeURIComponent(visitorId)}`;
  wrap.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px;background:#f3eadc;font-size:11px">
      <strong>${title || 'লাইভ চ্যাট'}</strong>
      <button type="button" onclick="closeExternalChatEmbed()" style="border:0;background:none;color:#57391f;font-weight:700;cursor:pointer">✕ ফিরে যান</button>
    </div>
    <iframe src="${finalUrl}" allow="camera; microphone; fullscreen; display-capture; autoplay" title="${title || 'Live Chat'}"></iframe>
  `;
}

function closeExternalChatEmbed() {
  const wrap = document.getElementById('chatExternalFrameWrap');
  const builtin = document.getElementById('chatBuiltinWrap');
  if (wrap) {
    wrap.classList.add('hidden');
    wrap.innerHTML = '';
  }
  if (builtin) builtin.classList.remove('hidden');
}

function injectExternalWidgetScripts(cs, visitorId) {
  // 1. Tawk.to script embed
  if (cs.tawkUrl && cs.tawkUrl.includes('embed.tawk.to') && !loadedExternalProviders.has('tawk:' + cs.tawkUrl)) {
    loadedExternalProviders.add('tawk:' + cs.tawkUrl);
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_API.visitor = { name: `Visitor ${visitorId}`, email: '' };
    const s = document.createElement('script');
    s.async = true;
    s.src = cs.tawkUrl;
    s.charset = 'UTF-8';
    s.setAttribute('crossorigin', '*');
    document.head.appendChild(s);
  }

  // 2. Crisp.chat widget
  if (cs.crispId && !loadedExternalProviders.has('crisp:' + cs.crispId)) {
    loadedExternalProviders.add('crisp:' + cs.crispId);
    window.$crisp = window.$crisp || [];
    window.CRISP_WEBSITE_ID = cs.crispId;
    window.$crisp.push(['set', 'user:nickname', [`Visitor ${visitorId}`]]);
    const s = document.createElement('script');
    s.src = 'https://client.crisp.chat/l.js';
    s.async = true;
    document.head.appendChild(s);
  }

  // 3. Tidio script
  if (cs.tidioScriptOrUrl && !loadedExternalProviders.has('tidio:' + cs.tidioScriptOrUrl)) {
    loadedExternalProviders.add('tidio:' + cs.tidioScriptOrUrl);
    const s = document.createElement('script');
    s.src = cs.tidioScriptOrUrl;
    s.async = true;
    document.head.appendChild(s);
  }
}

window.applyChatSettings = function applyChatSettings() {
  const c = getActiveContent();
  const cs = c.chatSettings || {};
  const visitorId = getOrCreateVisitorId();

  const welcomeEl = document.getElementById('chatWelcomeMsg');
  const welcomeText = c.customTexts?.['chat.welcomeMsg'] || cs.welcomeMessage;
  if (welcomeEl && welcomeText) {
    welcomeEl.textContent = welcomeText;
  }

  const bar = document.getElementById('chatChannelsBar');
  if (bar) {
    const chips = [];
    if (cs.tawkUrl) {
      if (cs.tawkUrl.includes('embed.tawk.to')) {
        chips.push(`<button type="button" class="chat-channel-chip active" onclick="if(window.Tawk_API&&Tawk_API.maximize)Tawk_API.maximize()"><i class="fas fa-comment-dots"></i> Tawk লাইভ</button>`);
      } else {
        chips.push(`<button type="button" class="chat-channel-chip active" onclick="openExternalChatEmbed('${cs.tawkUrl.replace(/'/g, "\\'")}', 'Tawk.to Live')"><i class="fas fa-comment-dots"></i> Tawk লাইভ</button>`);
      }
    }
    if (cs.chatwootUrl) {
      chips.push(`<button type="button" class="chat-channel-chip" onclick="openExternalChatEmbed('${cs.chatwootUrl.replace(/'/g, "\\'")}', 'Chatwoot')"><i class="fas fa-comments"></i> Chatwoot</button>`);
    }
    if (cs.jitsiRoomUrl) {
      chips.push(`<button type="button" class="chat-channel-chip" onclick="openExternalChatEmbed('${cs.jitsiRoomUrl.replace(/'/g, "\\'")}', 'ভিডিও / অডিও কল')"><i class="fas fa-video"></i> ভিডিও/অডিও কল</button>`);
    }
    if (cs.customChatEmbedUrl) {
      chips.push(`<button type="button" class="chat-channel-chip" onclick="openExternalChatEmbed('${cs.customChatEmbedUrl.replace(/'/g, "\\'")}', 'লাইভ সাপোর্ট')"><i class="fas fa-globe"></i> লাইভ চ্যাট</button>`);
    }
    if (cs.whatsappLink) {
      chips.push(`<a class="chat-channel-chip" href="${cs.whatsappLink}" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i> WhatsApp</a>`);
    }
    if (cs.messengerLink) {
      chips.push(`<a class="chat-channel-chip" href="${cs.messengerLink}" target="_blank" rel="noopener"><i class="fab fa-facebook-messenger"></i> Messenger</a>`);
    }
    if (cs.telegramLink) {
      chips.push(`<a class="chat-channel-chip" href="${cs.telegramLink}" target="_blank" rel="noopener"><i class="fab fa-telegram"></i> Telegram</a>`);
    }
    bar.innerHTML = chips.join('');
    bar.classList.toggle('hidden', chips.length === 0);
  }

  injectExternalWidgetScripts(cs, visitorId);
};

function toggleChatWindow() {
  const win = document.getElementById('chat-window');
  if (win) win.classList.toggle('hidden');
}

function handleChatFileAttach(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const preview = document.getElementById('chatMediaPreview');
  const url = URL.createObjectURL(file);
  pendingChatAttachment = { file, url, name: file.name, type: file.type };
  if (preview) {
    preview.classList.remove('hidden');
    preview.innerHTML = `
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📎 ${file.name}</span>
      <button type="button" onclick="clearChatAttachment()" style="border:0;background:none;color:#c0392b;font-weight:700">✕</button>
    `;
  }
  event.target.value = '';
}

function clearChatAttachment() {
  pendingChatAttachment = null;
  const preview = document.getElementById('chatMediaPreview');
  if (preview) {
    preview.classList.add('hidden');
    preview.innerHTML = '';
  }
}

function sendChatMessage() {
  const input = document.getElementById('chatInput');
  const body = document.getElementById('chatBody');
  const txt = input?.value.trim() || '';
  if ((!txt && !pendingChatAttachment) || !body) return;

  const userDiv = document.createElement('div');
  userDiv.className = 'cmsg user';
  if (txt) {
    const textNode = document.createElement('div');
    textNode.textContent = txt;
    userDiv.appendChild(textNode);
  }
  const att = pendingChatAttachment;
  if (att) {
    if (att.type.startsWith('image/')) {
      const img = document.createElement('img');
      img.src = att.url;
      img.alt = att.name;
      userDiv.appendChild(img);
    } else if (att.type.startsWith('audio/')) {
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.src = att.url;
      userDiv.appendChild(audio);
    } else if (att.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.controls = true;
      video.src = att.url;
      userDiv.appendChild(video);
    } else {
      const link = document.createElement('a');
      link.href = att.url;
      link.download = att.name;
      link.textContent = `📎 ${att.name}`;
      link.style.display = 'block';
      link.style.marginTop = '4px';
      link.style.textDecoration = 'underline';
      userDiv.appendChild(link);
    }
    clearChatAttachment();
  }
  body.appendChild(userDiv);
  if (input) input.value = '';
  body.scrollTop = body.scrollHeight;

  const c = getActiveContent();
  const cs = c.chatSettings || {};
  if (cs.customWebhookUrl) {
    fetch(cs.customWebhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: getOrCreateVisitorId(),
        message: txt,
        attachmentName: att?.name || '',
        attachmentType: att?.type || '',
        timestamp: new Date().toISOString()
      })
    }).catch(console.error);
  }

  const lower = txt.toLowerCase();
  let answer = 'লেজার গ্লো কুইন | HijamaPlus-এ আপনাকে স্বাগতম। MBBS ডাক্তারের পরামর্শ ও যেকোনো সেবার জন্য সরাসরি WhatsApp করুন।';
  if (/হিজামা|cupping|হিজামাসহ/.test(lower)) {
    answer = 'হিজামা চিকিৎসা সুন্নতি পদ্ধতি ও স্বাস্থ্যসম্মত পরিবেশে পরিচালিত হয়। পিঠের ব্যথা, মাইগ্রেন ও টক্সিন দূরীকরণে বুকিং নেওয়া যাবে।';
  } else if (/ফেসিয়াল|facial|hydra|carbon|গ্লো/.test(lower)) {
    answer = 'আমাদের কার্বন লেজার, হাইড্রাফেসিয়াল ও কোরিয়ান গ্লাস স্কিন ফেসিয়াল রয়েছে। সঠিক ট্রিটমেন্টের জন্য কন্সালটেশন নেওয়া উত্তম।';
  } else if (/লেজার|hair|leaser|হেয়ার|স্কার|দাগ|ট্যাটু/.test(lower)) {
    answer = 'আমাদের লেজার ট্রিটমেন্টে হেয়ার রিমুভাল, CO2 স্কার লেজার, দাগ অপসারণ ও ট্যাটু রিমুভাল রয়েছে। চিকিৎসার আগে স্কিন মূল্যায়ন করা হয়।';
  } else if (/ডাক্তার|consult|পরামর্শ|mbbs/.test(lower)) {
    answer = 'অভিজ্ঞ MBBS স্কিন স্পেশালিস্ট আপনার ত্বক ও চুলের সমস্যা পরীক্ষা করে প্রয়োজনীয় চিকিৎসা পরিকল্পনা দেন।';
  } else if (att) {
    answer = `আপনার পাঠানো ফাইল (${att.name}) গ্রহণ করা হয়েছে (ভিজিটর ID: ${getOrCreateVisitorId()})। দ্রুত পরামর্শের জন্য WhatsApp বা লাইভ চ্যাটেও যুক্ত হতে পারেন।`;
  }

  setTimeout(() => {
    const botDiv = document.createElement('div');
    botDiv.className = 'cmsg bot';
    botDiv.textContent = answer;
    body.appendChild(botDiv);
    body.scrollTop = body.scrollHeight;
  }, 600);
}

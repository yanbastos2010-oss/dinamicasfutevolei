// Preserve incoming UTM / tracking query parameters across all checkout links
(function forwardTrackingParams() {
  const query = window.location.search;
  if (!query || query.length <= 1) return;
  const incoming = new URLSearchParams(query);

  document.querySelectorAll('.checkout-link').forEach((link) => {
    try {
      const url = new URL(link.href);
      incoming.forEach((val, key) => {
        if (!url.searchParams.has(key)) {
          url.searchParams.set(key, val);
        }
      });
      link.href = url.toString();
    } catch (_) {
      // Ignore malformed URLs
    }
  });
})();

// Always show today's current date in the urgency bar
(function updateTodayDate() {
  const el = document.getElementById('hoje');
  if (!el) return;
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  el.textContent = `${dd}/${mm}/${yyyy}!`;
})();

// Render Apple Emojis consistently across Windows, Android & macOS
const APPLE_EMOJI_MAP = {
  '⚠️': '26a0-fe0f',
  '🏐': '1f3d0',
  '🛡️': '1f6e1-fe0f',
  '⚡': '26a1',
  '⏱️': '23f1-fe0f',
  '🏆': '1f3c6',
  '🔥': '1f525',
  '🎯': '1f3af',
  '🔄': '1f504',
  '🛠️': '1f6e0-fe0f',
  '📈': '1f4c8',
  '📋': '1f4cb'
};

function applyAppleEmojis(root = document.body) {
  const keys = Object.keys(APPLE_EMOJI_MAP).sort((a, b) => b.length - a.length);
  const regex = new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement && ['SCRIPT', 'STYLE'].includes(node.parentElement.tagName)) continue;
    if (regex.test(node.nodeValue)) nodes.push(node);
    regex.lastIndex = 0;
  }

  nodes.forEach((textNode) => {
    const frag = document.createDocumentFragment();
    const parts = textNode.nodeValue.split(regex);
    const matches = textNode.nodeValue.match(regex) || [];

    parts.forEach((part, idx) => {
      if (part) frag.appendChild(document.createTextNode(part));
      if (matches[idx]) {
        const emoji = matches[idx];
        const code = APPLE_EMOJI_MAP[emoji];
        const img = document.createElement('img');
        img.src = `https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/${code}.png`;
        img.alt = emoji;
        img.className = 'apple-emoji';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = 20;
        img.height = 20;
        img.onerror = () => img.replaceWith(document.createTextNode(emoji));
        frag.appendChild(img);
      }
    });

    textNode.parentNode.replaceChild(frag, textNode);
  });
}

if ('requestIdleCallback' in window) {
  requestIdleCallback(() => applyAppleEmojis(), { timeout: 600 });
} else {
  setTimeout(() => applyAppleEmojis(), 80);
}

// FAQ Accordion
document.querySelectorAll('.faq-row').forEach((row) => {
  const btn = row.querySelector('.faq-btn');
  const panel = row.querySelector('.faq-panel');

  btn.addEventListener('click', () => {
    const isOpen = row.classList.contains('open');
    document.querySelectorAll('.faq-row').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.faq-btn').setAttribute('aria-expanded', 'false');
      other.querySelector('.faq-panel').style.maxHeight = null;
    });

    if (!isOpen) {
      row.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      panel.style.maxHeight = `${panel.scrollHeight}px`;
    }
  });
});

// Upsell Modal (Plano Básico R$ 10,00 -> Oferta Especial R$ 19,90)
const upsellModal = document.getElementById('upsellModal');
const closeUpsell = document.getElementById('closeUpsell');
const basicPlanBtn = document.getElementById('basicPlanBtn');

basicPlanBtn?.addEventListener('click', () => {
  upsellModal.hidden = false;
});

closeUpsell?.addEventListener('click', () => {
  upsellModal.hidden = true;
});

upsellModal?.addEventListener('click', (e) => {
  if (e.target === upsellModal) upsellModal.hidden = true;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && upsellModal && !upsellModal.hidden) {
    upsellModal.hidden = true;
  }
});

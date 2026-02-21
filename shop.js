'use strict';

/* ─────────────────────────────────────────
   CONFIG
───────────────────────────────────────── */
const UNIT_PRICE = 2999;
const DLV_PRICES = { domicile: 400, bureau: 250 };
const COLORS = [
  { name: 'Noir',   hex: '#1a1a1a' },
  { name: 'Argent', hex: '#b8b8c0' },
  { name: 'Or',     hex: '#c9a227' },
];
const SIZES = ['S', 'M', 'L'];

/* ─────────────────────────────────────────
   STATE
───────────────────────────────────────── */
let qty = 1;
let currentDlv = 'domicile';
// items[i] = { color: string, size: string }
let items = [{ color: 'Noir', size: 'S' }];

/* ─────────────────────────────────────────
   PROMO BAR COUNTDOWN
───────────────────────────────────────── */
(function () {
  const el = document.getElementById('pbarCd');
  if (!el) return;
  const KEY = 'yzg_promo_end';
  let end = parseInt(localStorage.getItem(KEY));
  if (!end || end <= Date.now()) {
    end = Date.now() + (1 * 3600 + 47 * 60 + 33) * 1000;
    localStorage.setItem(KEY, end);
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    const d = end - Date.now();
    if (d <= 0) { el.textContent = '⏰ Offre expirée'; return; }
    const h = Math.floor(d / 3600000), m = Math.floor(d % 3600000 / 60000), s = Math.floor(d % 60000 / 1000);
    el.textContent = `⏰ ${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  tick(); setInterval(tick, 1000);
})();

/* ─────────────────────────────────────────
   GALLERY THUMBNAILS
───────────────────────────────────────── */
document.querySelectorAll('.gthumb').forEach(t =>
  t.addEventListener('click', () => {
    document.querySelectorAll('.gthumb').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
  })
);

/* ─────────────────────────────────────────
   LIVRAISON TOGGLE
───────────────────────────────────────── */
function setDlv(mode) {
  currentDlv = mode;
  document.getElementById('dlvA').classList.toggle('sel', mode === 'domicile');
  document.getElementById('dlvB').classList.toggle('sel', mode === 'bureau');
  updateTotal();
}
document.getElementById('dlvA').addEventListener('click', () => setDlv('domicile'));
document.getElementById('dlvB').addEventListener('click', () => setDlv('bureau'));

/* ─────────────────────────────────────────
   BUILD ITEM CARDS
───────────────────────────────────────── */
function buildColorSwatches(idx) {
  return COLORS.map(c => {
    const active = items[idx]?.color === c.name ? 'active' : '';
    return `<div class="copt ${active}" data-idx="${idx}" data-col="${c.name}" title="${c.name}" style="--c:${c.hex}"><span class="cck">✓</span></div>`;
  }).join('') + `<span class="col-label" id="colLbl${idx}">${items[idx]?.color || 'Noir'}</span>`;
}

function buildSizeOptions(idx) {
  return SIZES.map(s => {
    const active = items[idx]?.size === s ? 'active' : '';
    return `<div class="sopt ${active}" data-idx="${idx}" data-sz="${s}">${s}</div>`;
  }).join('');
}

function renderItems() {
  const container = document.getElementById('itemsContainer');
  if (!container) return;
  container.innerHTML = items.map((item, idx) => `
    <div class="item-card" id="item-${idx}">
      <div class="item-num">Article ${idx + 1}</div>
      <div class="item-row">
        <div class="fg">
          <label>Couleur</label>
          <div class="color-opts">${buildColorSwatches(idx)}</div>
        </div>
        <div class="fg">
          <label>Taille</label>
          <div class="size-opts">${buildSizeOptions(idx)}</div>
        </div>
      </div>
    </div>
  `).join('');

  // Bind color swatches
  container.querySelectorAll('.copt').forEach(opt => {
    opt.addEventListener('click', () => {
      const i = parseInt(opt.dataset.idx);
      const col = opt.dataset.col;
      items[i].color = col;
      // Update UI for this item only
      const card = document.getElementById(`item-${i}`);
      card.querySelectorAll('.copt').forEach(x => x.classList.remove('active'));
      opt.classList.add('active');
      const lbl = document.getElementById(`colLbl${i}`);
      if (lbl) lbl.textContent = col;
    });
  });

  // Bind size buttons
  container.querySelectorAll('.sopt').forEach(opt => {
    opt.addEventListener('click', () => {
      const i = parseInt(opt.dataset.idx);
      const sz = opt.dataset.sz;
      items[i].size = sz;
      const card = document.getElementById(`item-${i}`);
      card.querySelectorAll('.sopt').forEach(x => x.classList.remove('active'));
      opt.classList.add('active');
    });
  });
}

/* ─────────────────────────────────────────
   UPDATE TOTAL
───────────────────────────────────────── */
function updateTotal() {
  const dlvPrice = DLV_PRICES[currentDlv] || 400;
  const total = qty * UNIT_PRICE + dlvPrice;
  const el = document.getElementById('rTotal');
  if (el) el.textContent = total.toLocaleString('fr-DZ') + ' DA';
}

/* ─────────────────────────────────────────
   QUANTITY CONTROL
───────────────────────────────────────── */
function syncItemsToQty(newQty) {
  const old = items.length;
  if (newQty > old) {
    for (let i = old; i < newQty; i++) {
      items.push({ color: 'Noir', size: 'S' });
    }
  } else {
    items = items.slice(0, newQty);
  }
  renderItems();
  updateTotal();
}

document.getElementById('qMinus').addEventListener('click', () => {
  const inp = document.getElementById('fQty');
  if (qty > 1) { qty--; inp.value = qty; syncItemsToQty(qty); }
});
document.getElementById('qPlus').addEventListener('click', () => {
  const inp = document.getElementById('fQty');
  if (qty < 5) { qty++; inp.value = qty; syncItemsToQty(qty); }
});

/* ─────────────────────────────────────────
   STICKY CTA — always visible, hide in form zone only
───────────────────────────────────────── */
const stickyCta = document.getElementById('stickyCta');
const orderSection = document.getElementById('order');

function updateStickyVisibility() {
  if (!stickyCta || !orderSection) return;
  const rect = orderSection.getBoundingClientRect();
  const inForm = rect.top < window.innerHeight && rect.bottom > 0;
  stickyCta.classList.toggle('hide-cta', inForm);
}

window.addEventListener('scroll', updateStickyVisibility, { passive: true });
window.addEventListener('resize', updateStickyVisibility, { passive: true });
updateStickyVisibility();

document.getElementById('scBtn')?.addEventListener('click', () => {
  orderSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ─────────────────────────────────────────
   FORM VALIDATION + SUBMIT
───────────────────────────────────────── */
(function () {
  const form = document.getElementById('orderForm');
  const thankYou = document.getElementById('thankYou');
  if (!form) return;

  function v(id) { return (document.getElementById(id)?.value || '').trim(); }
  function setE(inputId, errId, msg) {
    const el = document.getElementById(inputId);
    const er = document.getElementById(errId);
    if (el) el.classList.toggle('err', !!msg);
    if (er) er.textContent = msg || '';
  }

  // Clear errors on input
  ['fName','fPhone','fWilaya','fCommune'].forEach(id => {
    const el = document.getElementById(id);
    el?.addEventListener('input', () => { el.classList.remove('err'); });
    el?.addEventListener('change', () => { el.classList.remove('err'); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name    = v('fName');
    const phone   = v('fPhone').replace(/\s/g,'');
    const wilaya  = v('fWilaya');
    const commune = v('fCommune');
    let ok = true;

    if (name.length < 3)                          { setE('fName',    'eName',    'Nom trop court.');          ok = false; } else setE('fName',    'eName',    '');
    if (!/^(0|\+213)[5-7]\d{8}$/.test(phone))    { setE('fPhone',   'ePhone',   'Numéro invalide.');         ok = false; } else setE('fPhone',   'ePhone',   '');
    if (!wilaya)                                   { setE('fWilaya',  'eWilaya',  'Sélectionnez une wilaya.'); ok = false; } else setE('fWilaya',  'eWilaya',  '');
    if (commune.length < 2)                        { setE('fCommune', 'eCommune', 'Commune requise.');         ok = false; } else setE('fCommune', 'eCommune', '');

    if (!ok) {
      form.querySelector('.err')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Loading
    const btn = document.getElementById('btnSubmit');
    document.getElementById('btnTxt').classList.add('hidden');
    document.getElementById('btnSpin').classList.remove('hidden');
    btn.disabled = true;

    const dlvMode  = currentDlv === 'domicile' ? 'Domicile' : 'Bureau / Stop desk';
    const dlvPrice = DLV_PRICES[currentDlv] || 400;
    const total    = qty * UNIT_PRICE + dlvPrice;

    setTimeout(() => {
      form.style.display = 'none';
      thankYou.classList.remove('hidden');

      // Thank you names
      document.getElementById('tyName').textContent  = name;
      document.getElementById('tyPhone').textContent = document.getElementById('fPhone').value;

      // Invoice — per-item rows
      const invItems = document.getElementById('invItems');
      if (invItems) {
        invItems.innerHTML = items.map((item, i) =>
          `<div class="inv-row">
            <span>Article ${i + 1}</span>
            <span>${item.color} · Taille ${item.size}</span>
          </div>`
        ).join('');
      }
      document.getElementById('invDlvMode').textContent  = dlvMode;
      document.getElementById('invDlvPrice').textContent = dlvPrice + ' DA';
      document.getElementById('invTotal').textContent    = total.toLocaleString('fr-DZ') + ' DA';

      // Hide sticky CTA
      stickyCta?.classList.add('hide-cta');

      console.log('📦 Order:', { name, phone: document.getElementById('fPhone').value, wilaya, commune, items, dlvMode, dlvPrice, total });

      thankYou.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 1500);
  });
})();

/* ─────────────────────────────────────────
   SCROLL REVEAL
───────────────────────────────────────── */
(function () {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.rv-card, .srv').forEach(el => el.classList.add('vis'));
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach((en, i) => {
      if (en.isIntersecting) {
        setTimeout(() => en.target.classList.add('vis'), i * 70);
        obs.unobserve(en.target);
      }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -24px 0px' });
  document.querySelectorAll('.rv-card, .srv').forEach(el => obs.observe(el));
})();

/* ─────────────────────────────────────────
   INIT
───────────────────────────────────────── */
renderItems();
updateTotal();

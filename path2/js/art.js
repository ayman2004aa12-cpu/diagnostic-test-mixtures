// رسوم الواجهة: «كلاكيت»، رسوم لوحة القصة، ومنضدة الفحص
'use strict';
window.P2 = window.P2 || {};
(function (P2) {
  // «كلاكيت»: لوح تصوير يتكلّم
  function klaket({ gold = false, scene = 'المشهد ١', cls = '' } = {}) {
    const stripe = gold ? 'url(#kkGold)' : 'url(#kkStripe)';
    const body = gold ? 'url(#gGoldBody)' : '#262b35';
    const ink = gold ? '#7a4f05' : '#12151a';
    return `<div class="kk ${cls}${gold ? ' gold' : ''}" aria-hidden="true"><svg viewBox="0 0 200 236">
  <g class="kk-legs"><path d="M78 190v24M122 190v24" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><ellipse cx="72" cy="218" rx="16" ry="8" fill="#e8453c"/><ellipse cx="128" cy="218" rx="16" ry="8" fill="#e8453c"/></g>
  <g class="kk-armL"><path d="M32 132q-20 6-24 28" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/><circle class="hand" cx="8" cy="162" r="10"/></g>
  <g class="kk-armR"><path d="M168 132q20 6 24 28" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/><circle class="hand" cx="192" cy="162" r="10"/>
   <g class="prop-mag"><circle cx="196" cy="128" r="17" fill="rgba(190,230,255,.45)" stroke="#d9a520" stroke-width="5"/><path d="M193 146l-2 18" stroke="#8a5a14" stroke-width="7" stroke-linecap="round"/></g>
   <g class="prop-waft"><path d="M186 112q8-8 16 0M180 100q10-10 22 0M184 88q8-8 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></g></g>
  <rect x="28" y="86" width="144" height="106" rx="14" fill="${body}" stroke="${ink}" stroke-width="4"/>
  <rect x="28" y="86" width="144" height="20" fill="${stripe}" stroke="${ink}" stroke-width="4"/>
  <path d="M40 176h120" stroke="${gold ? 'rgba(120,70,0,.35)' : 'rgba(255,255,255,.25)'}" stroke-width="2"/>
  <text x="100" y="187" class="kk-chalk" text-anchor="middle">${scene}</text>
  <g class="kk-eyes"><ellipse cx="74" cy="132" rx="17" ry="20" fill="#fff"/><ellipse cx="126" cy="132" rx="17" ry="20" fill="#fff"/>
   <g class="kk-pupils"><circle cx="77" cy="136" r="8" fill="#12151a"/><circle cx="129" cy="136" r="8" fill="#12151a"/><circle cx="80" cy="132" r="2.6" fill="#fff"/><circle cx="132" cy="132" r="2.6" fill="#fff"/></g></g>
  <ellipse cx="54" cy="156" rx="9" ry="5" fill="#ff7a8a" opacity=".45"/><ellipse cx="146" cy="156" rx="9" ry="5" fill="#ff7a8a" opacity=".45"/>
  <ellipse class="kk-nose" cx="100" cy="150" rx="6" ry="4.5" fill="#ff9f7a"/>
  <path class="kk-mouth" d="M88 160q12 10 24 0" stroke="${gold ? '#7a4f05' : '#fff'}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse class="kk-mouthO" cx="100" cy="163" rx="9" ry="6.5" fill="#ff8a7a" stroke="${ink}" stroke-width="2"/>
  <path class="kk-tongue" d="M91 162q9 26 18 0z" fill="#ff6b8a" stroke="#b63a58" stroke-width="2"/>
  <g class="kk-stick"><rect x="26" y="62" width="148" height="21" rx="3" fill="${stripe}" stroke="${ink}" stroke-width="4"/></g>
  <circle cx="31" cy="85" r="5.5" fill="#ffc531" stroke="${ink}" stroke-width="2"/>
 </svg></div>`;
  }

  // رسوم لوحة القصة بأسلوب قلم الرصاص
  function board(id, mat) {
    const col = { salt: '#9fb3c8', sugar: '#b6a98a', sand: '#b07a3a', oil: '#e0a11a', pebble: '#7d746b' }[mat] || '#888';
    const glass = '<path d="M30 22l6 96h48l6-96" fill="none" stroke="#2c3440" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 52q9-4 18 0t18 0t18 0" fill="none" stroke="#3d7fb5" stroke-width="2.2" stroke-linecap="round"/>';
    let inside = '';
    if (id === 'gone') inside = `<text x="60" y="90" text-anchor="middle" font-size="30" fill="#3d7fb5" font-family="Reem Kufi, sans-serif">؟</text><path d="M44 70l4 4M78 66l-3 5M50 104l3-3M74 100l-4-2" stroke="${col}" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
    if (id === 'bottom') { for (let i = 0; i < 16; i++) inside += `<circle cx="${42 + (i % 8) * 5.4 + (i > 7 ? 2.5 : 0)}" cy="${i > 7 ? 106 : 111}" r="${mat === 'pebble' ? 4 : 2.6}" fill="${col}"/>`; }
    if (id === 'top') { inside = `<path d="M36 46q24 6 48 0v9q-24 5-48 0z" fill="${col}" opacity=".85"/>`; for (let i = 0; i < 7; i++) inside += `<circle cx="${42 + i * 6}" cy="42" r="2.4" fill="${col}"/>`; }
    return `<svg viewBox="0 0 120 130" class="sketch" aria-hidden="true"><rect x="4" y="4" width="112" height="122" rx="6" fill="#fbf6e9" stroke="#d8cfb6" stroke-width="2"/>${glass}${inside}</svg>`;
  }

  // برطمان على منضدة الفحص
  function jar({ fill = '#f4f6f8', label = '' } = {}) {
    return `<svg viewBox="0 0 140 170" class="jarSvg" aria-hidden="true">
   <ellipse cx="70" cy="160" rx="58" ry="8" fill="rgba(0,0,0,.35)"/>
   <rect x="22" y="34" width="96" height="124" rx="18" fill="rgba(220,240,255,.22)" stroke="rgba(255,255,255,.75)" stroke-width="3"/>
   <path d="M26 96q44-14 88 0v44a16 16 0 0 1-16 16H42a16 16 0 0 1-16-16z" fill="${fill}"/>
   <path d="M30 98q40-12 80 0" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="3"/>
   <rect x="30" y="18" width="80" height="20" rx="6" fill="#c0463c" stroke="#7d221b" stroke-width="2.5"/>
   <rect x="34" y="44" width="10" height="100" rx="5" fill="rgba(255,255,255,.35)"/>
   ${label ? `<rect x="40" y="60" width="60" height="30" rx="5" fill="#fff6dc" stroke="#9b7a2c" stroke-width="2"/><text x="70" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#6b4f10" font-family="Baloo Bhaijaan 2, sans-serif">${label}</text>` : ''}
  </svg>`;
  }

  P2.art = { klaket, board, jar };
})(window.P2);

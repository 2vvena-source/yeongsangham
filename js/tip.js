/* ============================================================
   tip.js · 사이트 말풍선(v8.3 — 작가 12/18 01:11 ‘이름이 길어지면 마우스를 올렸을 때 풀 네임 — 인터넷 기본 말풍선 말고 사이트에 어울리는,
            심플하면서도 예쁜 말풍선 · 조잡하면 안 됨’)
     쓰는 법: 요소에 data-tip="큰 줄"(필수) · data-tip2="작은 줄"(안 써도 됨) · data-tipc="#색"(작은 줄 앞 색 점) ·
              data-tipif="안쪽 요소 선택자"(그 요소의 글이 잘렸을 때만 띄움 — 다 보이면 안 띄움).
     마우스를 올리고 잠깐(0.35초) 뒤 그 요소 위에(위가 좁으면 아래에) · 누르거나 굴리거나 자판을 치면 바로 숨음 · 손가락(터치)에는 안 띄움.
   ============================================================ */
const Tip = (() => {
  const { el, esc } = U;
  let box = null, cur = null, timer = 0;
  const node = () => { if (!box || !box.isConnected) { box = el('<div id="vb-tip" role="tooltip" aria-hidden="true"><b></b><small></small><i></i></div>'); document.body.appendChild(box); } return box; };
  const clipped = e => !!e && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 || e.offsetParent === null);
  function wants(t) {
    if (!t || !t.isConnected || !t.dataset.tip) return false;
    if (t.dataset.tipif && !clipped(t.querySelector(t.dataset.tipif))) return false;   // 잘릴 때만 — 다 보이면 안 띄움
    return true;
  }
  function show(t) {
    if (!wants(t)) { hide(); return; }
    const b = node(), r = t.getBoundingClientRect();
    b.querySelector('b').textContent = t.dataset.tip;
    const s = b.querySelector('small'), s2 = t.dataset.tip2 || '';
    s.hidden = !s2; s.innerHTML = s2 ? `${t.dataset.tipc ? `<span class="dot" style="background:${esc(t.dataset.tipc)}"></span>` : ''}${esc(s2)}` : '';
    b.classList.remove('on', 'below'); b.style.left = '0px'; b.style.top = '0px'; b.style.visibility = 'hidden'; b.style.display = 'block';
    const bw = b.offsetWidth, bh = b.offsetHeight, gap = 8;
    let x = Math.round(r.left + r.width / 2 - bw / 2), y = Math.round(r.top - bh - gap), below = false;
    if (y < 6) { y = Math.round(r.bottom + gap); below = true; }
    x = Math.max(6, Math.min(innerWidth - bw - 6, x)); y = Math.max(6, Math.min(innerHeight - bh - 6, y));
    b.style.left = x + 'px'; b.style.top = y + 'px';
    b.style.setProperty('--ax', Math.max(12, Math.min(bw - 12, r.left + r.width / 2 - x)) + 'px');
    b.classList.toggle('below', below); b.style.visibility = '';
    requestAnimationFrame(() => { if (cur === t) b.classList.add('on'); });
  }
  function hide() { clearTimeout(timer); timer = 0; cur = null; if (box) { box.classList.remove('on'); box.style.display = 'none'; } }
  document.addEventListener('pointerover', ev => {
    if (ev.pointerType === 'touch') return;
    const t = ev.target && ev.target.closest ? ev.target.closest('[data-tip]') : null;
    if (t === cur) return;
    hide(); if (!t || document.body.classList.contains('vb-dragging')) return;
    cur = t; timer = setTimeout(() => { if (cur === t) show(t); }, 350);
  }, true);
  document.addEventListener('pointerout', ev => { if (!cur) return; const to = ev.relatedTarget; if (to && cur.contains(to)) return; if (ev.target === cur || cur.contains(ev.target)) hide(); }, true);
  ['pointerdown', 'wheel', 'keydown'].forEach(k => document.addEventListener(k, hide, true));
  addEventListener('scroll', hide, true); addEventListener('blur', hide);
  return { show, hide };
})();

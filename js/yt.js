/* ============================================================
   yt.js · 유튜브 링크 — 주소 읽기 · 붙여넣은 글에서 링크 모으기 · 담기 단추(북마클릿)가 복사한 꾸러미(YTBOX1)
   ============================================================ */
const YTL = (() => {   // v4.10.1 이름을 YT → YTL로(유튜브 재생기 IFrame API가 전역 YT를 씀 — 같은 이름이면 재생기 script가 ‘이미 있는 이름’ 오류로 서지 않음)
  const TAG = 'YTBOX1';
  function parse(u) {   // → { vid, kind:'video'|'short'|'playlist'|'live', list, t } · null
    let x; try { x = new URL(String(u || '').trim()); } catch (e) { return null; }
    const h = x.hostname.replace(/^(www|m|music)\./, '');
    if (!/^(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(h)) return null;
    const t = x.searchParams.get('t') || '';
    const id11 = s => (s && /^[\w-]{11}$/.test(s)) ? s : null;
    if (h === 'youtu.be') { const v = id11(x.pathname.slice(1).split('/')[0]); return v ? { vid: v, kind: 'video', t, list: x.searchParams.get('list') || '' } : null; }
    const m = x.pathname.match(/^\/(shorts|embed|live|v)\/([\w-]{11})/);
    if (m) return { vid: m[2], kind: m[1] === 'shorts' ? 'short' : m[1] === 'live' ? 'live' : 'video', t, list: '' };
    const v = id11(x.searchParams.get('v'));
    if (v) return { vid: v, kind: 'video', t, list: x.searchParams.get('list') || '' };
    const list = x.searchParams.get('list');
    if (x.pathname === '/playlist' && list) return { vid: list, kind: 'playlist', t: '', list };
    return null;
  }
  const url = p => p.kind === 'playlist' ? `https://www.youtube.com/playlist?list=${p.vid}` : p.kind === 'short' ? `https://www.youtube.com/shorts/${p.vid}` : `https://www.youtube.com/watch?v=${p.vid}${p.t ? `&t=${encodeURIComponent(p.t)}` : ''}`;
  // 글 속의 유튜브 링크 전부(차례대로 · 같은 영상은 하나). 같은 줄이나 바로 윗줄에 글이 있으면 임시 제목으로(폰에서 공유한 글 · 메모 · 카톡 묶음 붙여넣기)
  function findLinks(text) {
    const out = [], seen = new Set();
    const lines = String(text || '').split(/\r?\n/);
    const strip = l => l.replace(/(?:https?:\/\/|www\.)[^\s<>"'()\[\]]+/gi, ' ').replace(/^\s*(\[[^\]]{1,30}\]\s*){1,3}/, '').replace(/^\s*(?:\d{1,2}:\d{2}\s*)?(?:오전|오후)?\s*\d{1,2}:\d{2}\s*/, '').replace(/\s+/g, ' ').trim();
    const titleish = l => { const t = strip(l); return (t.length >= 2 && t.length <= 140 && !/^(youtube|유튜브|share|공유|check out|이 동영상을 확인|-|·)$/i.test(t)) ? t : ''; };
    lines.forEach((line, i) => {
      const links = line.match(/(?:https?:\/\/|www\.)[^\s<>"'()\[\]]+/gi) || [];
      links.forEach(u => {
        if (/^www\./i.test(u)) u = 'https://' + u;
        const p = parse(u); if (!p || seen.has(p.vid)) return; seen.add(p.vid);
        let title = links.length === 1 ? titleish(line) : '';
        if (!title && links.length === 1 && i > 0 && !/(?:https?:\/\/|www\.)/i.test(lines[i - 1])) title = titleish(lines[i - 1]);
        p.title = title; out.push(p);
      });
    });
    return out;
  }
  const okThumb = th => typeof th === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(th) && th.length < 60000;
  function parsePayload(text) {   // 담기 단추가 복사한 꾸러미 → { src, page, items:[{vid, kind, title, channel, dur, th}] } · null (page = 유튜브 밖 사이트 — v2.6)
    const s = String(text || '').trim(); const i = s.indexOf(TAG); if (i < 0) return null;
    try {
      const j = JSON.parse(s.slice(i + TAG.length)); if (!j || !Array.isArray(j.items)) return null;
      const pg = j.page && typeof j.page.u === 'string' && /^https?:\/\//.test(j.page.u) ? { url: j.page.u.slice(0, 2000), title: String(j.page.t || '').slice(0, 300), desc: String(j.page.d || '').slice(0, 500), image: String(j.page.i || '').slice(0, 2000), icon: String(j.page.f || '').slice(0, 2000) } : null;   // v2.6 아무 사이트 한 쪽(스크랩존)
      return { src: String(j.src || '').slice(0, 200), page: pg, items: j.items.filter(it => it && /^[\w-]{11,34}$/.test(String(it.id || ''))).map(it => ({ vid: String(it.id), kind: it.k === 'short' ? 'short' : it.k === 'playlist' ? 'playlist' : 'video', title: String(it.t || '').slice(0, 300), channel: String(it.c || '').slice(0, 120), dur: String(it.d || '').slice(0, 12), th: okThumb(it.th) ? it.th : null })) };
    } catch (e) { return null; }
  }
  // 붙여넣은 글 → 담을 것 목록(꾸러미면 꾸러미, 아니면 링크만)
  function read(text) {
    const pl = parsePayload(text);
    if (pl) return pl.items;
    return findLinks(text).map(p => ({ vid: p.vid, kind: p.kind, title: p.title || '', tguess: !!p.title, channel: '', dur: '', th: null, t: p.t }));
  }
  const kindLabel = k => ({ short: 'Shorts', playlist: '재생목록', live: 'LIVE' }[k] || '');
  // 재생목록 항목을 영상 목록으로 펼친다(유튜브에 물어서). 못 펼치면 재생목록 줄 그대로. → { entries, lists:[{title, n, id, failed}] }
  async function expand(entries) {
    const out = [], lists = [];
    for (const e of entries) {
      if (e.kind !== 'playlist' || typeof YTAPI === 'undefined' || !YTAPI.ok()) { out.push(e); continue; }
      try {
        const r = await YTAPI.playlist(e.vid);
        if (!r.items.length) { lists.push({ id: e.vid, title: r.title, n: 0, failed: true }); out.push(e); continue; }
        r.items.forEach(v => { if (!out.some(o => o.vid === v.vid)) out.push({ vid: v.vid, kind: 'video', title: v.title, tguess: false, channel: v.channel, dur: '', th: null, t: '' }); });
        lists.push({ id: e.vid, title: r.title || e.title || '', n: r.items.length, failed: false });
      } catch (err) { lists.push({ id: e.vid, title: e.title || '', n: 0, failed: true, err: err && err.message }); out.push(e); }
    }
    return { entries: out, lists };
  }

  // 담기 단추(북마클릿) — 유튜브 페이지에서 누르면: 영상 페이지면 그 영상, 재생목록 · 구독 · 나중에 볼 동영상 페이지면 보이는 영상 전부의
  //   제목 · 채널 · 길이 · 작은 썸네일(256×144)을 꾸러미로 복사한다. 유튜브 안에서 돌므로 유튜브의 제목 · 그림을 읽을 수 있다.
  //   v1.1(작가 12/7 13:47 ‘눌러도 변화가 없음 · 복사도 안 됨’): 누르는 즉시 위에 검은 창(‘영상함에 담는 중…’)을 띄우고, 무엇이 잘못되면 그 창에 까닭을 적는다(작가가 그대로 알려 줄 수 있게).
  //   복사가 막히면 창 안에 글 칸 + ‘복사’ 단추(눌러서 복사). innerHTML은 쓰지 않는다(유튜브의 글 신뢰 규칙).
  //   v1.2(작가 12/7 15:36 — 즐겨찾기에 넣은 코드를 붙여 줌): 즐겨찾기 주소는 %XX를 글자로 풀어 버린다(s%3600 → s600) — 코드에 % · # 를 쓰지 않는다. dev/test/bm.py가 지킨다.
  const BM_SRC = `(async()=>{
var T='${TAG}',box=null,msg=null;
function panel(){if(box)return;box=document.createElement('div');box.id='ytbox-say';box.style.cssText='position:fixed;z-index:2147483647;left:0;right:0;top:16px;margin:0 auto;width:fit-content;max-width:94vw;background:rgb(31,31,31);color:rgb(255,255,255);font:14px/1.5 system-ui,sans-serif;padding:12px 16px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.4);display:flex;gap:10px;align-items:center;flex-wrap:wrap';msg=document.createElement('span');msg.textContent='영상함에 담는 중…';box.appendChild(msg);var x=document.createElement('button');x.textContent='×';x.style.cssText='font:16px/1 system-ui;padding:4px 9px;border-radius:8px;border:0;background:rgb(68,68,68);color:rgb(255,255,255);cursor:pointer;margin-left:auto';x.onclick=function(){box.remove();box=null};box.appendChild(x);var old=document.getElementById('ytbox-say');if(old)old.remove();(document.body||document.documentElement).appendChild(box)}
function say(m,p){panel();msg.textContent=m;var oldTa=box.querySelector('textarea');if(oldTa){oldTa.remove();var ob=box.querySelector('[data-copy]');if(ob)ob.remove()}if(p){var ta=document.createElement('textarea');ta.value=p;ta.readOnly=true;ta.style.cssText='width:220px;height:34px;font-size:11px;border-radius:6px;border:0';box.insertBefore(ta,box.lastChild);var c=document.createElement('button');c.textContent='복사';c.setAttribute('data-copy','1');c.style.cssText='font:inherit;padding:6px 12px;border-radius:8px;border:0;background:rgb(255,255,255);color:rgb(17,17,17);cursor:pointer';c.onclick=function(){ta.focus();ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(p).then(function(){msg.textContent='복사했어요 — 영상함에서 Ctrl+V'},function(){});if(ok)msg.textContent='복사했어요 — 영상함에서 Ctrl+V'};box.insertBefore(c,box.lastChild)}else{setTimeout(function(){if(box&&!box.querySelector('textarea')){box.remove();box=null}},4500)}}
try{
panel();
if(!/youtube\\.com$|youtu\\.be$/.test(location.hostname)){
var mt=function(q){var e=document.querySelector(q);return e?(e.getAttribute('content')||e.getAttribute('href')||''):''};
var ab=function(u){try{return u?new URL(u,location.href).href:''}catch(e){return ''}};
var pg={u:location.href,t:(mt('meta[property="og:title"]')||document.title||'').replace(/\\s+/g,' ').trim().slice(0,300),d:(mt('meta[property="og:description"]')||mt('meta[name="description"]')||'').replace(/\\s+/g,' ').trim().slice(0,400),i:ab(mt('meta[property="og:image"]')||mt('meta[name="twitter:image"]')),f:ab(mt('link[rel~="icon"]')||mt('link[rel="shortcut icon"]'))};
var pp=T+JSON.stringify({v:3,src:pg.t,page:pg,items:[]}),dn=false;
try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(pp);dn=true}}catch(e){}
if(dn)say('이 페이지를 복사했어요 — 영상함 스크랩존에서 붙여넣기(Ctrl+V)');else say('이 페이지 — ‘복사’를 눌러 주세요',pp);
return}
var idOf=function(u){try{var x=new URL(u,location.href);if(x.hostname==='youtu.be')return x.pathname.slice(1).split('/')[0];var m=x.pathname.match(/\\/(shorts|embed|live)\\/([\\w-]{11})/);if(m)return m[2];var v=x.searchParams.get('v');return v&&/^[\\w-]{11}$/.test(v)?v:null}catch(e){return null}};
var th=function(id){return new Promise(function(r){var im=new Image();im.crossOrigin='anonymous';var t=setTimeout(function(){r(null)},6000);im.onload=function(){clearTimeout(t);try{var c=document.createElement('canvas');c.width=256;c.height=144;c.getContext('2d').drawImage(im,0,0,256,144);r(c.toDataURL('image/jpeg',.74))}catch(e){r(null)}};im.onerror=function(){clearTimeout(t);r(null)};im.src='https://i.ytimg.com/vi/'+id+'/mqdefault.jpg'})};
var txt=function(s){return (s||'').replace(/\\s+/g,' ').trim()};
var fmt=function(s){s=Math.round(s||0);if(!s)return '';var h=Math.floor(s/3600),m=Math.floor((s-h*3600)/60),x=s-h*3600-m*60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
var items=[],vid=idOf(location.href),short=/\\/shorts\\//.test(location.pathname);
if(vid&&(/\\/watch/.test(location.pathname)||short)){
var t='',c='';
try{var r=await fetch('/oembed?url='+encodeURIComponent('https://www.youtube.com/watch?v='+vid)+'&format=json');if(r.ok){var j=await r.json();t=j.title||'';c=j.author_name||''}}catch(e){}
if(!t)t=txt((document.querySelector('h1.ytd-watch-metadata yt-formatted-string, [id="title"] h1 yt-formatted-string, h1.ytd-watch-metadata, h1.title')||{}).textContent)||document.title.replace(/ - YouTube$/,'');
if(!c)c=txt((document.querySelector('[id="owner"] [id="channel-name"] a, ytd-video-owner-renderer [id="channel-name"] a')||{}).textContent);
var v=document.querySelector('video'),d=fmt(v&&isFinite(v.duration)?v.duration:0)||txt((document.querySelector('.ytp-time-duration')||{}).textContent);
items.push({id:vid,k:short?'short':'video',t:txt(t),c:txt(c),d:d,th:await th(vid)});
}else{
var seen={},as=document.querySelectorAll('a[id="video-title-link"], a[id="video-title"], ytd-playlist-video-renderer a[id="video-title"], a[href*="watch?v="], a[href*="/shorts/"]');
for(var i=0;i<as.length;i++){var a=as[i],id=idOf(a.href);if(!id||seen[id])continue;var tt=txt(a.getAttribute('title')||a.textContent);if(!tt||tt.length<2)continue;seen[id]=1;var bx=a.closest('ytd-playlist-video-renderer, ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer, ytd-playlist-panel-video-renderer, yt-lockup-view-model');var cc=bx?txt((bx.querySelector('ytd-channel-name a, ytd-channel-name yt-formatted-string, [id="channel-name"] a, [id="byline"] a, .yt-content-metadata-view-model-wiz__metadata-text')||{}).textContent):'';var dd=bx?txt((bx.querySelector('ytd-thumbnail-overlay-time-status-renderer span, .badge-shape-wiz__text, [id="time-status"] span')||{}).textContent):'';items.push({id:id,k:/\\/shorts\\//.test(a.href)?'short':'video',t:tt,c:cc,d:dd,th:null})}
if(!items.length){say('영상을 찾지 못했어요 — 유튜브 영상 페이지나 재생목록 페이지에서 눌러 주세요');return}
msg.textContent='영상 '+items.length+'개의 그림을 모으는 중…';
for(var k=0;k<items.length&&k<150;k++)items[k].th=await th(items[k].id);
}
var p=T+JSON.stringify({v:2,src:document.title.replace(/ - YouTube$/,''),items:items});
var done=false;
try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(p);done=true}}catch(e){}
if(done)say('영상 '+items.length+'개를 복사했어요 — 영상함에서 붙여넣기(Ctrl+V)');else say('영상 '+items.length+'개 — ‘복사’를 눌러 주세요',p);
}catch(e){say('담기 단추 오류: '+(e&&e.message?e.message:e));}
})();`;
  const BOOKMARKLET = 'javascript:' + BM_SRC.replace(/\n/g, '');
  if (/[%#]/.test(BOOKMARKLET)) console.error('담기 단추 코드에 % 또는 # 가 있음 — 즐겨찾기 주소에서 깨진다');
  return { TAG, parse, url, findLinks, parsePayload, read, expand, kindLabel, BOOKMARKLET };
})();

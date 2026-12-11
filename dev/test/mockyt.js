/* 가짜 유튜브 IFrame Player(시험 · 보고 그림용 — harness.py가 youtube.com/iframe_api 자리에 낸다). 진짜 재생기 대신 시각 · 부른 일의 기록만.
   window.__yt = { bad: { 영상 id: 오류 번호 }, dur, log: [[일, 영상, 값]], players, last, srcs } — 시험이 last.t(보고 있는 시각)를 바꾸고 log를 읽는다.
   진짜와 같게 둔 것(가짜가 진짜와 다르면 시험이 못 잡는다 — v4.10.1 · v4.10.3에서 겪음):
     · 전역에 var YT — 앱이 같은 이름(const YT)을 쓰면 이 script가 서지 않는다.
     · iframe을 받으면 그 iframe을 그대로 쓴다(주소를 건드리지 않음). 빈 자리(div)를 받으면 진짜처럼 iframe을 만들고 그 주소에 이 화면의 주소 전체를 forigin으로 싣는다
       — 영상함 열쇠(#b=…)가 유튜브로 가는 길. srcs에 재생기가 쓴 주소를 다 적어 두니 시험이 ‘열쇠가 실린 주소가 없음’을 본다. */
var YT; if (!window['YT']) YT = { loading: 0, loaded: 0 };
(() => {
  const Y = window.__yt = Object.assign({ bad: {}, dur: {}, log: [], players: [], last: null, face: null, srcs: [] }, window.__yt || {});
  const num = v => (v == null || v === '' || isNaN(+v) ? v : +v);
  class Player {
    constructor(host, opts) {
      const e = typeof host === 'string' ? document.getElementById(host) : host; opts = opts || {};
      let f, vid, pv;
      if (e.tagName === 'IFRAME') {   // 앱이 만든 iframe — 주소는 그대로. 영상 · 틀기 설정은 그 주소에서 읽는다
        f = e; const u = new URL(f.src); vid = u.pathname.split('/').pop(); pv = {}; u.searchParams.forEach((v, k) => { pv[k] = num(v); });
        this.own = true;
      } else {                         // 빈 자리 — 진짜 재생기 script가 하는 대로(www-widgetapi.js Xa): 주소에 origin · widgetid · forigin(= 이 화면의 주소 전체) …
        vid = opts.videoId || ''; pv = Object.assign({}, opts.playerVars);
        const q = Object.assign({}, pv, { enablejsapi: 1, origin: location.protocol + '//' + location.host, widgetid: Y.players.length + 1, forigin: location.href, aoriginsup: 1, vf: 6 });
        f = document.createElement('iframe'); if (e.id) f.id = e.id; if (e.className) f.className = e.className;
        f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'); f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        f.src = 'https://www.youtube.com/embed/' + vid + '?' + Object.keys(q).map(k => k + '=' + encodeURIComponent(q[k])).join('&');
        e.replaceWith(f);
      }
      Y.srcs.push(f.src);
      f.setAttribute('data-fake-yt', vid);
      if (typeof Y.face === 'function') f.srcdoc = Y.face(vid);   // 보고 그림 — 영상 칸에 얼굴을 입힘
      this.el = f; this.opts = opts; this.vid = vid; this.t = +pv.start || 0; this.state = -1; this.dead = false;
      Y.players.push(this); Y.last = this; Y.log.push(['new', this.vid, this.t, pv]);
      setTimeout(() => { if (this.dead) return; if (Y.bad[this.vid]) { this._ev('onError', { data: Y.bad[this.vid] }); return; } this._ev('onReady', {}); if (pv.autoplay) { this.state = 1; this._ev('onStateChange', { data: 1 }); } }, 40);
    }
    _ev(n, d) { const h = this.opts.events && this.opts.events[n]; if (h) h(Object.assign({ target: this }, d)); }
    getCurrentTime() { return this.t; }
    getDuration() { return Y.dur[this.vid] || 600; }
    getPlayerState() { return this.state; }
    seekTo(s) { this.t = +s || 0; Y.log.push(['seek', this.vid, this.t]); }
    playVideo() { this.state = 1; Y.log.push(['play', this.vid]); this._ev('onStateChange', { data: 1 }); }
    pauseVideo() { this.state = 2; Y.log.push(['pause', this.vid]); this._ev('onStateChange', { data: 2 }); }
    stopVideo() { this.state = 0; Y.log.push(['stop', this.vid]); }
    loadVideoById(a) { const o = typeof a === 'string' ? { videoId: a } : (a || {}); this.vid = o.videoId; this.t = o.startSeconds || 0; Y.log.push(['load', this.vid, this.t]); }
    getIframe() { return this.el; }
    destroy() { this.dead = true; this.el.remove(); Y.log.push(['destroy', this.vid]); if (Y.last === this) Y.last = null; }
  }
  YT.Player = Player; YT.PlayerState = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 }; YT.loaded = 1;
  setTimeout(() => { if (typeof window.onYouTubeIframeAPIReady === 'function') window.onYouTubeIframeAPIReady(); }, 0);
})();

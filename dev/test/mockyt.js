/* 가짜 유튜브 IFrame Player(시험 · 보고 그림용 — harness.py가 youtube.com/iframe_api 자리에 낸다). 진짜 재생기 대신 빈 iframe 하나와 시각 · 부른 일의 기록만.
   window.__yt = { bad: { 영상 id: 오류 번호 }, dur, log: [[일, 영상, 값]], players, last } — 시험이 last.t(보고 있는 시각)를 바꾸고 log를 읽는다. */
var YT; if (!window['YT']) YT = { loading: 0, loaded: 0 };   // 진짜 iframe_api처럼 전역에 var YT — 앱이 같은 이름(const YT)을 쓰면 이 script가 서지 않는다(v4.10.1에서 겪음)
(() => {
  const Y = window.__yt = Object.assign({ bad: {}, dur: {}, log: [], players: [], last: null, face: null }, window.__yt || {});
  class Player {
    constructor(host, opts) {
      const e = typeof host === 'string' ? document.getElementById(host) : host;
      const f = document.createElement('iframe'); if (e.id) f.id = e.id; f.setAttribute('data-fake-yt', opts.videoId || ''); f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
      f.srcdoc = typeof Y.face === 'function' ? Y.face(opts.videoId) : '<body style="margin:0;background:#16130f"></body>';
      e.replaceWith(f);
      this.el = f; this.opts = opts || {}; this.vid = opts.videoId; this.t = (opts.playerVars && opts.playerVars.start) || 0; this.state = -1; this.dead = false;
      Y.players.push(this); Y.last = this; Y.log.push(['new', this.vid, this.t, Object.assign({}, opts.playerVars)]);
      setTimeout(() => { if (this.dead) return; if (Y.bad[this.vid]) { this._ev('onError', { data: Y.bad[this.vid] }); return; } this._ev('onReady', {}); if (opts.playerVars && opts.playerVars.autoplay) { this.state = 1; this._ev('onStateChange', { data: 1 }); } }, 40);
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

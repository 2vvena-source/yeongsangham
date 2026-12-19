/* ============================================================
   fb.js · 공유 저장소 — Firebase Firestore(프로젝트 vbox-yeongsangham, 서울)
     함(box) 하나 = 긴 비밀 글자열(boxId) 하나. 주소 끝의 #b=… 가 그 열쇠다.
     링크를 아는 사람은 누구나(로그인 없이) 같은 함을 보고 고친다 — 규칙: /boxes/{boxId}/** 는 boxId가 20자 이상이면 읽고 쓸 수 있음.
     store.js가 쓰는 모양(db.collection(c).onSnapshot · db.doc(path).set · delete · get · v2.7 db.putFile · delFile · v3.3 db.doc(path).watch)만 내놓는다 — 화면 쪽은 저장소가 무엇인지 모른다.
   ============================================================ */
const FB = (() => {
  const CFG = {
    apiKey: 'AIzaSyD-m6KDRTBjaNKdkXyFL3sG72kNE4BspQQ',   // 웹 앱 공개 키(비밀이 아님 — 규칙이 지킨다)
    authDomain: 'vbox-yeongsangham.firebaseapp.com',
    projectId: 'vbox-yeongsangham',
    storageBucket: 'vbox-yeongsangham.firebasestorage.app',
    messagingSenderId: '661560439736',
    appId: '1:661560439736:web:fa45d3bf3e87d25d86d54d'
  };
  const VER = '13.4.0';
  const SDK = s => `https://www.gstatic.com/firebasejs/${VER}/firebase-${s}.js`;
  const KEY = 'vbox.box';   // 이 브라우저가 마지막으로 연 함
  let fs = null, boxId = null, fresh = false;

  const idFromHash = () => { const m = /[#&?]b=([A-Za-z0-9_-]{20,64})/.exec(location.hash || ''); return m ? m[1] : null; };
  const okId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(id);
  function newId() { const a = new Uint8Array(18); crypto.getRandomValues(a); let s = ''; a.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }   // 24자
  // 어느 함인지 정한다(주소 → 이 브라우저의 마지막 함 → 새 함). 동기 — store.js가 사본 열쇠를 함별로 두려고 먼저 부른다.
  function resolve() {
    if (boxId) return boxId;
    let id = idFromHash(); let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) { /* */ }
    if (!okId(id)) id = okId(saved) ? saved : null;
    if (!id) { id = newId(); fresh = true; }
    try { localStorage.setItem(KEY, id); } catch (e) { /* */ }
    if (idFromHash() !== id) { try { history.replaceState(null, '', location.pathname + location.search + '#b=' + id); } catch (e) { /* */ } }
    boxId = id; return id;
  }
  const link = () => location.origin + location.pathname + '#b=' + resolve();
  const norm = e => { const code = String((e && e.code) || '').replace(/^firestore\//, '').replace(/-/g, '_'); const o = e instanceof Error ? e : new Error(String(e)); o.code = code === 'resource_exhausted' ? 'quota_exceeded' : code; return o; };

  /* ---------- v2.7 파일 저장소(Storage, 미국 서부 us-west1 — 무료 한도) — 처음 올리거나 지울 때 부른다 ----------
     길: boxes/{boxId}/files/{fid}. 규칙: boxId 20자 이상이면 받기(get) · 올리기(100MB 미만) · 지우기(목록 보기는 막음). 받는 주소(토큰 붙음)는 위젯에 적어 둔다 */
  let st = null, SM = null;
  async function storage() {
    if (st) return st;
    const [A, X] = await Promise.all([import(SDK('app')), import(SDK('storage'))]);
    const app = A.getApps && A.getApps().length ? A.getApp() : A.initializeApp(CFG);
    SM = X; st = X.getStorage(app); return st;
  }
  const normS = e => { const code = String((e && e.code) || '').replace(/^storage\//, '').replace(/-/g, '_'); const o = e instanceof Error ? e : new Error(String(e)); o.code = code; return o; };
  // 올리기 — rel: 함 안의 길(files/…) · meta: { contentType, contentDisposition, customMetadata } · onProg(0~1) · ctl.cancel()을 채워 둔다 → { url, size }
  function putFile(rel, file, meta, onProg, ctl) {
    return storage().then(s => new Promise((res, rej) => {
      const task = SM.uploadBytesResumable(SM.ref(s, `boxes/${boxId}/${rel}`), file, Object.assign({ cacheControl: 'private, max-age=31536000' }, meta || {}));   // v9.4 원본은 길마다 한 번만 올림 — 이 기기가 1년 기억(다시 볼 때 안 내려받게 · 장면 묶음은 v9.0부터)
      if (ctl) ctl.cancel = () => task.cancel();
      task.on('state_changed', snap => { if (onProg && snap.totalBytes) onProg(snap.bytesTransferred / snap.totalBytes); }, e => rej(normS(e)),
        () => { SM.getDownloadURL(task.snapshot.ref).then(url => res({ url, size: task.snapshot.totalBytes }), e => rej(normS(e))); });
    }), e => { throw normS(e); });
  }
  // v9.0 받는 주소 — 길 + 토큰으로 다시 만듦(장면 묶음은 장마다 토큰만 적어 둠 — 주소 전체를 수백 번 적지 않게)
  //   저장소가 열리기 전(이 기기에 둔 판을 먼저 그릴 때)에도 쓸 수 있게 FB.fileUrl로 내놓음
  const fileUrl = (rel, token) => `https://firebasestorage.googleapis.com/v0/b/${CFG.storageBucket}/o/${encodeURIComponent(`boxes/${resolve()}/${rel}`)}?alt=media${token ? '&token=' + encodeURIComponent(token) : ''}`;
  async function delFile(rel) { const s = await storage(); try { await SM.deleteObject(SM.ref(s, `boxes/${boxId}/${rel}`)); } catch (e) { const n = normS(e); if (n.code === 'object_not_found') return; throw n; } }

  async function open() {
    resolve();
    const [A, F] = await Promise.all([import(SDK('app')), import(SDK('firestore'))]);
    const app = A.getApps && A.getApps().length ? A.getApp() : A.initializeApp(CFG);
    try { fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
    catch (e) { try { fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true }); } catch (e2) { fs = F.getFirestore(app); } }
    const db = {
      collection: c => ({
        onSnapshot: (cb, err) => F.onSnapshot(F.collection(fs, 'boxes', boxId, c), { includeMetadataChanges: true },
          snap => cb({ docs: snap.docs.map(d => ({ id: d.id, exists: true, data: () => d.data() })), metadata: { fromCache: !!snap.metadata.fromCache, pending: !!snap.metadata.hasPendingWrites } }),
          e => { if (err) err(norm(e)); })
      }),
      doc: path => {
        const [c, id] = String(path).split('/'); const ref = F.doc(fs, 'boxes', boxId, c, id);
        return { set: async body => { try { await F.setDoc(ref, body); } catch (e) { throw norm(e); } }, delete: async () => { try { await F.deleteDoc(ref); } catch (e) { throw norm(e); } },
          get: async () => { try { const d = await F.getDoc(ref); return d.exists() ? d.data() : null; } catch (e) { throw norm(e); } },   // v2.6 그림(blobs)은 볼 때 하나씩
          watch: (cb, err) => F.onSnapshot(ref, d => cb(d.exists() ? d.data() : null, { fromCache: !!d.metadata.fromCache, pending: !!d.metadata.hasPendingWrites }), e => { if (err) err(norm(e)); }) };   // v3.3 함께 편집 — 여는 문서 · 글 위젯의 본문 하나를 지켜봄(끄는 함수를 돌려줌)
      },
      putFile, delFile   // v2.7 파일
    };
    return { db, boxId, fresh };
  }
  // 다른 함 링크로 옮겨 가기(이 브라우저의 사본은 함별로 따로 있으니 그냥 새로고침)
  function switchTo(id) { if (!okId(id)) return false; try { localStorage.setItem(KEY, id); } catch (e) { /* */ } location.hash = '#b=' + id; location.reload(); return true; }
  return { open, resolve, link, switchTo, newId, okId, fileUrl, get boxId() { return boxId; }, get fresh() { return fresh; } };
})();

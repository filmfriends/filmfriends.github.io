// 필프 진행판 : 화면 파일만 기기에 저장해 두고 바로 열어 줌
// 접수 내용과 비밀번호는 다루지 않음 (구글로 가는 요청은 건드리지 않음)
const SCOPE = new URL(self.registration.scope), BOX = 'filf ' + SCOPE.pathname;
const isPage = r => { const u = new URL(r.url); return r.method === 'GET' && u.origin === SCOPE.origin && u.pathname === SCOPE.pathname; };
let last;                                       // 가장 최근 확인. 결과는 { res 새 화면, changed 저장해 둔 것과 다른지 }
const refresh = () => last = (async () => {
  const box = await caches.open(BOX), old = await box.match(SCOPE.pathname);
  const res = await fetch(SCOPE.pathname, { cache: 'no-cache' });
  if (!res.ok) return { res, changed: false };
  const changed = !!old && await old.text() !== await res.clone().text();
  await box.put(SCOPE.pathname, res.clone());
  return { res, changed };
})();
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(refresh()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (!isPage(e.request)) return;
  const fresh = refresh();                      // 뒤에서 새 화면을 받아 둠
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(BOX).then(b => b.match(SCOPE.pathname)).then(hit => hit || fresh.then(f => f.res)));
});
// 화면이 물어보면 새 화면이 왔는지 알려 줌. opened 막 열림 · back 다른 앱에 갔다가 돌아옴
self.addEventListener('message', e => {
  if (e.data !== 'opened' && e.data !== 'back') return;
  e.waitUntil((e.data === 'opened' && last || refresh()).then(f => { if (f.changed) e.source.postMessage('new'); }).catch(() => {}));
});

// 필프 진행판 : 화면 파일만 기기에 저장해 두고 바로 열어 줌
// 접수 내용과 비밀번호는 다루지 않음 (구글로 가는 요청은 건드리지 않음)
const SCOPE = new URL(self.registration.scope), BOX = 'filf ' + SCOPE.pathname;
const isPage = r => { const u = new URL(r.url); return r.method === 'GET' && u.origin === SCOPE.origin && u.pathname === SCOPE.pathname; };
const refresh = async () => {
  const res = await fetch(SCOPE.pathname, { cache: 'no-cache' });
  if (res.ok) await (await caches.open(BOX)).put(SCOPE.pathname, res.clone());
  return res;
};
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(refresh()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (!isPage(e.request)) return;
  const fresh = refresh();                      // 뒤에서 새 화면을 받아 두고, 다음에 열 때 씀
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(BOX).then(b => b.match(SCOPE.pathname)).then(hit => hit || fresh));
});

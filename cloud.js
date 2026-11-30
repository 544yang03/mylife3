/* Optional Firebase cloud sync for MyLife. Firebase web config is public; Firestore rules must restrict data by auth.uid. */
(() => {
  const CONFIG_KEY = 'mylife_firebase_config_v1';
  let auth = null, db = null, currentUser = null, saveTimer = null, activeConfig = '';
  const $ = (id) => document.getElementById(id);
  const status = (message, kind = '') => {
    const el = $('cloud-status');
    if (!el) return;
    el.textContent = message;
    el.dataset.state = kind;
  };
  const readForm = () => ({
    apiKey: $('firebase-api-key')?.value.trim() || '',
    authDomain: $('firebase-auth-domain')?.value.trim() || '',
    projectId: $('firebase-project-id')?.value.trim() || '',
    appId: $('firebase-app-id')?.value.trim() || ''
  });
  const valid = (c) => !!(c.apiKey && c.authDomain && c.projectId && c.appId);
  const configFingerprint = (c) => JSON.stringify(c);
  function fillForm(c) {
    if (!c) return;
    $('firebase-api-key').value = c.apiKey || '';
    $('firebase-auth-domain').value = c.authDomain || '';
    $('firebase-project-id').value = c.projectId || '';
    $('firebase-app-id').value = c.appId || '';
  }
  function setUserUI(user) {
    $('cloud-sign-out').hidden = !user;
    $('cloud-sign-in').textContent = user ? '동기화 연결됨' : 'Google 로그인 및 동기화';
    if (user) status(`${user.email || 'Google 계정'}으로 연결됨 · 이 계정의 데이터가 기기 간 동기화됩니다.`, 'success');
    else status('Firebase 설정은 저장되어 있어요. Google 로그인을 하면 동기화됩니다.');
  }
  function dispatchCloudData(payload) {
    window.dispatchEvent(new CustomEvent('mylife-cloud-load', { detail: payload }));
  }
  async function init(c) {
    if (!window.firebase || !firebase.initializeApp) {
      status('Firebase SDK를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.', 'error');
      throw new Error('Firebase SDK unavailable');
    }
    const fingerprint = configFingerprint(c);
    if (activeConfig && activeConfig !== fingerprint) {
      status('Firebase 설정이 바뀌었어요. 새 설정을 적용하려면 페이지를 새로고침해 주세요.', 'error');
      throw new Error('Firebase config changed; reload required');
    }
    if (!firebase.apps.length) firebase.initializeApp(c);
    else if (!activeConfig && configFingerprint({
      apiKey: firebase.app().options.apiKey,
      authDomain: firebase.app().options.authDomain,
      projectId: firebase.app().options.projectId,
      appId: firebase.app().options.appId
    }) !== fingerprint) {
      status('이전에 다른 Firebase 설정을 불러왔어요. 새로고침 후 다시 시도해 주세요.', 'error');
      throw new Error('Firebase app already initialized');
    }
    activeConfig = fingerprint;
    auth = firebase.auth();
    db = firebase.firestore();
    if (!window.__mylifeFirebaseListener) {
      window.__mylifeFirebaseListener = true;
      auth.onAuthStateChanged(async (user) => {
        currentUser = user || null;
        setUserUI(currentUser);
        if (!currentUser) return;
        status('클라우드 데이터를 불러오는 중…');
        try {
          const ref = db.collection('users').doc(currentUser.uid).collection('mylife').doc('data');
          const snap = await ref.get();
          if (snap.exists && snap.data()?.payload) {
            dispatchCloudData(snap.data().payload);
            status('클라우드 데이터를 불러왔어요. 이 계정으로 다른 기기에서도 같은 데이터가 표시됩니다.', 'success');
          } else {
            const localData = window.MyLifeAppGetData?.();
            if (localData) await ref.set({ payload: localData, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
            status('현재 브라우저 데이터를 클라우드에 처음 저장했어요.', 'success');
          }
        } catch (err) {
          console.error(err);
          status('데이터를 불러오지 못했어요. Firestore 설정과 보안 규칙을 확인해 주세요.', 'error');
        }
      });
    }
    return auth;
  }
  async function save(payload) {
    if (!currentUser || !db) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        await db.collection('users').doc(currentUser.uid).collection('mylife').doc('data')
          .set({ payload, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
        status('클라우드에 저장됨 · PC와 휴대폰에서 같은 데이터 사용 가능', 'success');
      } catch (err) {
        console.error(err);
        status('클라우드 저장에 실패했어요. 인터넷과 Firestore 보안 규칙을 확인해 주세요.', 'error');
      }
    }, 650);
  }
  window.MyLifeCloud = { save, isConnected: () => !!currentUser };
  const savedConfig = (() => { try { return JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null'); } catch { return null; } })();
  if (savedConfig) {
    fillForm(savedConfig);
    init(savedConfig).catch(() => {});
  }
  $('cloud-save-config').addEventListener('click', () => {
    const c = readForm();
    if (!valid(c)) { status('API Key, Auth Domain, Project ID, App ID를 모두 입력해 주세요.', 'error'); return; }
    localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
    status('Firebase 설정을 저장했어요. Google 로그인을 눌러 연결해 주세요.', 'success');
    toastIfReady('Firebase 설정을 저장했어요.');
  });
  $('cloud-sign-in').addEventListener('click', async () => {
    const c = readForm();
    if (!valid(c)) { status('먼저 Firebase 설정 4개 항목을 입력하고 설정 저장을 눌러 주세요.', 'error'); return; }
    localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
    try {
      const a = await init(c);
      await a.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    } catch (err) {
      console.error(err);
      if (!String(err.message || '').includes('reload required') && !String(err.message || '').includes('already initialized'))
        status('로그인에 실패했어요. Firebase Authentication에서 Google 로그인을 켜고 GitHub Pages 도메인을 승인했는지 확인해 주세요.', 'error');
    }
  });
  $('cloud-sign-out').addEventListener('click', async () => {
    try { if (auth) await auth.signOut(); } catch (err) { console.error(err); status('로그아웃에 실패했어요.', 'error'); }
  });
  function toastIfReady(message) { const el = $('toast'); if (!el) return; el.textContent = message; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2400); }
})();

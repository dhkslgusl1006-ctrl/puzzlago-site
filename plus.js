// Capacitor가 등록한 네이티브 Purchases 플러그인만 사용한다.
// 웹 미리보기는 로컬 개발 서버에서만 가능하다 (Capacitor의 localhost 제외).
window.PZ_PLUS = (() => {
  const cap = window.Capacitor;
  const native = !!cap?.isNativePlatform?.();
  const preview = !cap && location.protocol === 'http:' && ['127.0.0.1','localhost'].includes(location.hostname);
  const key = native && window.PZ_CONFIG?.revenueCat?.[cap.getPlatform()];
  const sdk = key && cap.Plugins?.Purchases;
  let terms = '';
  if (window.PZ_CONFIG?.termsUrl) try {
    const url = new URL(window.PZ_CONFIG.termsUrl);
    if (url.protocol === 'https:' && !url.username && !url.password) terms = url.href;
  } catch { /* 유효한 약관 주소가 없으면 구매를 열지 않는다. */ }
  let ready, entitlement, offers = [], busy = false, error = false, status = '';
  const pendingKey = 'puzzlago.plus.pending.' + (native ? cap.getPlatform() : 'web');
  let pending = false;
  if (sdk) try { pending = localStorage.getItem(pendingKey) === '1'; } catch {}
  const setPending = value => {
    pending = value;
    try {
      if (value) localStorage.setItem(pendingKey,'1');
      else localStorage.removeItem(pendingKey);
    } catch {}
  };
  const active = () => !!entitlement && (!entitlement.expirationDate || Date.parse(entitlement.expirationDate) > Date.now());
  async function request(action, pkg) {
    if (!sdk || busy) return;
    if (action==='buy' && (error || !terms || !offers.includes(pkg) || active() || pending)) throw Error('offer unavailable');
    status = '';
    busy = true;
    error = false;
    try {
      if (!ready) ready = sdk.configure({apiKey:key}).catch(e => { ready = null; throw e; });
      await ready;
      const {customerInfo} = await (action === 'buy' ? sdk.purchasePackage({aPackage:pkg}) :
        action === 'restore' ? sdk.restorePurchases() : sdk.getCustomerInfo());
      entitlement = customerInfo.entitlements.active.plus;
      if (active()) {
        setPending(false);
        offers = [];
      } else if (action==='buy') {
        setPending(true);
      }
      if (action==='restore' && !active() && !pending) status = 'empty';
      if (!active() && action !== 'buy') {
        offers = [];
        const {current} = await sdk.getOfferings();
        offers = [current?.monthly,current?.annual].filter(p =>
          ['MONTHLY','ANNUAL'].includes(p?.packageType) && p.product?.priceString?.trim());
      }
    } catch(e) {
      const code = String(e?.code);
      if (action === 'buy' && code === '20') setPending(true);
      else if (action === 'buy' && (e?.userCancelled || code==='1')) status = 'cancelled';
      else { error = true; status = 'error'; }
      throw e;
    } finally { busy = false; }
  }
  return {preview, enabled:!!sdk, active, request, terms,
    get status(){return status || (pending ? 'pending' : '');},
    get pending(){return pending;},
    clearPending(){ if (!busy && !active()) { setPending(false); status = ''; } }, get offers(){return offers;}, get busy(){return busy;}, get error(){return error;}};
})();

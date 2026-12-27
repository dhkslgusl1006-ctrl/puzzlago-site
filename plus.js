// Capacitor가 등록한 네이티브 Purchases 플러그인만 사용한다.
// 웹 미리보기는 로컬 개발 서버에서만 가능하다 (Capacitor의 localhost 제외).
window.PZ_PLUS = (() => {
  const cap = window.Capacitor;
  const native = !!cap?.isNativePlatform?.();
  const preview = !cap && location.protocol === 'http:' && ['127.0.0.1','localhost'].includes(location.hostname);
  const key = native && window.PZ_CONFIG?.revenueCat?.[cap.getPlatform()];
  const testOnly = native && cap.getPlatform()==='android' && window.PZ_CONFIG?.testStore===true;
  const testKey = typeof key==='string' && /^test_[a-zA-Z0-9_-]+$/.test(key);
  const sdk = key && (testOnly ? testKey : !String(key).startsWith('test_')) && cap.Plugins?.Purchases;
  const plans = native && window.PZ_CONFIG?.plusStore?.[cap.getPlatform()];
  let terms = '';
  if (window.PZ_CONFIG?.termsUrl) try {
    const url = new URL(window.PZ_CONFIG.termsUrl);
    if (url.protocol === 'https:' && !url.username && !url.password) terms = url.href;
  } catch { /* 유효한 약관 주소가 없으면 구매를 열지 않는다. */ }
  // 실제 한국 상품은 원화 가격까지 대조한다. Test Store는 가상 상품의 표시 통화를 쓴다.
  const catalog = [
    ['monthly','MONTHLY','P1M',3900], ['annual','ANNUAL','P1Y',39000]
  ];
  const saleOpen = !!sdk && (testOnly ? testKey && plans?.sales===false : !!terms && plans?.sales===true) &&
    [plans.monthly,plans.annual].every(id=>typeof id==='string' && id.trim() && id.trim()===id) &&
    plans.monthly !== plans.annual;
  const validOffer = (pkg, [slot,type,period,amount]) => {
    const p = pkg?.product;
    return saleOpen && pkg?.packageType === type && p?.identifier === plans[slot] &&
      p.subscriptionPeriod === period &&
      (testOnly ? Number.isFinite(p.price) && p.price > 0 && /^[A-Z]{3}$/.test(p.currencyCode) :
        p.currencyCode === 'KRW' && p.price === amount) &&
      typeof p.priceString === 'string' && !!p.priceString.trim();
  };
  let ready, entitlement, offers = [], busy = false, error = false, status = '';
  const pendingKey = 'puzzlago.plus.pending.' + (testOnly ? 'lab' : native ? cap.getPlatform() : 'web');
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
  let onUpdate, listening = false, revision = 0;
  let expiryTimer;
  function scheduleExpiry() {
    if (typeof setTimeout !== 'function') return;
    if (expiryTimer != null) clearTimeout(expiryTimer);
    const expires = Date.parse(entitlement?.expirationDate);
    if (!active() || !Number.isFinite(expires)) return;
    expiryTimer = setTimeout(() => {
      if (active()) return scheduleExpiry();
      if (expires !== Date.parse(entitlement?.expirationDate)) return;
      onUpdate?.('expired');
    }, Math.min(2147483647, Math.max(1, expires - Date.now() + 50)));
  }
  function update(info) {
    if (!info?.entitlements?.active) throw Error('missing entitlement status');
    const before = JSON.stringify(entitlement);
    const next = info.entitlements.active.plus;
    entitlement = testOnly && next?.isSandbox !== true ? null : next;
    scheduleExpiry();
    if (active()) {
      if (pending) setPending(false);
      offers = [];
    }
    return before !== JSON.stringify(entitlement);
  }
  async function subscribe() {
    if (listening || !sdk.addCustomerInfoUpdateListener) return;
    try {
      await sdk.addCustomerInfoUpdateListener(info => {
        if (!info?.entitlements?.active) return;
        revision++;
        if (!update(info)) return;
        status = '';
        error = false;
        if (!busy) onUpdate?.();
      });
      listening = true;
    } catch { /* 수동 확인과 앱 복귀 시 조회를 유지한다. */ }
  }
  async function request(action, pkg) {
    if (!sdk || busy) return;
    if (!['load','buy','restore','refresh'].includes(action)) throw Error('unknown action');
    if (action==='buy' && (error || !offers.includes(pkg) || !catalog.some(row=>validOffer(pkg,row)) || active() || pending)) throw Error('offer unavailable');
    status = '';
    busy = true;
    error = false;
    try {
      if (!ready) ready = sdk.configure({apiKey:key}).catch(e => { ready = null; throw e; });
      await ready;
      await subscribe();
      if (action==='refresh') await sdk.invalidateCustomerInfoCache?.();
      const started = revision;
      const {customerInfo} = await (action === 'buy' ? sdk.purchasePackage({aPackage:pkg}) :
        action === 'restore' ? sdk.restorePurchases() : sdk.getCustomerInfo());
      // 조회 시작 후 도착한 변경 알림을 이전 조회 응답으로 덮지 않는다.
      if (started===revision) update(customerInfo);
      if (started===revision && !active() && action==='buy') setPending(true);
      if (action==='restore' && !active() && !pending) status = 'empty';
      if (!active() && action !== 'buy') {
        offers = [];
        if (saleOpen && !pending) {
          const {current} = await sdk.getOfferings();
          if (active()) return;
          for (const row of catalog) {
            const pkg = current?.[row[0]];
            if (validOffer(pkg,row)) offers.push(pkg);
          }
        }
      }
    } catch(e) {
      const code = String(e?.code);
      if (action === 'buy' && code === '20' && !active()) setPending(true);
      else if (action === 'buy' && (e?.userCancelled || code==='1')) status = 'cancelled';
      else {
        error = true;
        status = action === 'buy' ? 'purchaseFailed' : action === 'restore' ? 'restoreFailed' : 'error';
      }
      throw e;
    } finally { busy = false; }
  }
  function membership() {
    if (!active()) return null;
    const id = entitlement.productIdentifier;
    const plan = entitlement.productPlanIdentifier;
    const match = catalog.find(([slot])=>plans?.[slot] &&
      (plans[slot] === id || (plan && plans[slot] === id + ':' + plan)));
    return {period:match?.[0], expires:entitlement.expirationDate, renew:entitlement.willRenew,
      issue:!!entitlement.billingIssueDetectedAt, sandbox:!!entitlement.isSandbox};
  }
  return {onChange(fn){onUpdate=fn;}, preview, testOnly, enabled:!!sdk, active, request, terms, membership, saleOpen,
    get status(){return status || (pending ? 'pending' : '');},
    get pending(){return pending;},
    clearNotice(){ if (!busy && !error && !pending) status = ''; },
    clearPending(){ if (!busy && !active()) { setPending(false); status = ''; } }, get offers(){return offers;}, get busy(){return busy;}, get error(){return error;}};
})();

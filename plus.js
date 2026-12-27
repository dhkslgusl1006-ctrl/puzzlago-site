// Capacitor가 등록한 네이티브 Purchases 플러그인만 사용한다.
// 웹 미리보기는 로컬 개발 서버에서만 가능하다 (Capacitor의 localhost 제외).
window.PZ_PLUS = (() => {
  const cap = window.Capacitor;
  const native = !!cap?.isNativePlatform?.();
  const preview = !cap && location.protocol === 'http:' && ['127.0.0.1','localhost'].includes(location.hostname);
  const key = native && window.PZ_CONFIG?.revenueCat?.[cap.getPlatform()];
  const sdk = key && cap.Plugins?.Purchases;
  const plans = native && window.PZ_CONFIG?.plusStore?.[cap.getPlatform()];
  let terms = '';
  if (window.PZ_CONFIG?.termsUrl) try {
    const url = new URL(window.PZ_CONFIG.termsUrl);
    if (url.protocol === 'https:' && !url.username && !url.password) terms = url.href;
  } catch { /* 유효한 약관 주소가 없으면 구매를 열지 않는다. */ }
  // 한국 시범 상품만 허용한다. 사용자에게는 스토어의 현지화 가격을 표시한다.
  const catalog = [
    ['monthly','MONTHLY','P1M',3900], ['annual','ANNUAL','P1Y',39000]
  ];
  const saleOpen = !!sdk && !!terms && plans?.sales === true &&
    [plans.monthly,plans.annual].every(id=>typeof id==='string' && id.trim() && id.trim()===id) &&
    plans.monthly !== plans.annual;
  const validOffer = (pkg, [slot,type,period,amount]) => {
    const p = pkg?.product;
    return saleOpen && pkg?.packageType === type && p?.identifier === plans[slot] &&
      p.subscriptionPeriod === period && p.currencyCode === 'KRW' && p.price === amount &&
      typeof p.priceString === 'string' && !!p.priceString.trim();
  };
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
    if (!['load','buy','restore'].includes(action)) throw Error('unknown action');
    if (action==='buy' && (error || !offers.includes(pkg) || !catalog.some(row=>validOffer(pkg,row)) || active() || pending)) throw Error('offer unavailable');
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
        if (saleOpen && !pending) {
          const {current} = await sdk.getOfferings();
          for (const row of catalog) {
            const pkg = current?.[row[0]];
            if (validOffer(pkg,row)) offers.push(pkg);
          }
        }
      }
    } catch(e) {
      const code = String(e?.code);
      if (action === 'buy' && code === '20') setPending(true);
      else if (action === 'buy' && (e?.userCancelled || code==='1')) status = 'cancelled';
      else { error = true; status = 'error'; }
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
  return {preview, enabled:!!sdk, active, request, terms, membership, saleOpen,
    get status(){return status || (pending ? 'pending' : '');},
    get pending(){return pending;},
    clearPending(){ if (!busy && !active()) { setPending(false); status = ''; } }, get offers(){return offers;}, get busy(){return busy;}, get error(){return error;}};
})();

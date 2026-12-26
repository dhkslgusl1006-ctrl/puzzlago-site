// Capacitor가 등록한 네이티브 Purchases 플러그인만 사용한다.
// 웹 미리보기는 로컬 개발 서버에서만 가능하다 (Capacitor의 localhost 제외).
window.PZ_PLUS = (() => {
  const cap = window.Capacitor;
  const native = !!cap?.isNativePlatform?.();
  const preview = !cap && location.protocol === 'http:' && ['127.0.0.1','localhost'].includes(location.hostname);
  const key = native && window.PZ_CONFIG?.revenueCat?.[cap.getPlatform()];
  const sdk = key && cap.Plugins?.Purchases;
  let ready, entitlement, offers = [], busy = false, error = false;
  const active = () => !!entitlement && (!entitlement.expirationDate || Date.parse(entitlement.expirationDate) > Date.now());
  async function request(action, pkg) {
    if (!sdk || busy) return;
    busy = true;
    error = false;
    try {
      if (!ready) ready = sdk.configure({apiKey:key}).catch(e => { ready = null; throw e; });
      await ready;
      const {customerInfo} = await (action === 'buy' ? sdk.purchasePackage({aPackage:pkg}) :
        action === 'restore' ? sdk.restorePurchases() : sdk.getCustomerInfo());
      entitlement = customerInfo.entitlements.active.plus;
      if (!active() && action === 'load') {
        offers = [];
        const {current} = await sdk.getOfferings();
        offers = [current?.monthly,current?.annual].filter(Boolean);
      }
    } catch(e) {
      error = true;
      throw e;
    } finally { busy = false; }
  }
  return {preview, enabled:!!sdk, active, request, get offers(){return offers;}, get busy(){return busy;}, get error(){return error;}};
})();

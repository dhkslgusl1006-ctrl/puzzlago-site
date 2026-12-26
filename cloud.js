/* 퍼즐라고 계정 연결 (Supabase)
   - 손님: 지금처럼 기기 안(localStorage)에만 저장해요.
   - 카카오·구글로 저장하면 기록이 계정에 올라가고, 코인·별·연속 출석은 서버 함수(pz_*)가 계산해요.
   - 안드로이드 앱(Capacitor): 구글은 앱 안 웹뷰 로그인을 막아서, 로그인 창을 외부 브라우저(Custom Tab)로 열고
     com.puzzlago.app://login?code=... 로 앱에 돌아오면 그 code를 세션으로 바꿔요(PKCE).
     Browser, App 플러그인이 없는 옛 앱에서는 로그인을 끄고 기기에만 저장해요. */
(() => {
  const cfg = window.PZ_CONFIG || {};
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const P = (window.Capacitor && window.Capacitor.Plugins) || {};
  const APP_RETURN = 'com.puzzlago.app://login';
  // Apple 로그인 준비 전에는 iOS에서 손님으로 플레이한다.
  if (native && window.Capacitor.getPlatform() === 'ios' && !cfg.appleLogin) {
    window.PZ_CLOUD = { enabled: false };
    return;
  }
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase || (native && !(P.Browser && P.App))) { window.PZ_CLOUD = { enabled: false }; return; }
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: !native, storageKey: 'puzzlago.auth' }
  });
  // 앱: 외부 브라우저에서 로그인하고 돌아온 주소를 받아 세션으로 바꿔요
  const returned = new Set();
  const onReturn = async url => {
    if (!url || !/^com\.puzzlago\.app:\/\/login\/?\?/.test(url)) return;
    const q = new URL(url).searchParams;
    const code = q.get('code');
    if (!code || returned.has(code)) { if (q.get('error')) window.dispatchEvent(new CustomEvent('pz-login-failed')); return; }
    returned.add(code);
    try { await P.Browser.close(); } catch {}
    if (returned.size > 10) returned.delete(returned.values().next().value);
    try {
      const { error } = await sb.auth.exchangeCodeForSession(code);
      if (error) throw error;
    } catch { window.dispatchEvent(new CustomEvent('pz-login-failed')); }
  };
  if (native) {
    P.App.addListener('appUrlOpen', e => onReturn(e && e.url));
    // 로그인하는 동안 앱이 종료됐다가 돌아온 주소로 새로 켜진 경우
    // 로그인하지 않고 브라우저를 닫으면 버튼을 다시 눌 수 있게 화면을 새로 그려요
    P.Browser.addListener('browserFinished', () => setTimeout(() => window.dispatchEvent(new CustomEvent('pz-login-closed')), 300));
    P.App.getLaunchUrl().then(r => onReturn(r && r.url)).catch(() => { });
  }
  // 카카오는 이메일 권한이 없는 앱이라 닉네임과 프로필 사진만 요청해요(KOE205 방지)
  const scopesOf = provider => provider === 'kakao' ? { scopes: 'profile_nickname profile_image' } : {};
  const signIn = async provider => {
    if (!native) return sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname, ...scopesOf(provider) } });
    const { data, error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: APP_RETURN, skipBrowserRedirect: true, ...scopesOf(provider) } });
    if (error) return { error };
    await P.Browser.open({ url: data.url });
    return { error: null };
  };
  // 서버 호출은 한 줄로 세워서 순서대로 보내요. 늦게 온 옛 응답이 새 상태를 덮지 않게.
  let chain = Promise.resolve();
  const call = (fn, args = {}, ownerId) => {
    const run = chain.catch(() => { }).then(async () => {
      // 큐를 기다리는 사이 계정이 바뀌면 앞 계정의 요청을 보내지 않는다.
      if (ownerId) {
        const { data, error } = await sb.auth.getSession();
        if (error || data.session?.user?.id !== ownerId) throw Error('session changed');
      }
      const { data, error } = await sb.rpc(fn, args);
      if (error) throw error;
      return data;
    });
    chain = run;
    return run;
  };
  window.PZ_CLOUD = {
    enabled: true,
    call,
    signIn,
    async signOut(id) {
      const {data,error} = await sb.auth.getSession();
      if (error) throw error;
      if (!data.session) return;
      if (data.session.user.id !== id) throw Error('session changed');
      return sb.auth.signOut({scope:'local'});
    },
    // onAuthStateChange 안에서 바로 서버를 부르면 멈출 수 있어서 다음 차례로 미뤄요
    onAuth: cb => sb.auth.onAuthStateChange((ev, s) => setTimeout(() => cb(ev, s ? s.user : null), 0)),
    provider: u => (u && u.app_metadata && u.app_metadata.provider) || ''
  };
})();

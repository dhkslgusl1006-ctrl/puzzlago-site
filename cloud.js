/* 퍼즐라고 계정 연결 (Supabase)
   - 손님: 지금처럼 기기 안(localStorage)에만 저장해요.
   - 카카오·구글로 저장하면 기록이 계정에 올라가고, 코인·별·연속 출석은 서버 함수(pz_*)가 계산해요.
   - 안드로이드 앱(Capacitor) 안에서는 아직 끄고 웹에서만 켜요. 앱은 외부 브라우저 로그인 연결이 따로 필요해요. */
(() => {
  const cfg = window.PZ_CONFIG || {};
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase || native) { window.PZ_CLOUD = { enabled: false }; return; }
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'puzzlago.auth' }
  });
  // 서버 호출은 한 줄로 세워서 순서대로 보내요. 늦게 온 옛 응답이 새 상태를 덮지 않게.
  let chain = Promise.resolve();
  const call = (fn, args = {}) => {
    const run = chain.catch(() => { }).then(async () => {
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
    signIn: provider => sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } }),
    signOut: () => sb.auth.signOut(),
    // onAuthStateChange 안에서 바로 서버를 부르면 멈출 수 있어서 다음 차례로 미뤄요
    onAuth: cb => sb.auth.onAuthStateChange((ev, s) => setTimeout(() => cb(ev, s ? s.user : null), 0)),
    provider: u => (u && u.app_metadata && u.app_metadata.provider) || ''
  };
})();

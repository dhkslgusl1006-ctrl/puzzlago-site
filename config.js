/* 퍼즐라고 서버 설정
   Supabase 대시보드 > Project Settings > API 에서 두 값을 복사해 넣어요.
   - supabaseUrl: Project URL (예: https://abcd1234.supabase.co)
   - supabaseAnonKey: anon public 키 또는 새 publishable 키(sb_publishable_..., 공개돼도 되는 키예요. service_role 키는 절대 넣지 마세요)
   둘 중 하나라도 비어 있으면 로그인 버튼이 숨겨지고, 지금처럼 기기 안에만 저장돼요. */
window.PZ_CONFIG = {
  // Apple Services ID와 Supabase Apple 공급자 설정 후 켭니다.
  appleLogin: false,
  // RevenueCat 앱별 공개 SDK 키. 비워 두면 스토어 결제를 시작하지 않아요.
  revenueCat: { android: '', ios: '' },
  termsUrl: '',
  // 실제 스토어 상품 ID가 확정되기 전에는 판매하지 않는다.
  plusStore: {
    android: { sales: false, monthly: '', annual: '' },
    ios: { sales: false, monthly: '', annual: '' }
  },
  supabaseUrl: 'https://oxrzbmpsnuqejqrdhdmu.supabase.co',
  supabaseAnonKey: 'sb_publishable_FKyCoGGmco1YIugovZkxuA_M3TgaYvj'
};

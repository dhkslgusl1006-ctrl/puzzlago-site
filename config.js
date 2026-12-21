/* 퍼즐라고 서버 설정
   Supabase 대시보드 > Project Settings > API 에서 두 값을 복사해 넣어요.
   - supabaseUrl: Project URL (예: https://abcd1234.supabase.co)
   - supabaseAnonKey: anon public 키 (공개돼도 되는 키예요. service_role 키는 절대 넣지 마세요)
   둘 중 하나라도 비어 있으면 로그인 버튼이 숨겨지고, 지금처럼 기기 안에만 저장돼요. */
window.PZ_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: ''
};

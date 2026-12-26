// 날짜별 완료 기록은 기존 계정 동기화에 포함된다. 별도의 성장 잔액은 저장하지 않는다.
window.PZ_ISLAND = (() => {
  const stages = [[0,'모래톱'],[1,'작은 무인도'],[3,'야자수 해변'],[7,'바닷가 오두막'],[14,'등대 언덕'],[30,'작은 마을'],[60,'햇살 항구'],[100,'바다 왕국'],[365,'전설의 섬']];
  function progress(state) {
    const days = Math.max(state.plays || 0, Object.keys(state.log).length);
    const level = stages.findLastIndex(([n]) => days >= n);
    const [start, name] = stages[level], next = stages[level + 1];
    return { days, level, name, next, percent: next ? 100 * (days-start)/(next[0]-start) : 100 };
  }
  function art(level) {
    const house = (x,y,s,c) => `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-21" y="-24" width="42" height="25" rx="3" fill="#fff6da"/>
      <path d="M-26-23L-8-43H10L26-23Z" fill="${c}"/><path d="M-14-23L1-43"/>
      <path d="M-6 0V-10a6 6 0 0 1 12 0V0" fill="#a36646"/><path d="M11-12h5m-32 0h5" stroke-width="5"/></g>`;
    const palm = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-5 0Q10-32-4-58Q19-33 5 0Z" fill="#d39956"/>
      <path d="M0-53Q-27-80-41-47Q-20-55-7-49Q-32-51-28-26Q-12-44 0-47Q19-42 24-29Q31-48 8-52Q26-58 40-46Q31-74 3-56Q5-75-14-75Z" fill="#2ab687"/>
      <circle cy="-49" r="5" fill="#b96735"/></g>`;
    return `<svg class="seascape" viewBox="0 0 360 204" aria-hidden="true" fill="none" stroke="#193e42" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      <path fill="${level===8?'#243e63':'#a5e6eb'}" stroke="none" d="M0 0h360v204H0z"/>
      <circle cx="287" cy="41" r="22" fill="#ffcf61" stroke="#fffae7" stroke-width="5"/>
      <path d="M25 50q0-11 14-10a17 17 0 0 1 33-3q18-3 18 13zM248 72q0-10 12-10q11-23 25-3q17-1 17 13z" fill="#fffdf4" stroke="none"/>
      <path d="M108 35q6-2 10 5q3-7 10-6m8-12q5-1 8 4q4-5 8-5" stroke="${level===8?'white':'#346672'}"/>
      <path fill="#50cbbf" stroke="none" d="M0 103h360v101H0z"/>
      <path d="M0 103h360M12 124h34m-19 7h7m278-12h27M46 182h26m220 7h36M7 156h17m82 37h12" stroke="#e2fff3"/>
      <ellipse cx="178" cy="147" rx="${level?137:72}" ry="35" fill="#8ce5d5" stroke="#f4fff5" stroke-width="4"/>
      <g transform="translate(177 145) scale(${level?1:0.48} ${level?1:0.6})">
       <path d="M-121 2C-126-22-63-42-25-38Q62-53 110-13C164 23 51 30-34 27Q-117 24-121 2Z" fill="#ffdb8d"/>
       ${level ? '<path d="M-103-6Q-77-42-36-39Q12-72 56-39Q99-33 102-11Q98 4 50 0Q24-6-8 4Q-88 16-103-6Z" fill="#91d578"/>' : ''}
       <path d="M-65 16h8m69-5h8m54 1h3" stroke="#da9041"/>
      </g>
      ${level>=8?'<path d="M45 19v14m-7-7h14m164-15v14m-7-7h14m108 33v17m-8-8h16M85 77v9m-5-4h10" stroke="#ffda69" stroke-width="4"/>':''}
      ${level>=7?'<path d="M132 110V55h-5V40h9v6h8v-6h9v6h8v-6h10v15h-6v55h-33M146 40V15l21 7-21 6" fill="#ffd477"/><path d="M148 65v9" stroke-width="6"/>':''}
      ${level>=4?'<path d="M210 120l8-63h18l8 63Z" fill="#fff9db"/><path d="M216 74h22l2 15h-26zM211 57h32v6h-32zm2-15 14-12 14 12z" fill="#fa785b"/><path d="M218 42h18v15h-18z" fill="#ffd150"/><path d="M227 103v8" stroke-width="6"/>':''}
      ${level>=5?house(185,113,.79,'#5bcabd')+house(224,139,.83,'#ee8851'):''}
      ${level>=2?palm(108,135,1.04)+palm(260,132,.6):''}
      ${level>=3?house(156,139,1.12,'#ff8253'):''}
      ${level>=6?'<path d="M191 142h19l26 33h-28z" fill="#c58b50"/><path d="M199 153h18m-12 11h21m-18 9v9m28-9v8"/><path d="M267 159h52l-10 12h-31z" fill="#fe8352"/><path d="M290 159v-40l23 34h-23" fill="#fffbea"/>':''}
      <path d="M41 143l6-10 8 3 3 9zM52 146l8-7 8 8z" fill="#789da0"/>
      <path d="M130 183q7 6 15 0q7 6 15 0m85 9h12" stroke="#faffef"/>
    </svg>`;
  }
  return {stages,progress,art};
})();

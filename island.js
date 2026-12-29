// 날짜별 완료 기록은 기존 계정 동기화에 포함된다. 별도의 성장 잔액은 저장하지 않는다.
window.PZ_ISLAND = (() => {
  const stages = [[0,'모래톱'],[1,'작은 무인도'],[3,'야자수 해변'],[7,'바닷가 오두막'],[14,'등대 언덕'],[30,'작은 마을'],[60,'햇살 항구'],[100,'바다 왕국'],
    [130,'꽃길 정원'],[160,'산호 해변'],[190,'하늘 축제'],[220,'갈매기 포구'],
    [250,'무지개 만'],[280,'돌고래 곶'],[310,'노을 항구'],[340,'달빛 왕국'],[365,'전설의 섬']];
  function progress(state) {
    const days = Math.max(state.plays || 0, Object.keys(state.log).length);
    const level = stages.findLastIndex(([n]) => days >= n);
    const [start, name] = stages[level], next = stages[level + 1];
    return { days, level, name, next, percent: next ? 100 * (days-start)/(next[0]-start) : 100 };
  }
  // 장식은 각 구역에 하나씩. 저장 데이터에서는 목록에 있는 ID만 읽는다.
  const zones = {beach:'해변',sea:'바다',sky:'하늘'};
  const decor = [
    {id:'parasol', zone:'beach', name:'산호 파라솔', need:1, shape:`
      <ellipse cx="0" cy="19" rx="21" ry="4" fill="#b87342" opacity=".4" stroke="none"/>
      <g transform="rotate(-13 0 18)"><path d="M0 18V-22" stroke-width="3"/>
      <path d="M-24 0Q-22-17 0-18Q22-17 24 0Q18 6 12 0Q0 7-12 0Q-18 6-24 0Z" fill="#ff7967"/>
      <path d="M-12 0Q-11-11 0-18Q11-11 12 0Q0 7-12 0Z" fill="#fff5db"/></g>
      <path d="M5 16h17l5 5H10Z" fill="#7ad5d2"/>`},
    {id:'sail', zone:'sea', name:'귤빛 돛단배', need:2, shape:`
      <path d="M-2 12V-24L10-20-2-16" fill="#ff7861"/>
      <path d="M-6-15-21 6H-6Z" fill="#fff9dc"/><path d="M2-12Q15-5 18 6H2Z" fill="#ffba3d"/>
      <path d="M-23 10H22L15 19H-14Z" fill="#ed7859"/>
      <path d="M-25 20q6 4 12 0t12 0t12 0t12 0" stroke="#f4ffff" stroke-width="3"/>`},
    {id:'balloon', zone:'sky', name:'딸기 열기구', need:3, shape:`
      <path d="M-8 6-5 16H5L8 6" /><path d="M-6 16H6L4 23H-4Z" fill="#cb884a"/>
      <path d="M-7 9C-28-5-17-24 0-24S28-5 7 9Z" fill="#ff7864"/>
      <path d="M-3 9C-10-4-8-24 0-24S10-4 3 9Z" fill="#ffe48a"/>
      <path d="M-17-5H17" stroke="#fff5d6" stroke-width="3"/>`},
    {id:'shell', zone:'beach', name:'진주 조개', need:5, shape:`
      <path d="M-12 10-22-5Q-24-12-16-12Q-13-21-6-17Q0-24 6-17Q13-21 16-12Q24-12 22-5L12 10Z" fill="#ffb1bc"/>
      <path d="M-15-9-6 6M-6-13-2 6M6-13 2 6M15-9 6 6" stroke="#b64e69"/>
      <ellipse cy="12" rx="23" ry="8" fill="#ed7e96"/><circle cy="3" r="10" fill="#c9dcff"/>
      <circle cx="-3" r="4" stroke="none" fill="white"/><path d="M19-24v10m-5-5h10" stroke="#fff3af" stroke-width="3"/>`},
    {id:'whale', zone:'sea', name:'아기 고래', need:7, shape:`
      <path d="M-23 12Q-23-9-6-8Q7-8 12 6L19 3Q11 0 12-8Q19-9 21-4Q24-10 29-9Q30 0 24 3Q23 18 1 19H-13Z" fill="#648fe1"/>
      <path d="M-21 11Q-8 14 7 10Q6 20-9 20Q-20 20-21 11Z" fill="#fff6de"/>
      <circle cx="-12" cy="4" r="1.5" fill="#193e42"/><path d="M-4-12Q-7-22-14-20M-2-12Q0-23 6-21M-26 20H20" stroke="#f3ffff" stroke-width="3"/>`},
    {id:'kite', zone:'sky', name:'별빛 가오리연', need:10, shape:`
      <path d="M-1 11Q-6 24 14 20T29 30" stroke-width="1.6"/>
      <path d="M-4-25 19-9-1 13-22-3Z" fill="#947ddd"/>
      <path d="M-4-25-2-6-22-3ZM-2-6 19-9-1 13Z" fill="#ffcd56"/>
      <path d="M3 16 12 24 13 16 3 24Z" fill="#ff8b7b"/>
      <path d="M-2-14 0-9 6-8 2-4 3 1-2-2-7 1-6-4-10-8-4-9Z" fill="#fff5c7" stroke-width="1.2"/>`}
  ];
  function available(selection, pearls) {
    return Object.fromEntries(decor.filter(d => d.need<=pearls && selection?.[d.zone]===d.id).map(d=>[d.zone,d.id]));
  }
  function scenery(level, selection) {
    // 항구가 생기면 배 앞쪽으로 옮기고 무지개가 생기면 구름 위로 올린다.
    const positions = {sky:stages[level][0]>=250?'85 26':'51 45', sea:level>=6?'328 175':'326 137', beach:level?'145 149':'170 145'};
    return decor.filter(d=>selection?.[d.zone]===d.id).map(d=>
      `<g data-ornament="${d.id}" transform="translate(${positions[d.zone]}) scale(${d.zone==='beach' ? .8 : 1})" stroke-width="2.2">${d.shape}</g>`
    ).join('');
  }
  // 주간 깃발은 진주 장식, 성장 단계와 별도로 적용한다.
  const flags = [
    {id:'wave',name:'파도',color:'#147e97',symbol:'<path d="M5 16q8-13 17-5-7-1-7 5 4 6 12 1-8 11-22 3Z" fill="#dcffff"/><path d="M6 25q5 3 10 0t10 0" fill="none" stroke="#9af3de" stroke-width="2"/>'},
    {id:'star',name:'샛별',color:'#574094',symbol:'<path d="m16 5 3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1Z" fill="#ffe080"/>'},
    {id:'sun',name:'해돋이',color:'#d95044',symbol:'<path d="M7 20a9 9 0 0 1 18 0" fill="#ffdf78"/><path d="M5 21h22m-18 4h14M16 5v3M5 10l2 2m18 0 2-2" fill="none" stroke="#fffaf0" stroke-width="2"/>'},
    {id:'compass',name:'나침반',color:'#087566',symbol:'<circle cx="16" cy="17" r="10" fill="#fcf5dc"/><path d="M22 6 19 19 10 28 13 15Z" fill="#ef7459"/><path d="m10 28 3-13 6 4Z" fill="#234458"/><circle cx="16" cy="17" r="2" fill="#fff"/>'}
  ];
  function pennant(id) {
    const flag=flags.find(f=>f.id===id);
    if (!flag) return '';
    return `<g data-pennant="${flag.id}" stroke="#183d42" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M2 2h28v38l-14-6-14 6Z" fill="${flag.color}"/>
      <path d="M5 5v30l11-5 11 5V5" stroke="white" opacity=".6" stroke-width="1" fill="none"/>
      <g stroke="none">${flag.symbol}</g><path d="M1 2h30" stroke-width="4"/><path d="M1 2h30" stroke="#ffcb71" stroke-width="2"/></g>`;
  }
  function art(level, selection, flag) {
    const days = stages[level][0], night = days >= 340, sunset = days >= 310 && !night;
    const flower = (x,y,color) => `<g transform="translate(${x} ${y})" stroke-width="1.4">
      <path d="M0 0v9l5-4" stroke="#187654"/><path d="M-3-3a3 3 0 0 1 6 0a3 3 0 0 1 0 6a3 3 0 0 1-6 0a3 3 0 0 1 0-6" fill="${color}"/><circle r="2" fill="#ffcf61"/></g>`;
    const house = (x,y,s,c) => `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-21" y="-24" width="42" height="25" rx="3" fill="#fff6da"/>
      <path d="M-26-23L-8-43H10L26-23Z" fill="${c}"/><path d="M-14-23L1-43"/>
      <path d="M-6 0V-10a6 6 0 0 1 12 0V0" fill="#a36646"/><path d="M11-12h5m-32 0h5" stroke-width="5"/></g>`;
    const palm = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-5 0Q10-32-4-58Q19-33 5 0Z" fill="#d39956"/>
      <path d="M0-53Q-27-80-41-47Q-20-55-7-49Q-32-51-28-26Q-12-44 0-47Q19-42 24-29Q31-48 8-52Q26-58 40-46Q31-74 3-56Q5-75-14-75Z" fill="#2ab687"/>
      <circle cy="-49" r="5" fill="#b96735"/></g>`;
    return `<svg class="seascape" viewBox="0 0 360 204" aria-hidden="true" fill="none" stroke="#193e42" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      <path fill="${night?'#243e63':sunset?'#ffb292':days>=280?'#91d6ef':'#a5e6eb'}" stroke="none" d="M0 0h360v204H0z"/>
      ${days>=250?'<g stroke-width="6"><path d="M8 91a56 56 0 0 1 112 0" stroke="#ff8972"/><path d="M14 91a50 50 0 0 1 100 0" stroke="#ffe18e"/><path d="M20 91a44 44 0 0 1 88 0" stroke="#51c5af"/></g>':''}
      <circle cx="287" cy="${sunset?84:41}" r="22" fill="${night?'#fff5c2':'#ffcf61'}" stroke="#fffae7" stroke-width="5"/>
      <path d="M25 50q0-11 14-10a17 17 0 0 1 33-3q18-3 18 13zM248 72q0-10 12-10q11-23 25-3q17-1 17 13z" fill="#fffdf4" stroke="none"/>
      <path d="M108 35q6-2 10 5q3-7 10-6m8-12q5-1 8 4q4-5 8-5" stroke="${night?'white':'#346672'}"/>
      ${night?'<circle cx="297" cy="34" r="19" fill="#243e63" stroke="none"/><path d="M182 17h8m-4-4v8m145 44h8m-4-4v8m-90-49h6m-3-3v6" stroke="#fff8b7"/>':''}
      <path fill="${night?'#277493':sunset?'#53adae':'#50cbbf'}" stroke="none" d="M0 103h360v101H0z"/>
      <path d="M0 103h360M12 124h34m-19 7h7m278-12h27M46 182h26m220 7h36M7 156h17m82 37h12" stroke="#e2fff3"/>
      <ellipse cx="178" cy="147" rx="${level?137:72}" ry="35" fill="#8ce5d5" stroke="#f4fff5" stroke-width="4"/>
      <g transform="translate(177 145) scale(${level?1:0.48} ${level?1:0.6})">
       <path d="M-121 2C-126-22-63-42-25-38Q62-53 110-13C164 23 51 30-34 27Q-117 24-121 2Z" fill="#ffdb8d"/>
       ${level ? '<path d="M-103-6Q-77-42-36-39Q12-72 56-39Q99-33 102-11Q98 4 50 0Q24-6-8 4Q-88 16-103-6Z" fill="#91d578"/>' : ''}
       <path d="M-65 16h8m69-5h8m54 1h3" stroke="#da9041"/>
      </g>
      ${days>=365?'<path d="M45 19v14m-7-7h14m164-15v14m-7-7h14m108 33v17m-8-8h16M85 77v9m-5-4h10" stroke="#ffda69" stroke-width="4"/>':''}
      ${level>=7?'<path d="M132 110V55h-5V40h9v6h8v-6h9v6h8v-6h10v15h-6v55h-33M146 40V15l21 7-21 6" fill="#ffd477"/><path d="M148 65v9" stroke-width="6"/>':''}
      ${level>=4?'<path d="M210 120l8-63h18l8 63Z" fill="#fff9db"/><path d="M216 74h22l2 15h-26zM211 57h32v6h-32zm2-15 14-12 14 12z" fill="#fa785b"/><path d="M218 42h18v15h-18z" fill="#ffd150"/><path d="M227 103v8" stroke-width="6"/>':''}
      ${level>=5?house(185,113,.79,'#5bcabd')+house(224,139,.83,'#ee8851'):''}
      ${level>=2?palm(108,135,1.04)+palm(260,132,.6):''}
      ${level>=3?house(156,139,1.12,'#ff8253'):''}
      ${level>=6?'<path d="M191 142h19l26 33h-28z" fill="#c58b50"/><path d="M199 153h18m-12 11h21m-18 9v9m28-9v8"/><path d="M267 159h52l-10 12h-31z" fill="#fe8352"/><path d="M290 159v-40l23 34h-23" fill="#fffbea"/>':''}
      <path d="M41 143l6-10 8 3 3 9zM52 146l8-7 8 8z" fill="#789da0"/>
      ${days>=130?flower(71,141,'#ff907d')+flower(85,145,'#fff')+flower(100,141,'#ffc756')+flower(242,134,'#ff907d'):''}
      ${days>=160?'<path d="M90 195v-19m0 9q-12 0-12-10m12 16q12-1 12-12m-17 4v-11" stroke="#ff846f" stroke-width="5"/>':''}
      ${days>=190?'<path d="M110 65q37 44 102 6" stroke-width="2"/><path d="M118 73l4 14 9-6m14 5 6 12 8-11m14 0 9 10 5-13m10-4 10 7 3-15" stroke-width="1.7" fill="#ffd479"/>':''}
      ${days>=220?'<path d="M259 88q7-5 15 3 3-10 12-9m18 14q6-6 13 1 6-9 12-6"/>':''}
      ${days>=280?'<path d="M10 156q5-21 22-25l-4-7 12 6q9-1 14 5l7 2-3 4q-13-4-19 3l-1 6-7-4q-8 2-14 10" fill="#78add6" stroke-width="2"/><circle cx="48" cy="135" r="1"/><path d="M5 155l8 3 9-2" stroke="#fff"/>':''}
      ${days>=365?'<path d="M115 34l-6-21 13 9 7-17 9 16 12-10-6 23z" fill="#ffcb4c" transform="translate(70 7) scale(.84)"/><path d="M264 188h54m-21-9h20m-38 16h19" stroke="#ffe18e"/>':''}
      <path d="M130 183q7 6 15 0q7 6 15 0m85 9h12" stroke="#faffef"/>
      ${scenery(level, selection)}
      ${flag ? `<g transform="translate(3 0) scale(.82)">${pennant(flag)}</g>` : ''}
    </svg>`;
  }
  return {stages,progress,art,zones,decor,available,flags,pennant};
})();

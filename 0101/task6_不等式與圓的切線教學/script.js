/* ===== 版型小工具 ===== */
const hero=(src,title,lead,f)=>`
  <div class="hero"><span class="src">${src}</span><h2>${title}</h2><p class="lead">${lead}</p>
  ${f?`<div class="formula">${formula(f)}</div>`:""}</div>`;
const formula=parts=>parts.map(p=>/^[＋→＝+÷×]$/.test(p)?`<i>${p}</i>`:`<span>${p}</span>`).join("");
const sec=(title,note)=>`<h3 class="sec-title">${title}</h3>${note?`<p class="sec-note">${note}</p>`:""}`;
const list=items=>`<ul>${items.map(t=>`<li>${t}</li>`).join("")}</ul>`;
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const eq=(...p)=>`<div class="eq">${p.map(x=>`<span>${x}</span>`).join("")}</div>`;
const ans=x=>`<span class="ans">${x}</span>`;
const think=(q,a)=>`<details class="think"><summary>${q}</summary><div>${a}</div></details>`;
const card=(no,q,body)=>`<div class="card">${no?`<span class="qno">${no}</span>`:""}<p class="ask">${q}</p>${body}</div>`;
const go=(tab,text)=>`<button class="link" data-go="${tab}">${text}</button>`;
const stats=o=>`<div class="stats">${o.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join("")}</div>`;
const tb=(h,rows)=>`<div class="scroll"><table class="table"><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
const $=s=>document.querySelector(s);
const nf=(x,d=2)=>{const r=+x.toFixed(d);return String(Object.is(r,-0)?0:r).replace("-","−");};
/* 數線：seg=[起,迄,起點是否含,終點是否含]，null＝往外延伸 */
const nl=({lo,hi,ticks,seg,label})=>{const X=v=>30+(v-lo)/(hi-lo)*460;
  return `<svg class="nl" viewBox="0 0 520 62" role="img" aria-label="${label}"><line class="ax" x1="10" y1="24" x2="510" y2="24"/>
  ${seg.map(([a,b])=>`<line class="on" x1="${a===null?10:X(a)}" y1="24" x2="${b===null?510:X(b)}" y2="24"/>`).join("")}
  ${ticks.map(([v,t,up])=>`<line class="ax" x1="${X(v)}" y1="18" x2="${X(v)}" y2="30"/><text x="${X(v)}" y="${up?11:53}" text-anchor="middle">${t}</text>`).join("")}
  ${seg.map(([a,b,p,q])=>[[a,p],[b,q]].filter(e=>e[0]!==null).map(([v,c])=>`<circle class="${c?"full":"hole"}" cx="${X(v)}" cy="24" r="6.5"/>`).join("")).join("")}</svg>`;};

/* ===== 測驗 ===== */
const quizHTML=(set,id)=>set.map((q,i)=>{const mu=Array.isArray(q.a);return `<div class="quiz" data-i="${i}"><span class="qno">${q.tag}</span><p class="ask">${q.q}</p>${q.fig||""}
  ${q.hint?think("給我提示",`<p>${q.hint}</p>`):""}<div class="opts${mu?" multi":""}">${q.o.map((o,j)=>`<button data-j="${j}"${mu?' aria-pressed="false"':""}>${o}</button>`).join("")}</div>${mu?`<button class="send" disabled>對答案</button>`:""}<div class="fbk" aria-live="polite"></div></div>`;}).join("");
function initQuiz(root,set,done){
  const show=(box,q,ok,body)=>{box.querySelector(".fbk").innerHTML=`<div class="fb"><p><strong>${ok?"✓ 答對了":"✕ 再想一下"}</strong></p>${body}<p>對應觀念：${go(q.back,tabName[q.back])}</p></div>`;if(done)done(+box.dataset.i,ok);};
  root.addEventListener("click",e=>{
    const box=e.target.closest(".quiz");if(!box)return;
    const q=set[+box.dataset.i],b=e.target.closest(".opts button"),all=[...box.querySelectorAll(".opts button")];
    if(Array.isArray(q.a)){
      if(b&&!b.disabled){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true");box.querySelector(".send").disabled=!all.some(x=>x.getAttribute("aria-pressed")==="true");}
      if(e.target.matches(".send")){
        e.target.disabled=true;let miss=0;
        all.forEach((x,k)=>{const sel=x.getAttribute("aria-pressed")==="true",r=q.a.includes(k);if(sel!==r)miss++;x.disabled=true;if(r)x.classList.add("right");else if(sel)x.classList.add("wrong");});
        show(box,q,!miss,`${miss?`<p class="trap">有 ${miss} 個選項判斷錯。</p>`:""}<ul>${q.ex.map((t,k)=>`<li>(${k+1}) ${q.a.includes(k)?"✓":"✕"} ${t}</li>`).join("")}</ul>`);
      }
      return;
    }
    if(!b||b.disabled)return;
    const j=+b.dataset.j,ok=j===q.a;
    all.forEach((x,k)=>{x.disabled=true;if(k===q.a)x.classList.add("right");else if(k===j)x.classList.add("wrong");});
    show(box,q,ok,`${!ok&&q.trap?.[j]?`<p class="trap">${q.trap[j]}</p>`:""}<p>${q.why}</p>`);
  });
}

const tabName={map:"方法地圖",tangent:"圓的切線",cauchy:"柯西不等式",abs:"絕對值與多項式",logs:"對數與三角",region:"直線、圓與範圍",extreme:"最大與最小",review:"總複習"};

/* ===== 學測題庫：題意改寫 ===== */
const bank=[
/* 絕對值與多項式 */
{id:"111B1",g:"abs",no:"單選 1",rate:74,t:"絕對值：分兩段",q:"滿足 2|x| ＋ x ＜ 10 的整數 x 有幾個？",
 idea:"絕對值裡面是 x，所以以 0 為界分兩段，把絕對值拿掉。",
 steps:["<b>x ≥ 0：</b>2x ＋ x ＜ 10，x ＜ 10/3，整數是 0、1、2、3，共 4 個。","<b>x ＜ 0：</b>−2x ＋ x ＜ 10，−x ＜ 10，乘 −1 要變號，x ＞ −10，整數是 −9 到 −1，共 9 個。","4 ＋ 9 ＝ 13。"],a:"13 個",
 fig:nl({lo:-12,hi:6,ticks:[[-10,"−10"],[0,"0"],[10/3,"10/3"]],seg:[[-10,10/3,0,0]],label:"數線，負 10 到三分之十，兩端都不含"})},
{id:"115B1",g:"abs",no:"單選 1",rate:52,t:"誤差百分比：看成距離",q:"標準值是 95。整數 N 與標準值的誤差百分比 |N − 95| ÷ 95 小於 5%，這樣的 N 有幾個？",
 idea:"|N − 95| 就是 N 到 95 的距離。先把距離上限算出來。",
 steps:["95 × 5% ＝ 4.75，所以 |N − 95| ＜ 4.75。","−4.75 ＜ N − 95 ＜ 4.75，也就是 90.25 ＜ N ＜ 99.75。","整數是 91 到 99，共 99 − 91 ＋ 1 ＝ 9 個。"],a:"9 個",note:"數整數個數時，用「尾 − 頭 ＋ 1」，別漏了加 1。"},
{id:"112B9",g:"abs",no:"多選 9（選項 5）",rate:39,t:"和一點的距離",q:"數線上和點 20/3 距離小於 8 的點當中，正整數有幾個？負整數有幾個？",
 idea:"「距離小於 8」直接寫成 |x − 20/3| ＜ 8。",
 steps:["−8 ＜ x − 20/3 ＜ 8。","三邊都加 20/3，得 −4/3 ＜ x ＜ 44/3，約是 −1.33 到 14.67。","正整數 1 到 14，共 14 個；負整數只有 −1，共 1 個。"],a:"正整數 14 個，負整數 1 個"},
{id:"111A7",g:"abs",no:"多選 7（改問個數）",rate:57,t:"兩邊都有絕對值：平方",q:"整數 n 滿足 |5n − 21| ≥ 7|n|，這樣的 n 有幾個？",
 idea:"兩邊都不是負的，可以放心平方，再用平方差分解。",
 steps:["(5n − 21)<sup>2</sup> ≥ (7n)<sup>2</sup>，移項成 (5n − 21)<sup>2</sup> − (7n)<sup>2</sup> ≥ 0。","平方差：(−2n − 21)(12n − 21) ≥ 0。","第一個括號提出 −1，不等號變向：(2n ＋ 21)(12n − 21) ≤ 0。","−21/2 ≤ n ≤ 7/4，整數是 −10 到 1，共 1 − (−10) ＋ 1 ＝ 12 個。"],a:"12 個",note:"原題是多選題，其中一個選項說「有無窮多個」，算出範圍就知道不對。"},
{id:"111B12",g:"abs",no:"多選 12",rate:39,t:"整塊代換",q:`ax<sup>2</sup> ＋ bx ＋ c ＝ 0 的兩根都在 1 和 3 之間。把 x 分別換成 x − 2、x ＋ 2、2x − 7、(x ＋ 7)/2、3x − 11，哪些新方程式的兩根必定在 4 和 5 之間？`,
 idea:"新方程式裡，括號那一整塊扮演原來的 x，所以那一塊要在 1 和 3 之間。",
 steps:[tb(["換成","解不等式","x 的範圍","在 (4, 5) 內？"],[["x − 2","1 ＜ x − 2 ＜ 3","3 ＜ x ＜ 5","不一定"],["x ＋ 2","1 ＜ x ＋ 2 ＜ 3","−1 ＜ x ＜ 1","否"],["2x − 7","1 ＜ 2x − 7 ＜ 3","4 ＜ x ＜ 5","是 ✓"],["(x ＋ 7)/2","2 ＜ x ＋ 7 ＜ 6","−5 ＜ x ＜ −1","否"],["3x − 11","1 ＜ 3x − 11 ＜ 3","4 ＜ x ＜ 14/3","是 ✓"]])],a:"2x − 7 和 3x − 11，也就是選項 (3)(5)",note:"「必定在 4 和 5 之間」是說整段範圍都要包在裡面，只有部分重疊不算。"},
{id:"115B9",g:"abs",no:"多選 9（節錄）",rate:35,t:"高次不等式：穿線",q:"f(x) ＝ (1 − x)(2 − x)<sup>2</sup>(4 ＋ x)。(a) 解 f(x) ＞ 0。(b) 已知 f(2026) ÷ f(−2022) ＞ 1，能不能說 f(2026) ＞ f(−2022)？",
 idea:"先把每個括號整理成 x 的係數是正的，再看根的次數：奇次穿過去，偶次彈回來。",
 steps:["(1 − x) ＝ −(x − 1)，所以 f(x) ＞ 0 等於 (x − 1)(x ＋ 4)(x − 2)<sup>2</sup> ＜ 0。","(x − 2)<sup>2</sup> 不會是負的，x ＝ 2 時等於 0、不合。其他地方它是正的，可以除掉。","剩下 (x − 1)(x ＋ 4) ＜ 0，得 −4 ＜ x ＜ 1。這段沒有包含 2，不用再挖掉。","(b) f(−2022) ＝ 2023 × 2024<sup>2</sup> × (−2018)，是負數。兩邊同乘負數要變號，所以 f(2026) ＜ f(−2022)。"],a:"(a) −4 ＜ x ＜ 1　(b) 不能，方向剛好相反",
 fig:nl({lo:-6,hi:4,ticks:[[-4,"−4"],[1,"1"],[2,"2"]],seg:[[-4,1,0,0]],label:"數線，負 4 到 1，兩端都不含"})},
{id:"114A9",g:"abs",no:"多選 9",rate:44,t:"有沒有實根：判別式",q:"x<sup>2</sup> ＋ bx ＋ c ＝ 0 有實根，x<sup>2</sup> ＋ (b ＋ 2)x ＋ c ＝ 0 沒有實根。判斷：c ＜ 0？b ＜ 0？另外三式 x<sup>2</sup> ＋ (b ＋ 1)x ＋ c、x<sup>2</sup> ＋ (b ＋ 2)x − c、x<sup>2</sup> ＋ (b − 2)x ＋ c 各自等於 0，是否必有實根？",
 idea:"「有實根」翻成判別式 ≥ 0，「沒有實根」翻成判別式 ＜ 0，把兩個不等式串起來。",
 steps:["b<sup>2</sup> ≥ 4c，而且 (b ＋ 2)<sup>2</sup> ＜ 4c，串成 (b ＋ 2)<sup>2</sup> ＜ 4c ≤ b<sup>2</sup>。","看頭尾：b<sup>2</sup> ＋ 4b ＋ 4 ＜ b<sup>2</sup>，得 <b>b ＜ −1</b>。看左半：4c ＞ (b ＋ 2)<sup>2</sup> ≥ 0，得 <b>c ＞ 0</b>。",
 tb(["選項","判斷","結果"],[["c ＜ 0","c ＞ 0","✕"],["b ＜ 0","b ＜ −1","✓"],["b ＋ 1 那式","b ＝ −3、c ＝ 2 時，(−2)<sup>2</sup> − 8 ＜ 0，沒有實根","✕"],["b ＋ 2、−c 那式","(b ＋ 2)<sup>2</sup> ＋ 4c ＞ 0","✓"],["b − 2 那式","(b<sup>2</sup> − 4c) ＋ (4 − 4b)，前面 ≥ 0，後面 ＞ 0","✓"]])],a:"選項 (2)(4)(5)"},
{id:"111A12",g:"abs",no:"多選 12",rate:21,t:"恆正或恆負",q:"g(x) 是首項係數為正的二次式。[g(x)]<sup>2</sup> 除以 f(x) 的餘式是 g(x)，且 y ＝ f(x) 和 x 軸沒有交點。√2/2、1、√2、2、π 這五個數，哪些不可能是 g(x) 頂點的 y 坐標？",
 idea:"把除法寫成乘式，再看「沒有交點」代表那個式子不會等於 0。",
 steps:["餘式是 2 次，所以 f 的次數大於 2，而且不超過 4。奇數次的圖形一定會碰到 x 軸，所以 f 是 4 次，商是不為 0 的常數 k。","g<sup>2</sup> ＝ k f ＋ g，移項得 g(g − 1) ＝ k f，永遠不等於 0。","所以 g(x) 永遠不會等於 0，也不會等於 1。","g 開口向上，會從頂點的高度一路往上，所有更大的值都會出現。要避開 1，頂點的 y 坐標就必須大於 1。"],a:"√2/2 和 1 不可能，也就是選項 (1)(2)"},

/* 對數與三角 */
{id:"113B2",g:"logs",no:"單選 2",rate:49,t:"一層一層取 log",q:"1 ＜ a ＜ 10，b ＝ log a，c ＝ log b。比較 0、1、b、c 的大小。",
 idea:"底數是 10，比 1 大，取 log 不改變大小順序。三邊一起取。",
 steps:["1 ＜ a ＜ 10，取 log 得 log 1 ＜ log a ＜ log 10，也就是 0 ＜ b ＜ 1。","b 在 0 和 1 之間，所以 c ＝ log b ＜ log 1 ＝ 0。"],a:"c ＜ 0 ＜ b ＜ 1"},
{id:"114B3",g:"logs",no:"單選 3",rate:55,t:"先分正負，再比大小",q:"1/2 ＜ a ＜ 1，1 ＜ b ＜ 2。0、log a、log a<sup>2</sup>、log b、1/log b 之中，哪個最小？",
 idea:"最小的一定在負數裡面，正數先刪掉。",
 steps:["b ＞ 1，所以 log b ＞ 0，1/log b 也是正的，兩個都刪掉。","a ＜ 1，所以 log a ＜ 0，是負數。","log a<sup>2</sup> ＝ 2 log a。負數乘 2 會更小，所以 log a<sup>2</sup> ＜ log a ＜ 0。"],a:"log a<sup>2</sup> 最小"},
{id:"112A9",g:"logs",no:"多選 9",rate:46,t:"把數列和寫成 n 的不等式",q:"等比數列首項是 3、公比是 3√3。把各項取 log<sub>3</sub>，再一正一負相加減到第 n 項，結果大於 18。n 可能是 23、24、25、26、27 之中的哪些？",
 idea:"取 log 後變成等差數列。兩項一組，每組的差都一樣。",
 steps:["3√3 ＝ 3<sup>3/2</sup>，所以取 log<sub>3</sub> 後是 1、5/2、4、11/2……，公差 3/2。","兩項一組：1 − 5/2 ＝ −3/2，每組都是 −3/2。n 是偶數時總和是負的，24、26 刪掉。","n 是奇數時，第一項留著，後面兩項一組，每組是 ＋3/2，共 (n − 1)/2 組：總和 ＝ 1 ＋ 3(n − 1)/4。","1 ＋ 3(n − 1)/4 ＞ 18，n − 1 ＞ 68/3 ≈ 22.7，n ＞ 23.7。","檢查：n ＝ 23 得 17.5，n ＝ 25 得 19，n ＝ 27 得 20.5。"],a:"25 和 27，也就是選項 (3)(5)"},
{id:"114A5",g:"logs",no:"單選 5",rate:30,t:"三角不等式：因式分解再取交集",q:"0 ≤ θ ≤ 2π，同時滿足 sin 2θ ＞ sin θ 和 cos 2θ ＞ cos θ 的 θ 是 aπ ＜ θ ＜ bπ，求 b − a。",
 idea:"用二倍角公式變成同一個角，移項後因式分解。不能直接約掉 sin θ，因為不知道它是正是負。",
 steps:["<b>第一式：</b>2 sin θ cos θ − sin θ ＞ 0，sin θ(2 cos θ − 1) ＞ 0，兩個括號要同號。",
 list(["同正：sin θ ＞ 0 且 cos θ ＞ 1/2，得 0 ＜ θ ＜ π/3","同負：sin θ ＜ 0 且 cos θ ＜ 1/2，得 π ＜ θ ＜ 5π/3"]),
 "<b>第二式：</b>2 cos<sup>2</sup>θ − cos θ − 1 ＞ 0，(2 cos θ ＋ 1)(cos θ − 1) ＞ 0。cos θ 不會大於 1，所以只剩 cos θ ＜ −1/2，得 2π/3 ＜ θ ＜ 4π/3。","取交集：π ＜ θ ＜ 4π/3，b − a ＝ 4/3 − 1 ＝ 1/3。"],a:"1/3",
 fig:nl({lo:0,hi:6,ticks:[[0,"0"],[1,"π/3"],[2,"2π/3"],[3,"π"],[4,"4π/3"],[5,"5π/3"],[6,"2π"]],seg:[[3,4,0,0]],label:"數線，π 到三分之四 π，兩端都不含"})},
{id:"114B20",g:"logs",no:"非選 20",t:"三角不等式：兩段都要寫",q:"某日日出後 t 小時的紫外線數值是 8 sin(πt/12)，0 ≤ t ≤ 12。數值在 4√2 和 4√3 之間（含）時適合做日光浴，求 t 的範圍。",
 idea:"同除以 8，把 πt/12 看成一個角 θ，再用特殊角找範圍。",
 steps:["√2/2 ≤ sin θ ≤ √3/2，其中 θ ＝ πt/12，0 ≤ θ ≤ π。","sin 在這裡先增加再減少，所以有兩段：π/4 ≤ θ ≤ π/3，或 2π/3 ≤ θ ≤ 3π/4。","θ ＝ πt/12，所以 t ＝ 12θ/π，換回 t：3 ≤ t ≤ 4，或 8 ≤ t ≤ 9。"],a:"3 ≤ t ≤ 4 或 8 ≤ t ≤ 9",
 fig:nl({lo:0,hi:12,ticks:[[0,"0"],[3,"3"],[4,"4"],[6,"6"],[8,"8"],[9,"9"],[12,"12"]],seg:[[3,4,1,1],[8,9,1,1]],label:"數線，3 到 4 與 8 到 9，端點都含"}),note:"兩段對 t ＝ 6（正中午）左右對稱，可以用來檢查。"},
{id:"111B19",g:"logs",no:"非選 19",t:"比角度，先比 sin",q:"三座斜塔的塔高是 48、19、57 公尺，塔頂偏移距離是 2.3、2.3、4 公尺，傾斜度依序是 θ<sub>1</sub>、θ<sub>2</sub>、θ<sub>3</sub>。比較三個角的大小。",
 idea:"sin θ ＝ 偏移距離 ÷ 塔高。銳角時，sin 越大，角就越大。",
 steps:["sin θ<sub>1</sub> ＝ 2.3/48，sin θ<sub>2</sub> ＝ 2.3/19，sin θ<sub>3</sub> ＝ 4/57。","θ<sub>1</sub> 和 θ<sub>3</sub>：交叉相乘，2.3 × 57 ＝ 131.1，4 × 48 ＝ 192，131.1 ＜ 192，所以 θ<sub>1</sub> ＜ θ<sub>3</sub>。","θ<sub>3</sub> 和 θ<sub>2</sub>：4 × 19 ＝ 76，2.3 × 57 ＝ 131.1，76 ＜ 131.1，所以 θ<sub>3</sub> ＜ θ<sub>2</sub>。"],a:"θ<sub>2</sub> ＞ θ<sub>3</sub> ＞ θ<sub>1</sub>",note:"分母都是正數時，才可以這樣交叉相乘比大小。"},

/* 直線、圓與範圍 */
{id:"115A7",g:"region",no:"多選 7",rate:74,t:"二元一次不等式的區域",q:"同時滿足 2x − y − 3 ＞ 0 和 x ＋ 2y ＋ 1 ＜ 0 的點，可能在哪些象限？會不會在 x 軸上？",
 idea:"先排除不可能的，再替可能的各找一個點。",
 steps:[tb(["位置","檢查","結果"],[["第一象限","x、y 都正，x ＋ 2y ＋ 1 ＞ 0","✕"],["第二象限","x 負 y 正，2x − y − 3 ＜ 0","✕"],["第三象限","(−1, −6)：2 × (−1) ＋ 6 − 3 ＝ 1 ＞ 0，−1 − 12 ＋ 1 ＝ −12 ＜ 0","✓"],["第四象限","(2, −3)：4 ＋ 3 − 3 ＝ 4 ＞ 0，2 − 6 ＋ 1 ＝ −3 ＜ 0","✓"],["x 軸","y ＝ 0 時，要 x ＞ 3/2 又要 x ＜ −1，互相矛盾","✕"]])],a:"第三、四象限，也就是選項 (3)(4)",note:"要說「可能」，找到一個點就夠了；要說「不可能」，就要講出理由。"},
{id:"115B6",g:"region",no:"單選 6",rate:38,t:"在直線的哪一側",q:"領海基線在直線 4x ＋ 3y − 12 ＝ 0 上，(5, 5) 在基線的內側。領海是基線外側 12 浬內的範圍，求領海外緣的直線方程式。",
 idea:"外緣和基線平行，距離 12。會算出兩條，要用 (5, 5) 判斷是哪一條。",
 steps:["設外緣是 4x ＋ 3y ＋ c ＝ 0。平行線距離 |c ＋ 12| ÷ √(4<sup>2</sup> ＋ 3<sup>2</sup>) ＝ 12，所以 |c ＋ 12| ＝ 60，c ＝ 48 或 −72。","(5, 5) 代入 4x ＋ 3y − 12，得 20 ＋ 15 − 12 ＝ 23 ＞ 0，這是內側。","外側就是 4x ＋ 3y − 12 ＜ 0 的那邊。c ＝ 48 那條上，4x ＋ 3y − 12 ＝ −60 ＜ 0，在外側。"],a:"4x ＋ 3y ＋ 48 ＝ 0"},
{id:"112A10",g:"region",no:"多選 10（節錄）",rate:45,t:"直線會轉動：先找固定點",q:"直線 L：5y ＋ (2k − 4)x − 10k ＝ 0，長方形的範圍是 0 ≤ x ≤ 10、0 ≤ y ≤ 6。L 和直線 x ＝ 0、x ＝ 10 分別交於 D、E。(a) D 在長方形左邊上，求 k 的範圍。(b) 線段 DE 都在長方形內（含邊界），L 的斜率可能是 3/10 嗎？",
 idea:"D、E 都寫成 k 的式子，再要求它們的 y 坐標在 0 到 6 之間。",
 steps:["x ＝ 0 時 5y ＝ 10k，y ＝ 2k。0 ≤ 2k ≤ 6，得 0 ≤ k ≤ 3。","x ＝ 10 時 5y ＝ 40 − 10k，y ＝ 8 − 2k。0 ≤ 8 − 2k ≤ 6，得 1 ≤ k ≤ 4。","兩個都要成立，取交集：1 ≤ k ≤ 3。","L 的斜率是 (4 − 2k)/5。k 由 1 到 3，斜率由 2/5 到 −2/5。3/10 在 −2/5 和 2/5 之間，所以可能。"],a:"(a) 0 ≤ k ≤ 3　(b) 可能，此時 k ＝ 1.25",note:"L 可以寫成 (5y − 4x) ＋ k(2x − 10) ＝ 0，不管 k 是多少都會通過 (5, 4)。k 改變時，直線就繞著這一點轉。"},
{id:"111B8",g:"region",no:"多選 8",rate:54,t:"碰到圓：距離 ≤ 半徑",q:"從原點往 (1, a) 方向發射雷射，a ＞ 0。三個圓盤半徑都是 1，圓心是 (2, 2)、(4, 6)、(8, 1)，擦到邊緣也算擊中。最少要幾道雷射才能擊中全部？擊中 (8, 1) 那個時，a 最大是多少？",
 idea:"雷射在直線 ax − y ＝ 0 上。擊中圓盤，就是圓心到直線的距離 ≤ 1，邊界正好是切線。",
 steps:["(2, 2)：|2a − 2| ≤ √(a<sup>2</sup> ＋ 1)，平方得 3a<sup>2</sup> − 8a ＋ 3 ≤ 0，a 約在 0.45 到 2.22。","(4, 6)：|4a − 6| ≤ √(a<sup>2</sup> ＋ 1)，平方得 15a<sup>2</sup> − 48a ＋ 35 ≤ 0，a 約在 1.12 到 2.08。","(8, 1)：|8a − 1| ≤ √(a<sup>2</sup> ＋ 1)，平方得 63a<sup>2</sup> − 16a ≤ 0，所以 0 ＜ a ≤ 16/63，約 0.25。","(8, 1) 的範圍和 (2, 2) 沒有重疊，一道不夠。(2, 2) 和 (4, 6) 有重疊，例如 a ＝ 3/2，所以兩道就夠。"],a:"兩道；a 最大是 16/63",after:"laser"},
{id:"113A17",g:"region",no:"選填 17",rate:5,t:"把一句話翻成四個不等式",q:"正方形的四個頂點是 (0, 0)、(0, 1)、(1, 1)、(1, 0)。點 P(x, y) 在正方形內，以 P 為圓心、|x − y| 為半徑的圓，整個落在正方形內（含邊界）。求所有這種 P 形成的區域面積。",
 idea:"圓整個在正方形內，就是圓心到四邊的距離都 ≥ 半徑。",
 steps:["P 到左、右、下、上四邊的距離是 x、1 − x、y、1 − y，每一個都要 ≥ |x − y|。","先看 x ≥ y，半徑是 x − y。四個條件是：",
 tb(["條件","整理後"],[["x ≥ x − y","y ≥ 0，本來就成立"],["y ≥ x − y","x ≤ 2y"],["1 − x ≥ x − y","2x − y ≤ 1"],["1 − y ≥ x − y","x ≤ 1，本來就成立"]]),
 "x ≤ 2y、2x − y ≤ 1 和 x ≥ y 圍成三角形，頂點是 (0, 0)、(2/3, 1/3)、(1, 1)。","它的面積是 1/2 × |(2/3) × 1 − (1/3) × 1| ＝ 1/6。","x ＜ y 的部分和它對直線 y ＝ x 對稱，面積也是 1/6。合起來 1/6 × 2 ＝ 1/3。"],a:"1/3",
 fig:`<svg class="plot sq" viewBox="0 0 320 300" role="img" aria-label="正方形內的平行四邊形區域"><rect x="40" y="20" width="240" height="240" fill="none" class="ax"/><path class="soft" d="M40 260L200 180L280 20L120 100Z"/><path class="pj" d="M40 260L280 20"/><text x="206" y="196">(2/3, 1/3)</text><text x="48" y="92">(1/3, 2/3)</text><text class="mut" x="30" y="282">(0, 0)</text><text class="mut" x="252" y="14">(1, 1)</text></svg>`},
{id:"115B15",g:"region",no:"選填 15",rate:24,t:"比例的範圍：先填表",q:"全體學生中，有近視的占 1/2，有蛀牙的占 1/3。p 是沒近視也沒蛀牙的比例。有近視的人裡，有蛀牙的占少數；有蛀牙的人裡，有近視的占多數。求 p 的範圍。",
 idea:"把表格每一格都用 p 表示，「少數」「多數」就變成兩格比大小。",
 steps:[tb(["","有近視","沒近視","總和"],[["有蛀牙","p − 1/6","1/2 − p","1/3"],["沒蛀牙","2/3 − p","p","2/3"],["總和","1/2","1/2","1"]]),"有近視的人裡，有蛀牙的少：p − 1/6 ＜ 2/3 − p，2p ＜ 5/6，p ＜ 5/12。","有蛀牙的人裡，有近視的多：p − 1/6 ＞ 1/2 − p，2p ＞ 2/3，p ＞ 1/3。"],a:"1/3 ＜ p ＜ 5/12",note:"最後檢查每一格都是正的：p 在這個範圍時，四格都大於 0。"},

/* 最大與最小 */
{id:"113B5",g:"extreme",no:"單選 5",rate:45,t:"限定範圍的二次函數",q:"f(x) ＝ x<sup>2</sup> ＋ bx ＋ c 滿足 f(x − 2) ＝ f(−x − 2)。在 −3 ≤ x ≤ 1 時，最大值是最小值的 4 倍，求最小值。",
 idea:"先找對稱軸，再看範圍的哪一端離對稱軸比較遠。",
 steps:["f(x − 2) ＝ f(−x − 2) 代表圖形對 x ＝ −2 對稱，寫成 f(x) ＝ (x ＋ 2)<sup>2</sup> ＋ m。","開口向上，x ＝ −2 在範圍內，最小值是 m。","x ＝ 1 離對稱軸 3，x ＝ −3 只離 1，所以最大值在 x ＝ 1，是 9 ＋ m。","9 ＋ m ＝ 4m，m ＝ 3。"],a:"3"},
{id:"115B16",g:"extreme",no:"選填 16",rate:22,t:"兩圖形的差：用交點寫兩根式",q:"直線 y ＝ f(x) 和二次函數 y ＝ g(x) 交於 (1, 0)、(5, 4)，且 (2, 2) 在 y ＝ g(x) 上。求 g(x) − f(x) 的最大值。",
 idea:"交點的地方差是 0，所以 g(x) − f(x) 有 x ＝ 1、5 兩個根。",
 steps:["直線過兩點，斜率 (4 − 0) ÷ (5 − 1) ＝ 1，f(x) ＝ x − 1。","設 g(x) − f(x) ＝ k(x − 1)(x − 5)。","x ＝ 2 時，左邊 2 − 1 ＝ 1，右邊 k × 1 × (−3)，所以 k ＝ −1/3。","開口向下，最大值在兩根正中間 x ＝ 3：−1/3 × 2 × (−2) ＝ 4/3。"],a:"4/3",note:"不必把 g(x) 展開求出來，計算會少很多。"},
{id:"115A14",g:"extreme",no:"選填 14",rate:19,t:"先消元，再配方",q:"向量 (a, b) 和直線 y ＝ bx − 1 垂直，求 a ＋ b 的最大值。",
 idea:"垂直給了 a、b 的關係，把 a 換成 b，就只剩一個變數。",
 steps:["直線的方向向量是 (1, b)。垂直代表內積為 0：a ＋ b<sup>2</sup> ＝ 0，a ＝ −b<sup>2</sup>。","a ＋ b ＝ −b<sup>2</sup> ＋ b ＝ −(b − 1/2)<sup>2</sup> ＋ 1/4。","平方不會是負的，所以最大值是 1/4，此時 b ＝ 1/2、a ＝ −1/4。"],a:"1/4"},
{id:"113B4",g:"extreme",no:"單選 4",rate:26,t:"每個坐標各自取到最遠",q:"向量 v ＝ (−2, 3)。A、B 兩點的坐標都在 0 到 1 之間，求 |v ＋ AB| 的最大值。",
 idea:"AB 的兩個坐標互不影響，可以分開看。",
 steps:["AB ＝ (s, t)，兩數相減，−1 ≤ s ≤ 1、−1 ≤ t ≤ 1。","v ＋ AB ＝ (−2 ＋ s, 3 ＋ t)。","第一個坐標最遠是 −3（s ＝ −1），第二個最遠是 4（t ＝ 1）。","取 A(1, 0)、B(0, 1) 就能同時做到，長度是 √(9 ＋ 16) ＝ 5。"],a:"5",note:"求最大值時，要確認真的有一組數能做到。"},
{id:"113A19",g:"extreme",no:"非選 19",t:"夾角條件變成不等式",q:"點 P(a, b, c) 使向量 OP 和 (1, 0, 0) 的夾角 θ ≤ π/6。說明 a<sup>2</sup> ≥ 3(b<sup>2</sup> ＋ c<sup>2</sup>)。",
 idea:"角度在 0 到 π 之間時，角越小，cos 越大，所以不等號要變向。",
 steps:["θ ≤ π/6，所以 cos θ ≥ cos(π/6) ＝ √3/2。","用內積寫出 cos θ："+eq(fr("a","√(a<sup>2</sup> ＋ b<sup>2</sup> ＋ c<sup>2</sup>)"),"≥",fr("√3","2")),"右邊是正的，左邊也是正的，可以平方：4a<sup>2</sup> ≥ 3(a<sup>2</sup> ＋ b<sup>2</sup> ＋ c<sup>2</sup>)。","移項得 a<sup>2</sup> ≥ 3(b<sup>2</sup> ＋ c<sup>2</sup>)。"],a:"得證",note:"非選擇題要寫出「兩邊都是正數」，平方這一步才完整。"},
{id:"113A20",g:"extreme",no:"非選 20",t:"頂點不在範圍內",q:"承上題，P 又在平面 x − z ＝ 4 上，而且 b ＝ 0。求 c 的範圍，以及 OP 的最小長度。",
 idea:"全部換成 c。配方後先看頂點在不在範圍內。",
 steps:["P 在平面上，a − c ＝ 4，a ＝ c ＋ 4。","代入上題：(c ＋ 4)<sup>2</sup> ≥ 3c<sup>2</sup>，整理成 c<sup>2</sup> − 4c − 8 ≤ 0，得 2 − 2√3 ≤ c ≤ 2 ＋ 2√3。這時 a ＝ c ＋ 4 ＞ 0，符合夾角條件。","OP<sup>2</sup> ＝ (c ＋ 4)<sup>2</sup> ＋ c<sup>2</sup> ＝ 2(c ＋ 2)<sup>2</sup> ＋ 8。","頂點 c ＝ −2 不在範圍內，因為 2 − 2√3 ≈ −1.46。開口向上，離頂點最近的端點最小，取 c ＝ 2 − 2√3。","OP<sup>2</sup> ＝ 2(4 − 2√3)<sup>2</sup> ＋ 8 ＝ 64 − 32√3 ＝ (4√3 − 4)<sup>2</sup>。"],a:"2 − 2√3 ≤ c ≤ 2 ＋ 2√3；OP 最小是 4√3 − 4",
 fig:nl({lo:-3,hi:7,ticks:[[-2,"頂點 −2",1],[2-2*Math.sqrt(3),"2−2√3"],[2+2*Math.sqrt(3),"2＋2√3"]],seg:[[2-2*Math.sqrt(3),2+2*Math.sqrt(3),1,1]],label:"數線，c 的範圍；頂點 −2 在範圍外的左邊"})},
{id:"114A8",g:"extreme",no:"多選 8（選項 5）",rate:48,t:"圓上的點：柯西或切線",q:`點 P(x, y) 滿足 ${fr("2<sup>x²</sup>","8")} ＝ ${fr("4<sup>x</sup>","2<sup>y²</sup>")}，求 x − y 的最大值。`,
 idea:"先化成圓，再用柯西，或用「圓心到直線的距離 ≤ 半徑」。",
 steps:["都換成底數 2，比較指數：x<sup>2</sup> − 3 ＝ 2x − y<sup>2</sup>，配方得 (x − 1)<sup>2</sup> ＋ y<sup>2</sup> ＝ 4。","<b>柯西：</b>[1<sup>2</sup> ＋ (−1)<sup>2</sup>][(x − 1)<sup>2</sup> ＋ y<sup>2</sup>] ≥ (x − 1 − y)<sup>2</sup>，所以 8 ≥ (x − y − 1)<sup>2</sup>，x − y ≤ 1 ＋ 2√2。","<b>切線：</b>設 x − y ＝ k，圓心 (1, 0) 到直線的距離 |1 − k| ÷ √2 ≤ 2，也得 k ≤ 1 ＋ 2√2。"],a:"1 ＋ 2√2",note:"x − y ＝ 1 ＋ 2√2 剛好是圓的切線。求極值和求切線，是同一件事。"},
{id:"111A17",g:"extreme",no:"選填 17",rate:5,t:"空間體積＋柯西",q:"平行六面體某一底面有三個頂點 A(−1, 2, 1)、B(−4, 1, 3)、C(2, 0, −3)。另一面有一個頂點 D 在 xy 平面上，和原點距離 1。求最大體積。",
 idea:"體積寫成 a、b 的一次式，而已知條件是 a<sup>2</sup> ＋ b<sup>2</sup> ＝ 1，這就是柯西的訊號。",
 steps:["設 D(a, b, 0)，a<sup>2</sup> ＋ b<sup>2</sup> ＝ 1。","AB ＝ (−3, −1, 2)，AC ＝ (3, −2, −4)，外積是 (8, −6, 9)。","AD ＝ (a ＋ 1, b − 2, −1)。體積 ＝ |8(a ＋ 1) − 6(b − 2) − 9| ＝ |8a − 6b ＋ 11|。","柯西：(8<sup>2</sup> ＋ 6<sup>2</sup>)(a<sup>2</sup> ＋ b<sup>2</sup>) ≥ (8a − 6b)<sup>2</sup>，所以 −10 ≤ 8a − 6b ≤ 10。","三邊加 11，得 1 ≤ 8a − 6b ＋ 11 ≤ 21。最大是 21，此時 a ＝ 0.8、b ＝ −0.6。"],a:"21"}
];
const label=b=>`${b.id.slice(0,3)} 數${b.id[3]}`;
const solved=b=>`<div class="card sol" id="q${b.id}"><span class="qno">${label(b)}　${b.no}${b.rate?`　答對率 ${b.rate}%`:""}</span><p class="ask">${b.t}</p><p>${b.q}</p>
  <p class="idea"><b>切入點：</b>${b.idea}</p>
  <details class="think"><summary>看解法</summary><div><ol class="ex-steps">${b.steps.map(s=>s.startsWith("<ul")||s.startsWith('<div class="scroll')?`</ol>${s}<ol class="ex-steps cont">`:`<li>${s}</li>`).join("")}</ol>${b.fig||""}<p class="final">答案：${ans(b.a)}</p>${b.note?`<div class="tip">${b.note}</div>`:""}</div></details></div>`;

const groups={
abs:{h:hero("高一觀念","先拿掉絕對值，再分解因式","這一類的工具最基本，後面每一頁都會用到。",["拿掉絕對值","→","移項","→","因式分解","→","看正負"]),
 pre:()=>sec("兩個要先會的動作")
 +card("動作一","絕對值看成距離",`${tb(["看到","意思","拿掉絕對值"],[["|x − 3| ＜ 5","x 到 3 的距離小於 5","−2 ＜ x ＜ 8"],["|x − 3| ＞ 5","x 到 3 的距離大於 5","x ＜ −2 或 x ＞ 8"],["|x ＋ 1| ＋ |x − 3| ＜ 6","到 −1 和到 3 的距離和","以 −1、3 分三段"]])}<p>小於是「中間一段」，大於是「左右兩段」。</p>`)
 +card("動作二","因式分解後看正負",`<p>(x − 2)(x ＋ 3) ＜ 0：兩根是 −3 和 2。x 的係數都是正的時候，小於 0 取兩根中間，大於 0 取兩根外側。</p>${nl({lo:-5,hi:4,ticks:[[-3,"−3"],[2,"2"]],seg:[[-3,2,0,0]],label:"數線，負 3 到 2"})}<p>超過兩個根時，從最右邊開始是正的，往左每經過一個奇次根就變號，經過偶次根不變號。</p>`)},
logs:{h:hero("指對數、三角函數","看函數是增加還是減少","兩邊同取 log、sin 或 cos 時，函數遞增就不變向，遞減就要變向。",["看增減","→","決定要不要變向"]),
 pre:()=>sec("什麼時候不等號要變向？")
 +tb(["動作","增減","不等號"],[["取 log，底數大於 1","遞增","不變"],["取 log，底數在 0 和 1 之間","遞減","變向"],["θ 在 0 到 π/2，比 sin","遞增","不變"],["θ 在 0 到 π，比 cos","遞減","變向"]])
 +`<div class="tip">log 的真數一定要大於 0。例如 log x ＜ 2，答案是 0 ＜ x ＜ 100，不能只寫 x ＜ 100。</div>`},
region:{h:hero("直線與圓","把圖形條件翻成不等式","「在哪一側」「有沒有碰到」「在裡面還是外面」，都可以寫成不等式。",["圖形條件","→","距離或代入","→","不等式"]),
 pre:()=>sec("圖形的話，怎麼翻譯")
 +tb(["題目說","寫成"],[["點在直線 ax ＋ by ＋ c ＝ 0 的同一側","代入後同號"],["直線和圓有交點","圓心到直線的距離 ≤ 半徑"],["直線和圓相切","距離 ＝ 半徑"],["點在圓內（不含圓周）","點到圓心的距離 ＜ 半徑"],["圓整個在多邊形內","圓心到每一邊的距離都 ≥ 半徑"]])},
extreme:{h:hero("二次函數、向量、柯西","最大值、最小值從哪裡來","先把要求的量寫成一個式子，再決定用配方、端點，還是柯西。",["寫成一個式子","→","配方或柯西","→","檢查做得到"]),
 pre:()=>sec("三種情形，三種工具")
 +tb(["剩下的樣子","工具","檢查"],[["一個變數的二次式","配方，找頂點","頂點在不在範圍內"],["幾個變數各自獨立","每個各取最遠的一端","能不能同時做到"],["已知平方和，求一次式","柯西，或圓心到直線的距離","等號成立的點"]])}
};
const renderGroup=g=>{const qs=bank.filter(b=>b.g===g),G=groups[g];
  return G.h+G.pre()+sec(`學測題 ${qs.length} 題`,"先讀切入點，自己試一次，再打開解法。")+`<button class="ghost toggle-all" data-all="${g}">全部展開</button>`+qs.map(b=>solved(b)+(b.after==="laser"?laserLab:"")).join("")
  +(g==="extreme"?`<p class="cap">最後兩題用到柯西，原理在${go("cauchy","柯西不等式")}；和圓的關係在${go("tangent","圓的切線")}。</p>`:"");};

/* ===== 1 方法地圖 ===== */
const gList=["abs","logs","region","extreme"];
const renderMap=()=>hero("先看這頁","五年題目，用到哪些解法","從 111～115 學年度十份試卷，整理出 28 題和不等式有關的題目，依解法分成四類。圓的切線另外收了 1 題。",["看清楚已知","→","選方法","→","檢查範圍"])
+sec("看到什麼，就用什麼")
+tb(["題目出現","先做什麼","到哪裡看"],[
["絕對值、誤差、距離","看成距離，或分段",go("abs","絕對值與多項式")],
["二次或高次式 ＞ 0","移項，因式分解，看正負",go("abs","絕對值與多項式")],
["有實根、沒有實根","寫成判別式的不等式",go("abs","絕對值與多項式")],
["log、sin、cos 比大小","看函數是增加還是減少",go("logs","對數與三角")],
["在哪一側、有沒有碰到圓","代入看正負，或距離和半徑比",go("region","直線、圓與範圍")],
["求最大值、最小值","剩一個變數就配方，記得看範圍",go("extreme","最大與最小")],
["已知平方和，求一次式的極值","柯西，或圓的切線",go("cauchy","柯西不等式")]])
+sec("四個最容易丟分的地方")
+`<div class="grid two">
${card("","乘或除以負數，沒有變號",`<p>−2x ＜ 6，兩邊除以 −2，不等號要反過來。</p><div class="pair"><div class="bad"><span class="i">✕</span>x ＜ −3</div><div class="good"><span class="i">✓</span>x ＞ −3</div></div>`)}
${card("","兩邊乘上正負不明的東西",`<p>1/x ＞ 2，不知道 x 的正負，不能直接乘 x。先移項通分，或分正負討論。</p><div class="pair"><div class="bad"><span class="i">✕</span>1 ＞ 2x，所以 x ＜ 1/2</div><div class="good"><span class="i">✓</span>0 ＜ x ＜ 1/2</div></div>`)}
${card("","沒看正負就平方",`<p>兩邊都不是負的，平方才不會改變大小順序。</p><div class="pair"><div class="bad"><span class="i">✕</span>−5 ＜ 3，所以 25 ＜ 9</div><div class="good"><span class="i">✓</span>先確認兩邊都 ≥ 0，再平方</div></div>`)}
${card("","算出極值，卻做不到",`<p>x<sup>2</sup> ＋ 1 在 2 ≤ x ≤ 3 的最小值不是 1，因為 x 不能是 0。</p><div class="pair"><div class="bad"><span class="i">✕</span>最小值是 1</div><div class="good"><span class="i">✓</span>最小值在 x ＝ 2，是 5</div></div>`)}</div>`
+sec("題目索引","點題號會跳到那一題。百分比是官方答對率。手機可以左右滑動表格。")
+`<div class="scroll"><table class="table idx"><tr><th>學年度</th><th>數A</th><th>數B</th></tr>${["111","112","113","114","115"].map(y=>`<tr><td>${y}</td>${["A","B"].map(s=>`<td>${bank.filter(b=>b.id.startsWith(y+s)).sort((a,b)=>+a.id.slice(4)-+b.id.slice(4)).map(b=>`<div><button class="link" data-q="${b.id}">第 ${b.id.slice(4)} 題</button> ${b.t}${b.rate?`（${b.rate}%）`:""}</div>`).join("")}${y+s==="114A"?`<div><button class="link" data-go="tangent">第 16 題</button> 圓的切線與弦長（18%）</div>`:""}</td>`).join("")}</tr>`).join("")}</table></div>
<p class="cap">非選擇題沒有標答對率。數A、數B 的考生不同，答對率不能直接互相比較。</p>`;

/* ===== 2 圓的切線 ===== */
const renderTangent=()=>hero("直線與圓","切線，就是只碰到一點的直線","先看點在圓上還是圓外。圓上只有一條切線，直接寫；圓外有兩條，要解斜率。",["圓心到切線的距離","＝","半徑"])
+sec("先判斷：點在哪裡？","把點代入 x<sup>2</sup> ＋ y<sup>2</sup>，和 r<sup>2</sup> 比大小。")
+tb(["比較","位置","切線"],[["等於 r<sup>2</sup>","圓上","1 條，用公式"],["大於 r<sup>2</sup>","圓外","2 條，設斜率"],["小於 r<sup>2</sup>","圓內","沒有"]])
+sec("一、點在圓上")
+card("例題","圓 x<sup>2</sup> ＋ y<sup>2</sup> ＝ 25，求過圓上一點 (3, 4) 的切線。",
 `<p>先檢查：9 ＋ 16 ＝ 25，點在圓上。</p><p>半徑和切線垂直，所以半徑方向 (3, 4) 就是切線的法向量：3(x − 3) ＋ 4(y − 4) ＝ 0。</p>`+eq("3x ＋ 4y ＝",ans("25"))
 +`<p>規律是把 x<sup>2</sup> 換成 x<sub>0</sub>x，把 y<sup>2</sup> 換成 y<sub>0</sub>y：</p>`
 +tb(["圓","過圓上 (x<sub>0</sub>, y<sub>0</sub>) 的切線"],[["x<sup>2</sup> ＋ y<sup>2</sup> ＝ r<sup>2</sup>","x<sub>0</sub>x ＋ y<sub>0</sub>y ＝ r<sup>2</sup>"],["(x − h)<sup>2</sup> ＋ (y − k)<sup>2</sup> ＝ r<sup>2</sup>","(x<sub>0</sub> − h)(x − h) ＋ (y<sub>0</sub> − k)(y − k) ＝ r<sup>2</sup>"]]))
+sec("同一條切線，用柯西來看","拖動圓上的點 P，看 3x ＋ 4y 最大能到多少。")
+`<div class="lab"><div class="ctl"><label>P 的角度 <input type="range" class="wide" id="tanR" min="-180" max="180" value="0"><output id="tanO"></output></label><button class="ghost" id="tanGo" style="margin:0">移到 (3, 4)</button></div>
 <svg class="plot sq" id="tanSvg" viewBox="0 0 400 400" style="overflow:hidden" role="img" aria-label="圓與過 P 點的直線"></svg><div id="tanOut" aria-live="polite"></div></div>`
+card("說明","為什麼相切就是等號成立？",
 `<p>圓上任何一點都滿足 x<sup>2</sup> ＋ y<sup>2</sup> ＝ 25。由柯西不等式：</p>`+eq("(3<sup>2</sup> ＋ 4<sup>2</sup>)(x<sup>2</sup> ＋ y<sup>2</sup>)","≥","(3x ＋ 4y)<sup>2</sup>")
 +`<p>左邊是 25 × 25 ＝ 625，所以 −25 ≤ 3x ＋ 4y ≤ 25。</p><p>要等於 25，(x, y) 必須和 (3, 4) 同方向，圓上只有 (3, 4) 這一點。直線 3x ＋ 4y ＝ 25 和圓只碰到一點，所以它就是切線。</p>`)
+sec("二、點在圓外")
+card("例題","圓 x<sup>2</sup> ＋ y<sup>2</sup> ＝ 5，求過圓外一點 (3, 1) 的切線。",
 `<p>先檢查：9 ＋ 1 ＝ 10 ＞ 5，點在圓外，會有兩條。設斜率是 m，直線是 y − 1 ＝ m(x − 3)，整理成 mx − y ＝ 3m − 1。</p>`
 +tb(["","距離公式","柯西"],[["想法","圓心到切線的距離 ＝ 半徑","圓上的 mx − y 剛好到極值"],["列式","|3m − 1| ÷ √(m<sup>2</sup> ＋ 1) ＝ √5","(m<sup>2</sup> ＋ 1)(x<sup>2</sup> ＋ y<sup>2</sup>) ≥ (mx − y)<sup>2</sup> 取等號"],["得到","(3m − 1)<sup>2</sup> ＝ 5(m<sup>2</sup> ＋ 1)","5(m<sup>2</sup> ＋ 1) ＝ (3m − 1)<sup>2</sup>"]])
 +`<p>兩種做法得到同一個方程式：</p><ol class="ex-steps"><li>9m<sup>2</sup> − 6m ＋ 1 ＝ 5m<sup>2</sup> ＋ 5</li><li>2m<sup>2</sup> − 3m − 2 ＝ 0</li><li>(2m ＋ 1)(m − 2) ＝ 0，m ＝ 2 或 −1/2</li></ol>`
 +eq(ans("2x − y ＝ 5"),"和",ans("x ＋ 2y ＝ 5"))
 +`<svg class="plot sq" viewBox="0 0 400 300" style="overflow:hidden" role="img" aria-label="圓外一點的兩條切線，切點是 (2, −1) 和 (1, 2)"><path class="ax" d="M10 160H390M160 10V290"/><circle class="soft" cx="160" cy="160" r="100.6"/>${(()=>{const p=(x,y)=>`${160+45*x} ${160-45*y}`;return `<path class="tan" d="M${p(1.1,-2.8)}L${p(4,3)}M${p(-1,3)}L${p(5,0)}"/><circle class="dot" cx="${160+45*2}" cy="${160+45}" r="6"/><circle class="dot" cx="${160+45}" cy="${160-90}" r="6"/><circle class="dot2" cx="${160+135}" cy="${115}" r="7"/><text x="306" y="110" class="goldt">(3, 1)</text><text x="260" y="222">(2, −1)</text><text x="208" y="58">(1, 2)</text>`;})()}</svg>`
 +think("檢查答案",`<p>把 (3, 1) 代回去：2 × 3 − 1 ＝ 5，3 ＋ 2 × 1 ＝ 5，都成立。圓心到兩條直線的距離都是 5 ÷ √5 ＝ √5，等於半徑。</p>`))
+card("容易漏","圓 x<sup>2</sup> ＋ y<sup>2</sup> ＝ 4，求過 (2, 3) 的切線。",
 `<p>設斜率 m，直線是 mx − y ＋ 3 − 2m ＝ 0。距離等於半徑：(3 − 2m)<sup>2</sup> ＝ 4(m<sup>2</sup> ＋ 1)。</p><p>展開後 m<sup>2</sup> 抵消，9 − 12m ＝ 4，只解出 m ＝ 5/12，直線是 5x − 12y ＋ 26 ＝ 0。</p><p>圓外一點一定有兩條切線，少掉的那條沒有斜率，就是鉛直線 <b>x ＝ 2</b>。</p>`+eq(ans("x ＝ 2"),"和",ans("5x − 12y ＋ 26 ＝ 0")))
+`<div class="pair"><div class="bad"><span class="i">✕</span>點在圓外，也直接代「圓上」的公式</div><div class="good"><span class="i">✓</span>先檢查點在不在圓上</div></div>
<p class="cap">圓外的點代進去，得到的是兩個切點的連線。例如 (3, 1) 代入得 3x ＋ y ＝ 5，它通過切點 (2, −1) 和 (1, 2)，不是切線。</p>`
+sec("三、已知斜率")
+card("例題","圓 x<sup>2</sup> ＋ y<sup>2</sup> ＝ 5，求斜率是 2 的切線。",`<p>設 2x − y ＋ c ＝ 0，距離等於半徑：|c| ÷ √5 ＝ √5，c ＝ ±5。</p>`+eq(ans("y ＝ 2x ＋ 5"),"和",ans("y ＝ 2x − 5"))+`<p>同一個方向的切線有兩條，分別在圓的兩側。</p>`)
+sec("切線長與弦長","兩個都用直角三角形。")
+tb(["要求","算式","理由"],[["切線長","√(點到圓心的距離<sup>2</sup> − r<sup>2</sup>)","半徑和切線垂直"],["弦長","2√(r<sup>2</sup> − 圓心到直線的距離<sup>2</sup>)","圓心到弦的垂線會平分弦"]])
+sec("學測題")
+`<div class="card sol"><span class="qno">114 數A　選填 16　答對率 18%</span><p class="ask">一條相切，一條相交</p><p>L<sub>1</sub>、L<sub>2</sub> 都通過 (3, 1)，斜率是 m 和 −m。圓 Γ 的圓心在原點，和 L<sub>1</sub> 交於 A、B，圓心到 L<sub>1</sub> 的距離是 1，Γ 和 L<sub>2</sub> 相切。求弦 AB 的長。</p>
 <p class="idea"><b>切入點：</b>第一個距離用來求 m，第二個距離就是半徑。</p>
 <details class="think"><summary>看解法</summary><div><ol class="ex-steps"><li>L<sub>1</sub>：mx − y ＋ 1 − 3m ＝ 0。圓心到它的距離是 1：(1 − 3m)<sup>2</sup> ＝ m<sup>2</sup> ＋ 1。</li><li>8m<sup>2</sup> − 6m ＝ 0，m ＝ 0 或 3/4。m ＝ 0 時兩條線重合，不可能一條相交、一條相切，所以 m ＝ 3/4。</li><li>L<sub>2</sub>：y − 1 ＝ −3/4 (x − 3)，也就是 3x ＋ 4y − 13 ＝ 0。相切，所以半徑 ＝ 13/5。</li><li>弦長 ＝ 2√((13/5)<sup>2</sup> − 1<sup>2</sup>) ＝ 2 × 12/5 ＝ 24/5。</li></ol><p class="final">答案：${ans("24/5")}</p></div></details></div>`;
function initTangent(){
  const X=x=>200+x*26,Y=y=>200-y*26;
  const draw=()=>{const d=+$("#tanR").value,near=d===53,n2=d===-127,t=near?Math.atan2(4,3):n2?Math.atan2(-4,-3):d*Math.PI/180,x=5*Math.cos(t),y=5*Math.sin(t),k=3*x+4*y,on=Math.abs(Math.abs(k)-25)<1e-6;
    $("#tanO").value=d+"°";
    $("#tanSvg").innerHTML=`<path class="ax" d="M0 200H400M200 0V400"/><circle class="soft" cx="200" cy="200" r="130"/>
    <path class="gold" stroke-dasharray="5 5" d="M200 200L${X(3)} ${Y(4)}"/><text class="goldt" x="${X(3)+10}" y="${Y(4)-8}">(3, 4)</text>
    <path class="${on?"tan":"main"}" d="M${X(x-12*.8)} ${Y(y+12*.6)}L${X(x+12*.8)} ${Y(y-12*.6)}"/><circle class="dot" cx="${X(x)}" cy="${Y(y)}" r="8"/>`;
    $("#tanOut").innerHTML=stats([["P",`(${nf(x)}, ${nf(y)})`],["3x ＋ 4y",nf(k)],["(3x ＋ 4y)²",nf(k*k,1)],["柯西的上限","625"]])+`<p class="status ${on?"y":""}">${on?`等號成立：直線 3x ＋ 4y ＝ ${nf(k)} 和圓相切`:"還沒到極值：直線和圓交於兩點"}</p>`;};
  $("#tanR").oninput=draw;$("#tanGo").onclick=()=>{$("#tanR").value=53;draw();};draw();
}

/* ===== 3 柯西 ===== */
const renderCauchy=()=>hero("數A 範圍","平方和相乘，不小於乘積和的平方","記住一個訊號就好：已知平方和，要求一次式的最大或最小值，或是反過來。",["已知平方和","→","求一次式的極值"])
+`<div class="tip">柯西不等式在數A 的課綱裡（平面向量、空間向量）。數B 不考，準備數B 的同學可以改用圓心到直線的距離。</div>`
+sec("式子和意思")
+card("兩個變數","a、b、x、y 都是實數",eq("(a<sup>2</sup> ＋ b<sup>2</sup>)(x<sup>2</sup> ＋ y<sup>2</sup>)","≥","(ax ＋ by)<sup>2</sup>")
 +`<p>等號在 (x, y) 和 (a, b) 平行時成立。三個變數就是每個括號多一項：</p>`+eq("(a<sup>2</sup> ＋ b<sup>2</sup> ＋ c<sup>2</sup>)(x<sup>2</sup> ＋ y<sup>2</sup> ＋ z<sup>2</sup>)","≥","(ax ＋ by ＋ cz)<sup>2</sup>")
 +think("為什麼成立？",`<p><b>用向量：</b>u ＝ (a, b)、v ＝ (x, y)，內積 u·v ＝ |u||v| cos θ。cos<sup>2</sup>θ ≤ 1，所以 |u|<sup>2</sup>|v|<sup>2</sup> ≥ (u·v)<sup>2</sup>。</p><p><b>直接展開：</b>左邊減右邊剛好是 (ay − bx)<sup>2</sup>，平方不會是負的。</p>`))
+sec("動手試：夾角決定差多少","兩個向量的長度固定是 4 和 3，只轉動夾角。")
+`<div class="lab"><div class="ctl"><label>夾角 <input type="range" class="wide" id="cauR" min="0" max="180" value="60"><output id="cauO"></output></label></div><svg class="plot" id="cauSvg" viewBox="0 0 520 250" role="img" aria-label="兩個向量和兩條長度比較"></svg><div id="cauOut" aria-live="polite"></div></div>`
+sec("四種題型")
+card("題型一","x<sup>2</sup> ＋ y<sup>2</sup> ＝ 1，求 8x − 6y 的最大值與最小值。",`<ol class="ex-steps"><li>一次式的係數是 8、−6，湊出 8<sup>2</sup> ＋ (−6)<sup>2</sup> ＝ 100。</li><li>100 × 1 ≥ (8x − 6y)<sup>2</sup>，所以 −10 ≤ 8x − 6y ≤ 10。</li><li>等號：(x, y) 和 (8, −6) 平行，x ＝ 0.8、y ＝ −0.6 時最大，變號時最小。</li></ol>`+eq("最大",ans("10"),"，最小",ans("−10")))
+card("題型二：反過來","3x ＋ 4y ＝ 25，求 x<sup>2</sup> ＋ y<sup>2</sup> 的最小值。",`<ol class="ex-steps"><li>25(x<sup>2</sup> ＋ y<sup>2</sup>) ≥ 25<sup>2</sup>，所以 x<sup>2</sup> ＋ y<sup>2</sup> ≥ 25。</li><li>等號：設 (x, y) ＝ (3t, 4t)，代入得 25t ＝ 25，t ＝ 1，此時 (x, y) ＝ (3, 4)。</li></ol>`+eq("最小",ans("25"))+`<p>圖形上，這是原點到直線 3x ＋ 4y ＝ 25 的距離平方。這條線也就是${go("tangent","上一頁")}那條切線。</p>`)
+card("題型三：圓心不在原點","(x − 1)<sup>2</sup> ＋ (y ＋ 2)<sup>2</sup> ＝ 5，求 2x ＋ y 的最大值。",`<ol class="ex-steps"><li>先把 2x ＋ y 湊成 2(x − 1) ＋ (y ＋ 2)。展開是 2x − 2 ＋ y ＋ 2，剛好等於 2x ＋ y。</li><li>(2<sup>2</sup> ＋ 1<sup>2</sup>) × 5 ≥ (2x ＋ y)<sup>2</sup>，25 ≥ (2x ＋ y)<sup>2</sup>。</li><li>等號：(x − 1, y ＋ 2) ＝ (2, 1)，此時 (x, y) ＝ (3, −1)。</li></ol>`+eq("最大",ans("5")))
+card("題型四：平方項有分母",`x<sup>2</sup>/9 ＋ y<sup>2</sup>/4 ＝ 1，求 x ＋ y 的最大值。`,`<ol class="ex-steps"><li>把平方項寫成 (x/3)<sup>2</sup> ＋ (y/2)<sup>2</sup>，再把 x ＋ y 寫成 3 × (x/3) ＋ 2 × (y/2)。</li><li>(3<sup>2</sup> ＋ 2<sup>2</sup>) × 1 ≥ (x ＋ y)<sup>2</sup>，所以 x ＋ y ≤ √13。</li></ol>`+eq("最大",ans("√13")))
+sec("三個常見錯誤")
+`<div class="grid">${card("","忘了開根號",`<p>100 ≥ (8x − 6y)<sup>2</sup>，最大值是 10，不是 100。</p>`)}${card("","漏了後面的常數",`<p>求 8x − 6y ＋ 11 時，先求 8x − 6y 的範圍，最後每一邊都要加 11。</p>`)}${card("","沒有檢查等號",`<p>題目若限制 x、y 都是正數，等號的那一點可能不合，要回頭確認。</p>`)}</div>`
+sec("近五年考了幾次？")
+card("","查到 1 題以柯西為主",`<p>111 數A 選填 17，答對率 5%。112～115 的數A，以及五年的數B，我查的詳解都沒有用柯西當解法。</p><p>114 數A 多選 8 求圓上點的極值，詳解用的是圓和直線的距離，也可以用柯西做。</p><p>兩題的完整解法在${go("extreme","最大與最小")}。</p>`)
+`<p class="cap">查證範圍是巫老師高中數學家教與翰林的詳解。其他題目也可能有人用柯西來解，只是詳解沒有採用。同一批詳解裡，也沒有看到用算幾不等式解的題目。</p>`;
function initCauchy(){
  const draw=()=>{const d=+$("#cauR").value,t=d*Math.PI/180,dot=12*Math.cos(t)+0,r=dot*dot,ox=230,oy=150,s=36;$("#cauO").value=d+"°";
    $("#cauSvg").innerHTML=`<path class="gold" stroke-width="4" d="M${ox} ${oy}h${4*s}"/><circle class="dot2" cx="${ox+4*s}" cy="${oy}" r="7"/><text class="goldt" x="${ox+4*s+14}" y="${oy+6}">長 4</text>
    <path class="main" d="M${ox} ${oy}L${ox+3*s*Math.cos(t)} ${oy-3*s*Math.sin(t)}"/><circle class="dot" cx="${ox+3*s*Math.cos(t)}" cy="${oy-3*s*Math.sin(t)}" r="7"/><text class="ct" x="${ox+3*s*Math.cos(t)}" y="${oy-3*s*Math.sin(t)-14}" text-anchor="middle">長 3</text>
    <text x="0" y="202">左邊</text><rect x="50" y="186" width="400" height="22" rx="5" class="soft"/><text x="460" y="203">144</text>
    <text x="0" y="238">右邊</text><rect x="50" y="222" width="${400*r/144}" height="22" rx="5" fill="var(--c)"/><text x="${60+400*r/144}" y="239">${nf(r,1)}</text>`;
    $("#cauOut").innerHTML=`<p>左邊 |u|²|v|² ＝ 16 × 9 ＝ 144，不會變。內積 ＝ 12 cos ${d}° ＝ ${nf(dot)}，平方是 ${nf(r,1)}。</p><p class="status ${d%180===0?"y":""}">${d%180===0?"兩向量平行，等號成立":d===90?"兩向量垂直，右邊是 0，差距最大":"右邊比左邊小"}</p>`;};
  $("#cauR").oninput=draw;draw();
}

/* ===== 雷射互動 ===== */
const laserLab=`<div class="lab" style="margin-top:16px"><p><strong>動手試：轉動雷射，看能碰到幾個圓盤</strong></p><div class="ctl"><label>斜率 a <input type="range" class="wide" id="lasR" min="0.02" max="2.6" step="0.01" value="1.5"><output id="lasO"></output></label></div><svg class="plot" id="lasSvg" viewBox="0 0 520 400" style="overflow:hidden" role="img" aria-label="雷射與三個圓盤"></svg><div id="lasOut" aria-live="polite"></div></div>`;
function initLaser(){
  const cs=[[2,2],[4,6],[8,1]],s=50,X=x=>30+x*s,Y=y=>370-y*s;
  const draw=()=>{const a=+$("#lasR").value,ds=cs.map(([p,q])=>Math.abs(a*p-q)/Math.sqrt(a*a+1));$("#lasO").value=a.toFixed(2);
    $("#lasSvg").innerHTML=`<path class="ax" d="M0 370H520M30 0V400"/>${cs.map(([p,q],i)=>`<circle class="${ds[i]<=1?"hit":"soft"}" cx="${X(p)}" cy="${Y(q)}" r="${s}"/><text x="${X(p)}" y="${Y(q)+6}" text-anchor="middle">(${p}, ${q})</text>`).join("")}<path class="tan" d="M30 370L${X(12)} ${Y(12*a)}"/>`;
    $("#lasOut").innerHTML=stats(cs.map(([p,q],i)=>[`圓心 (${p}, ${q}) 的距離`,nf(ds[i])+(ds[i]<=1?" ✓":"")]))+`<p>距離 ≤ 1 就擊中，現在碰到 ${ds.filter(d=>d<=1).length} 個。</p>`;};
  $("#lasR").oninput=draw;draw();
}

/* ===== 8 總複習 ===== */
const drills=[
{tag:"1　絕對值",q:"|2x − 3| ＜ 7 的整數解有幾個？",o:["5","6","7","8"],a:1,back:"abs",trap:{0:"用「尾 − 頭」少算了 1 個，要再加 1。",2:"把其中一個端點算進去了。",3:"兩個端點 −2、5 都不能取。"},why:"−7 ＜ 2x − 3 ＜ 7，得 −2 ＜ x ＜ 5。整數是 −1 到 4，共 6 個。"},
{tag:"2　兩個絕對值",q:"|x ＋ 1| ＋ |x − 3| ≤ 6 的整數解有幾個？",o:["5","6","7","無窮多個"],a:2,back:"abs",trap:{0:"這是 −1 到 3 中間那段，外側還有解。",1:"左右兩側各多 1 個，別漏了一邊。",3:"往外走，距離和會越來越大，不會無限多。"},why:"中間 −1 ≤ x ≤ 3 時，距離和固定是 4，都成立。往外每多 1，和會多 2，所以兩側各能多走 1：−2 ≤ x ≤ 4，共 7 個。"},
{tag:"3　高次不等式",q:"(x − 1)<sup>2</sup>(x ＋ 2)(x − 4) ＜ 0 的解是？",o:["−2 ＜ x ＜ 4","−2 ＜ x ＜ 4 且 x ≠ 1","−2 ＜ x ＜ 1","x ＜ −2 或 x ＞ 4"],a:1,back:"abs",trap:{0:"x ＝ 1 時左邊等於 0，不小於 0，要挖掉。",2:"1 是偶次根，經過時不變號，右邊也是解。",3:"這是大於 0 的解。"},why:"(x − 1)<sup>2</sup> 在 x ≠ 1 時是正的，可以除掉，剩下 (x ＋ 2)(x − 4) ＜ 0。再把 x ＝ 1 挖掉。"},
{tag:"4　判別式",q:"x<sup>2</sup> ＋ kx ＋ 9 ＝ 0 沒有實根，整數 k 有幾個？",o:["5","11","12","13"],a:1,back:"abs",trap:{0:"只算了正的 k，0 和負的也可以。",2:"從 −5 到 5，記得把 0 算進去，但別多算。",3:"k ＝ ±6 時判別式是 0，有重根，也算有實根。"},why:"k<sup>2</sup> − 36 ＜ 0，−6 ＜ k ＜ 6，整數是 −5 到 5，共 11 個。"},
{tag:"5　對數比大小",q:"0 ＜ a ＜ 1，下列哪個最小？",o:["0","log a","2 log a","log √a"],a:2,back:"logs",trap:{0:"其他三個都是負數，都比 0 小。",1:"log a 是負的，乘 2 會更小。",3:"log √a ＝ (1/2) log a，離 0 最近，是三個負數裡最大的。"},why:"log a ＜ 0，所以 2 log a ＜ log a ＜ (1/2) log a ＜ 0。"},
{tag:"6　三角不等式",q:"0 ≤ θ ≤ 2π，sin θ ＞ 1/2 的範圍有多長？",o:["π/3","2π/3","5π/6","4π/3"],a:1,back:"logs",trap:{0:"只算到 π/2，右半邊還有一段。",2:"5π/6 是右邊的端點，還要減掉左邊的 π/6。",3:"這是 sin θ ＜ 1/2 的長度。"},why:"π/6 ＜ θ ＜ 5π/6，長度是 5π/6 − π/6 ＝ 2π/3。"},
{tag:"7　點在圓上",q:"圓 x<sup>2</sup> ＋ y<sup>2</sup> ＝ 10，過 (−1, 3) 的切線是？",o:["3x ＋ y ＝ 0","−x ＋ 3y ＝ 10","−x ＋ 3y ＝ √10","x ＋ 3y ＝ 10"],a:1,back:"tangent",trap:{0:"這是過圓心的直徑，不是切線。",2:"右邊是 r<sup>2</sup>，不是 r。",3:"x 的係數要照著點的坐標，是 −1。"},why:"先檢查 1 ＋ 9 ＝ 10，點在圓上。代公式得 −x ＋ 3y ＝ 10。"},
{tag:"8　點在圓外",q:"過 (3, 5) 作圓 x<sup>2</sup> ＋ y<sup>2</sup> ＝ 9 的切線，設斜率只解出 m ＝ 8/15。另一條是？",o:["沒有另一條","x ＝ 3","y ＝ 5","3x ＋ 5y ＝ 9"],a:1,back:"tangent",trap:{0:"圓外一點一定有兩條切線。",2:"圓心到 y ＝ 5 的距離是 5，不等於半徑 3。",3:"這是兩個切點的連線，不是切線。"},why:"少掉的那條沒有斜率，是鉛直線 x ＝ 3。圓心到它的距離剛好是 3。"},
{tag:"9　柯西（數A）",q:"x<sup>2</sup> ＋ y<sup>2</sup> ＝ 13，2x ＋ 3y 的最大值是？",o:["√13","13","26","169"],a:1,back:"cauchy",trap:{0:"開根號前是 13 × 13，不是 13。",2:"兩個 13 要相乘再開根號，不是相加。",3:"忘了開根號。"},why:"(4 ＋ 9)(x<sup>2</sup> ＋ y<sup>2</sup>) ≥ (2x ＋ 3y)<sup>2</sup>，169 ≥ (2x ＋ 3y)<sup>2</sup>，最大是 13，在 (2, 3)。"},
{tag:"10　柯西反過來（數A）",q:"x − 2y ＋ 2z ＝ 12，x<sup>2</sup> ＋ y<sup>2</sup> ＋ z<sup>2</sup> 的最小值是？",o:["4","16","48","144"],a:1,back:"cauchy",trap:{0:"4 是原點到平面的距離，題目要的是平方。",2:"144 要除以 9，不是除以 3。",3:"還要除以係數的平方和 1 ＋ 4 ＋ 4 ＝ 9。"},why:"9(x<sup>2</sup> ＋ y<sup>2</sup> ＋ z<sup>2</sup>) ≥ 144，最小是 16。"},
{tag:"11　限定範圍",q:"f(x) ＝ x<sup>2</sup> − 4x ＋ 7，0 ≤ x ≤ 5。最大值與最小值的和是？",o:["10","12","15","19"],a:2,back:"extreme",trap:{0:"最大值不在 x ＝ 0，x ＝ 5 離頂點更遠。",1:"這只是最大值，還要加上最小值。",3:"直接代兩個端點了，最小值在頂點。"},why:"f(x) ＝ (x − 2)<sup>2</sup> ＋ 3，最小是 3。x ＝ 5 離 2 最遠，最大是 9 ＋ 3 ＝ 12。和是 15。"},
{tag:"12　碰到圓",q:"直線 y ＝ ax 和圓 (x − 3)<sup>2</sup> ＋ (y − 1)<sup>2</sup> ＝ 1 有交點，a 的範圍是？",o:["0 ≤ a ≤ 3/4","0 ＜ a ＜ 3/4","a ≤ 3/4","a ＝ 0 或 3/4"],a:0,back:"region",trap:{1:"相切也算有交點，端點要包含。",2:"a 是負數時，直線往右下走，碰不到圓。",3:"這兩個只是相切的情形。"},why:"|3a − 1| ≤ √(a<sup>2</sup> ＋ 1)，平方得 8a<sup>2</sup> − 6a ≤ 0，2a(4a − 3) ≤ 0，所以 0 ≤ a ≤ 3/4。"}
];
const renderReview=()=>hero("考前看這頁","先看速查，再做 12 題","答錯時先讀那句說明，再回到對應的那一頁。",null)
+sec("速查表")
+tb(["看到","寫成","檢查"],[
["|x − a| ＜ r","a − r ＜ x ＜ a ＋ r","端點含不含"],
["|甲| ≥ |乙|","甲<sup>2</sup> − 乙<sup>2</sup> ≥ 0，平方差分解","提出負號要變向"],
["多項式 ＞ 0","因式分解，奇次穿、偶次彈","x 的係數先變成正的"],
["沒有實根","判別式 ＜ 0","判別式 ＝ 0 是有實根"],
["log、三角比大小","先看函數增減","真數 ＞ 0，角度的範圍"],
["直線和圓有交點","圓心到直線的距離 ≤ 半徑","相切時取等號"],
["過圓上一點的切線","x<sub>0</sub>x ＋ y<sub>0</sub>y ＝ r<sup>2</sup>","點真的在圓上"],
["過圓外一點的切線","設斜率，距離 ＝ 半徑","要有兩條，別漏鉛直線"],
["已知平方和，求一次式","柯西，或距離 ≤ 半徑","等號成立的點，最後要開根號"],
["限定範圍的二次函數","配方，比頂點和兩端","頂點在不在範圍內"]])
+sec("練習 12 題","第 9、10 題是數A 範圍，其他數A、數B 都適用。")+`<div id="drillBox">${quizHTML(drills,"drill")}</div><div class="score" id="score" aria-live="polite"></div>`
+sec("資料來源與說明")
+`<div class="card">${list([
`111～115 學年度數A、數B 題目與答案：<a href="https://top1tutorinasia.com/115a-college-entrance-exam-math">巫老師高中數學家教</a>的歷屆詳解，112～115 數A 與 113～115 數B 另有翰林學測精彩解析`,
`答對率：御藍教育〈<a href="https://www.royalblue-education.com/guides/exam-item-difficulty">學測數學歷屆逐題答對率總表</a>〉`,
"柯西不等式的考試範圍：大考中心《分科測驗數學考科考試說明》附表",
"題意為改寫，圖、解說、互動與練習題另行編寫。分類時只收解題過程明顯用到不等式、範圍或極值的題目，不是每一題都收"])}</div>`;
function initReview(){
  let res={};const box=$("#drillBox");
  const draw=()=>{const k=Object.keys(res).length,r=Object.values(res).filter(Boolean).length,weak=[...new Set(Object.entries(res).filter(([,v])=>!v).map(([i])=>drills[i].back))];
    $("#score").innerHTML=`<span>已作答 ${k}／${drills.length}，答對 ${r} 題</span>${k===drills.length?`<span>${weak.length?"建議回去看："+weak.map(w=>tabName[w]).join("、"):"全部答對"}</span>`:""}${k?`<button id="again">重新作答</button>`:""}`;};
  initQuiz(box,drills,(i,ok)=>{res[i]=ok;draw();});
  $("#score").addEventListener("click",e=>{if(e.target.id!=="again")return;res={};box.querySelectorAll(".opts button").forEach(b=>{b.disabled=false;b.className="";});box.querySelectorAll(".fbk").forEach(f=>f.innerHTML="");draw();box.scrollIntoView();});
  draw();
}

/* 題目索引與全部展開 */
document.addEventListener("click",e=>{
  const q=e.target.closest("[data-q]");
  if(q){const b=bank.find(x=>x.id===q.dataset.q);openTab(b.g);document.getElementById("q"+b.id).scrollIntoView();}
  const all=e.target.closest("[data-all]");
  if(all){const open=all.textContent==="全部展開";document.querySelectorAll(`#${all.dataset.all} .sol details`).forEach(d=>d.open=open);all.textContent=open?"全部收合":"全部展開";}
});

/* ===== 分頁切換 ===== */
const renderers={map:[renderMap],tangent:[renderTangent,initTangent],cauchy:[renderCauchy,initCauchy],abs:[()=>renderGroup("abs")],logs:[()=>renderGroup("logs")],region:[()=>renderGroup("region"),initLaser],extreme:[()=>renderGroup("extreme")],review:[renderReview,initReview]};
Object.entries(renderers).forEach(([id,[render,init]])=>{document.getElementById(id).innerHTML=render();if(init)init();});
const buttons=document.querySelectorAll(".tab-btn");
function showTab(id){
  if(!Object.hasOwn(renderers,id))id=Object.keys(renderers)[0];
  buttons.forEach(b=>{const on=b.dataset.tab===id;b.classList.toggle("active",on);b.setAttribute("aria-selected",on);
    if(on){const n=b.parentElement;n.scrollLeft=b.offsetLeft-(n.clientWidth-b.offsetWidth)/2;}});
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id===id));
}
function openTab(id){history.replaceState(null,"","#"+id);showTab(id);window.scrollTo({top:0});}
buttons.forEach(b=>b.addEventListener("click",()=>openTab(b.dataset.tab)));
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)openTab(g.dataset.go);});
showTab(location.hash.slice(1));
window.addEventListener("hashchange",()=>showTab(location.hash.slice(1)));

/* ===== 明亮／暗色 ===== */
(function(){
  const root=document.documentElement,mq=window.matchMedia("(prefers-color-scheme: dark)");
  const btns=document.querySelectorAll("[data-theme-btn]");
  const current=()=>root.getAttribute("data-theme")||(mq.matches?"dark":"light");
  const mark=()=>btns.forEach(b=>b.classList.toggle("on",b.dataset.themeBtn===current()));
  btns.forEach(b=>b.addEventListener("click",()=>{
    root.setAttribute("data-theme",b.dataset.themeBtn);
    try{localStorage.setItem("iq-theme",b.dataset.themeBtn);}catch(e){}
    mark();
  }));
  mq.addEventListener("change",mark);
  mark();
})();

/* ===== 版型小工具 ===== */
const hero=(src,title,lead,f)=>`
  <div class="hero"><span class="src">${src}</span><h2>${title}</h2><p class="lead">${lead}</p>
  ${f?`<div class="formula">${formula(f)}</div>`:""}</div>`;
const formula=parts=>parts.map(p=>/^[＋→＝+÷×]$/.test(p)?`<i>${p}</i>`:`<span>${p}</span>`).join("");
const sec=(title,note)=>`<h3 class="sec-title">${title}</h3>${note?`<p class="sec-note">${note}</p>`:""}`;
const list=items=>`<ul>${items.map(t=>`<li>${t}</li>`).join("")}</ul>`;
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const C=(n,k)=>`<span class="cp" role="img" aria-label="C ${n} 取 ${k}">C<span aria-hidden="true"><span>${n}</span><span>${k}</span></span></span>`;
const eq=(...p)=>`<div class="eq">${p.map(x=>`<span>${x}</span>`).join("")}</div>`;
const ans=x=>`<span class="ans">${x}</span>`;
const think=(q,a)=>`<details class="think"><summary>${q}</summary><div>${a}</div></details>`;
const card=(no,q,body)=>`<div class="card">${no?`<span class="qno">${no}</span>`:""}<p class="ask">${q}</p>${body}</div>`;
const go=(tab,text)=>`<button class="link" data-go="${tab}">${text}</button>`;
const stats=o=>`<div class="stats">${o.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join("")}</div>`;
const tb=(h,rows)=>`<div class="scroll"><table class="table"><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
const press=(sel,v)=>document.querySelectorAll(sel+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v));
const $=s=>document.querySelector(s);

/* ===== 統計小工具 ===== */
const sum=a=>a.reduce((x,y)=>x+y,0), mean=a=>sum(a)/a.length;
const sd=a=>{const m=mean(a);return Math.sqrt(sum(a.map(x=>(x-m)**2))/a.length);};
/* n×k/100：整數取這筆和下一筆平均，不是整數就進位 */
const pct=(a,k)=>{a=[...a].sort((x,y)=>x-y);const p=a.length*k/100;return Number.isInteger(p)?(a[p-1]+a[p])/2:a[Math.ceil(p)-1];};
const corr=(x,y)=>{const mx=mean(x),my=mean(y),xy=sum(x.map((v,i)=>(v-mx)*(y[i]-my))),d=Math.sqrt(sum(x.map(v=>(v-mx)**2))*sum(y.map(v=>(v-my)**2)));return d<1e-9?NaN:xy/d;};
const comb=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r);};
const nf=(x,d=2)=>{const r=+x.toFixed(d);return String(Object.is(r,-0)?0:r).replace("-","−");};

/* ===== 1 中心與位置 ===== */
const renderCenter=()=>hero("型一、型二","數據的中間在哪裡","平均數看的是總和，中位數和四分位數看的是排第幾。分清楚這兩種，後面的題目就好判斷。",["平均數看總和","中位數看排序"])
+sec("極端值會動到誰？","拖動最大的那一筆，看哪些量跟著變、哪些不動。")
+`<div class="lab"><div class="ctl"><label>最大的一筆 <input type="range" class="wide" id="maxV" min="33" max="80" value="41"><output id="maxVo"></output></label></div>
  <svg class="plot" id="boxSvg" viewBox="0 0 520 150" role="img" aria-label="十筆數據的盒狀圖"></svg><div id="boxOut" aria-live="polite"></div></div>`
+sec("四分位數是什麼？","把數據由小排到大，用三個位置切成四等份，這三個位置的數就是四分位數。")
+`<div class="scroll"><table class="table"><tr><th>記號</th><th>名稱</th><th>就是</th><th>意思</th></tr>
<tr><td>Q<sub>1</sub></td><td>第一四分位數</td><td>第 25 百分位數</td><td>約有 1/4 的數據不超過它</td></tr>
<tr><td>Q<sub>2</sub></td><td>第二四分位數</td><td>第 50 百分位數，也就是中位數</td><td>約有一半的數據不超過它</td></tr>
<tr><td>Q<sub>3</sub></td><td>第三四分位數</td><td>第 75 百分位數</td><td>約有 3/4 的數據不超過它</td></tr></table></div>
<p class="cap">四分位距 ＝ Q<sub>3</sub> − Q<sub>1</sub>，是中間一半數據的寬度。上面盒狀圖的盒子，左邊是 Q<sub>1</sub>，中間的線是 Q<sub>2</sub>，右邊是 Q<sub>3</sub>。</p>`
+sec("怎麼求：先算位置，再取數字")
+card("例題","12、15、18、20、21、24、26、30、33、41 共 10 筆，求 Q<sub>1</sub>、Q<sub>2</sub>、Q<sub>3</sub>。",
  `<p>第 k 百分位數，先算 n × k ÷ 100。算出來是整數，就取這一筆和下一筆的平均；不是整數，就進位取那一筆。</p>
  <div class="scroll"><table class="table"><tr><th>要求</th><th>位置</th><th>結果</th></tr>
  <tr><td>Q<sub>1</sub></td><td>10 × 0.25 ＝ 2.5，進位到第 3 筆</td><td>18</td></tr>
  <tr><td>Q<sub>2</sub></td><td>10 × 0.5 ＝ 5，第 5、6 筆平均</td><td>(21 ＋ 24) ÷ 2 ＝ 22.5</td></tr>
  <tr><td>Q<sub>3</sub></td><td>10 × 0.75 ＝ 7.5，進位到第 8 筆</td><td>30</td></tr></table></div>
  <p>四分位距 ＝ 30 − 18 ＝ 12。</p>`)
+`<div class="tip">不同課本對四分位數的取法可能略有差異，答案會差一點。題目有寫定義，就照題目的。</div>`
+sec("有未知數時，分段討論")
+card("例題","6、9、10、15、x 五筆數據的平均數等於中位數，x 可能是多少？",
  `<p>四個已知數的和是 40，平均數是 (40 ＋ x) ÷ 5。中位數是排序後第 3 筆，要看 x 落在哪一段。</p>
  <div class="scroll"><table class="table"><tr><th>x 的範圍</th><th>中位數</th><th>解出 x</th><th>檢查</th></tr>
  <tr><td>x ≤ 9</td><td>9</td><td>40 ＋ x ＝ 45，x ＝ 5</td><td>在範圍內 ✓</td></tr>
  <tr><td>9 ＜ x ＜ 10</td><td>x</td><td>40 ＋ x ＝ 5x，x ＝ 10</td><td>不在範圍內 ✕</td></tr>
  <tr><td>x ≥ 10</td><td>10</td><td>40 ＋ x ＝ 50，x ＝ 10</td><td>在範圍內 ✓</td></tr></table></div>`
  +eq("x ＝",ans("5 或 10"))+`<p>每一段解完，都要回頭看 x 有沒有落在那一段。</p>`);
function initCenter(){
  const base=[12,15,18,20,21,24,26,30,33],X=v=>20+(v-10)*6.6;
  const draw=()=>{
    const v=+$("#maxV").value,a=[...base,v],q=[25,50,75].map(k=>pct(a,k));$("#maxVo").value=v;
    $("#boxSvg").innerHTML=`<line class="ax" x1="20" y1="120" x2="500" y2="120"/>${[10,20,30,40,50,60,70,80].map(t=>`<line class="ax" x1="${X(t)}" y1="116" x2="${X(t)}" y2="124"/><text class="mut" x="${X(t)}" y="144" text-anchor="middle">${t}</text>`).join("")}
      <line class="main" x1="${X(12)}" y1="45" x2="${X(q[0])}" y2="45"/><line class="main" x1="${X(q[2])}" y1="45" x2="${X(v)}" y2="45"/>
      <rect class="soft" x="${X(q[0])}" y="22" width="${X(q[2])-X(q[0])}" height="46"/><line class="main" x1="${X(q[1])}" y1="22" x2="${X(q[1])}" y2="68"/>
      ${[12,v].map(t=>`<line class="main" x1="${X(t)}" y1="33" x2="${X(t)}" y2="57"/>`).join("")}
      ${a.map(t=>`<circle class="dot" cx="${X(t)}" cy="104" r="6"/>`).join("")}
      <path class="gold" d="M${X(mean(a))} 76V116"/><text class="goldt" x="${X(mean(a))}" y="14" text-anchor="middle">平均</text><path class="gold" d="M${X(mean(a))} 18V76" stroke-dasharray="4 4"/>`;
    $("#boxOut").innerHTML=`<p><b>不動：</b></p>${stats([["Q<sub>1</sub>",q[0]],["中位數",q[1]],["Q<sub>3</sub>",q[2]],["四分位距",q[2]-q[0]]])}<p><b>會動：</b></p>${stats([["平均數",nf(mean(a))],["標準差",nf(sd(a))],["全距",v-12]])}<p>它一直是最後一筆，第 3、5、6、8 筆沒換人，所以盒子不動。</p>`;
  };
  $("#maxV").oninput=draw;draw();
}

/* ===== 2 標準差 ===== */
const renderSpread=()=>hero("型三","離平均有多遠","每一筆和平均的差叫離差。離差平方後取平均，再開根號，就是標準差。開根號前的那個數，叫變異數。",["求平均","→","算離差","→","平方平均","→","開根號"])
+sec("跟著算一次")
+card("例題","求 2、3、6、9、10 的標準差。",
  `<div class="scroll"><table class="table"><tr><th>數據</th><td>2</td><td>3</td><td>6</td><td>9</td><td>10</td></tr>
  <tr><th>離差</th><td>−4</td><td>−3</td><td>0</td><td>3</td><td>4</td></tr><tr><th>平方</th><td>16</td><td>9</td><td>0</td><td>9</td><td>16</td></tr></table></div>
  <p>平均是 30 ÷ 5 ＝ 6。離差加起來一定是 0，先用這點檢查有沒有算錯。</p>`
  +eq("變異數","＝",fr("16 ＋ 9 ＋ 0 ＋ 9 ＋ 16","5"),"＝","10","，標準差","＝",ans("√10 ≈ 3.16"))
  +`<p>變異數的單位是原單位的平方，開根號後才和原數據同單位，所以平常說「離平均多遠」都用標準差。兩組數據一起看，請到${go("relate","相關與迴歸")}。</p>`
  +think("換一個公式驗算",`<p>變異數也等於「平方的平均，減平均的平方」。平方和是 4 ＋ 9 ＋ 36 ＋ 81 ＋ 100 ＝ 230，230 ÷ 5 − 6<sup>2</sup> ＝ 46 − 36 ＝ 10，一樣。</p><p>平均數不是整數時，這個公式比較好算。</p>`))
+`<div class="pair"><div class="bad"><span class="i">✕</span>除以 n − 1</div><div class="good"><span class="i">✓</span>高中課本與學測都除以 n</div></div>`
+sec("動手試：離差的平方就是正方形","拖動五筆數據，正方形的邊長是離差，面積就是離差平方。變異數是這些面積的平均。")
+`<div class="lab"><div class="ctl" id="sdCtl">${[2,3,6,9,10].map((v,i)=>`<label>${"ABCDE"[i]} <input type="range" min="0" max="12" value="${v}" data-i="${i}" aria-label="第 ${i+1} 筆"><output></output></label>`).join("")}</div>
  <svg class="plot" id="sdSvg" viewBox="0 0 520 330" role="img" aria-label="離差正方形"></svg><div id="sdOut" aria-live="polite"></div></div>`
+sec("不用算，也能比大小")
+`<div class="grid">
 ${card("","4、5、6 和 1、5、9，誰的標準差大？",think("想好了再打開",`<p>平均都是 5。1、5、9 離平均比較遠，標準差比較大。</p>`))}
 ${card("","1、5、9 再加一筆 5，標準差怎麼變？",think("想好了再打開",`<p>5 正好是平均，離差是 0。總離差平方和不變，筆數變多，所以標準差<b>變小</b>。</p>`))}
 ${card("","標準差可能比全距大嗎？",think("想好了再打開",`<p>不可能，它最多是全距的一半。算出來超過，就是算錯了。標準差是 0，代表每一筆都一樣。</p>`))}
</div>`;
function initSpread(){
  const inp=[...document.querySelectorAll("#sdCtl input")],X=v=>40+v*36,Y=290;
  const draw=()=>{
    const a=inp.map(i=>+i.value),m=mean(a);inp.forEach(i=>i.nextElementSibling.value=i.value);
    $("#sdSvg").innerHTML=a.map(v=>{const w=Math.abs(v-m)*36;return w<.5?"":`<rect class="soft" x="${Math.min(X(v),X(m))}" y="${Y-w}" width="${w}" height="${w}"/>`;}).join("")
      +`<line class="ax" x1="30" y1="${Y}" x2="490" y2="${Y}"/>${Array.from({length:13},(_,t)=>`<text class="mut" x="${X(t)}" y="${Y+26}" text-anchor="middle">${t}</text>`).join("")}
      <path class="gold" d="M${X(m)} 12V${Y}"/><text class="goldt" x="${X(m)+6}" y="22">平均 ${nf(m)}</text>${a.map((v,i)=>{const k=a.slice(0,i).filter(x=>x===v).length;return `<circle class="dot" cx="${X(v)}" cy="${Y-k*13}" r="7"/>`;}).join("")}`;
    const s=sum(a.map(v=>(v-m)**2));
    $("#sdOut").innerHTML=stats([["面積總和",nf(s)],["變異數",nf(s/5)],["標準差",nf(Math.sqrt(s/5))],["全距的一半",nf((Math.max(...a)-Math.min(...a))/2)]]);
  };
  inp.forEach(i=>i.oninput=draw);draw();
}

/* ===== 3 平移伸縮 ===== */
const renderShift=()=>hero("型四","加減只是搬家，乘除才會變寬","換單位、調分數、標準化，都是把每一筆 x 變成 ax ＋ b。這一型幾乎不用計算。",["y ＝ ax ＋ b","→","平均跟著變","標準差只乘 |a|"])
+sec("動手試：改變 a 和 b","上排是原數據 2、3、6、9、10，下排是變換後。")
+`<div class="lab"><div class="ctl"><label>a <input type="range" class="wide" id="shA" min="-3" max="3" step="0.5" value="2"><output id="shAo"></output></label><label>b <input type="range" class="wide" id="shB" min="-10" max="10" value="5"><output id="shBo"></output></label></div>
 <svg class="plot" id="shSvg" viewBox="0 0 520 170" role="img" aria-label="變換前後的數據"></svg><div id="shOut" aria-live="polite"></div></div>`
+sec("一張表記住")
+`<div class="scroll"><table class="table"><tr><th>統計量</th><th>每筆加 b</th><th>每筆乘 a</th><th>a 是負數時</th></tr>
<tr><td>平均數、中位數</td><td>加 b</td><td>乘 a</td><td>照乘，變號</td></tr>
<tr><td>標準差、全距、四分位距</td><td>不變</td><td>乘 |a|</td><td>仍是正的</td></tr>
<tr><td>變異數</td><td>不變</td><td>乘 a<sup>2</sup></td><td>仍是正的</td></tr>
<tr><td>相關係數</td><td>不變</td><td>不變</td><td>只有一邊乘負數，才變號</td></tr></table></div>`
+`<div class="pair"><div class="bad"><span class="i">✕</span>每筆乘 −3，標準差變成 −3 倍</div><div class="good"><span class="i">✓</span>每筆乘 −3，標準差變成 3 倍</div></div>`
+sec("標準化：不同科目也能比")
+`<div class="grid two">
${card("例題","小安數學 72 分，全班平均 60、標準差 8；國文 78 分，全班平均 70、標準差 4。哪一科在班上相對比較好？",
 `<p>標準化就是看高出平均幾個標準差：</p>`+eq("z","＝",fr("x − μ","σ"))+list(["數學：(72 − 60) ÷ 8 ＝ 1.5","國文：(78 − 70) ÷ 4 ＝ 2"])+`<p>國文高出 2 個標準差，相對比較好。標準化後的數據，平均一定是 0，標準差一定是 1。</p>`)}
${card("例題","某城市每日均溫的平均是 20 °C、標準差 5 °C。改用華氏 F ＝ 1.8C ＋ 32，各是多少？",
 list(["平均：1.8 × 20 ＋ 32 ＝ 68 °F","標準差：1.8 × 5 ＝ 9 °F，32 不影響"])+`<p>換單位的題目，先把式子寫成 ax ＋ b，再看 a 就好。</p>`)}
</div>`;
function initShift(){
  const d=[2,3,6,9,10],X=v=>260+v*6;
  const draw=()=>{
    const a=+$("#shA").value,b=+$("#shB").value,y=d.map(x=>a*x+b);$("#shAo").value=nf(a);$("#shBo").value=nf(b);
    const row=(v,cy,c)=>`<line class="ax" x1="14" y1="${cy}" x2="506" y2="${cy}"/>${v.map(t=>`<circle class="${c}" cx="${X(t)}" cy="${cy}" r="7"/>`).join("")}<path class="gold" d="M${X(mean(v))} ${cy-20}V${cy+20}"/>`;
    $("#shSvg").innerHTML=`<text class="mut" x="14" y="26">x</text>${row(d,50,"dot2")}<text class="mut" x="14" y="92">y</text>${row(y,116,"dot")}${[-40,-20,0,20,40].map(t=>`<text class="mut" x="${X(t)}" y="162" text-anchor="middle">${nf(t)}</text>`).join("")}`;
    $("#shOut").innerHTML=stats([["原平均",nf(mean(d))],["新平均",nf(mean(y))],["原標準差",nf(sd(d))],["新標準差",nf(sd(y))]])
      +`<p>新平均 ＝ ${nf(a)} × 6 ${b<0?"−":"＋"} ${Math.abs(b)} ＝ ${nf(mean(y))}。新標準差 ＝ ${nf(Math.abs(a))} × 3.16 ≈ ${nf(sd(y))}${a<0?"，負號不影響寬度，但順序左右顛倒":a===0?"，全部擠成同一點":""}。</p>`;
  };
  $("#shA").oninput=$("#shB").oninput=draw;draw();
}

/* ===== 4 相關與迴歸 ===== */
const SETS={up:{t:"正相關",p:[[1,2],[2.5,2],[3.5,4],[5,4],[6.5,5.5],[8,5.5],[9.5,8],[11,7]]},down:{t:"負相關",p:[[1,8],[2.5,6.5],[3.5,7],[5,5],[6.5,5],[8,3],[9.5,3.5],[11,1.5]]},none:{t:"幾乎無關",p:[[2,2],[2,7],[4,5],[6,1.5],[6,7.5],[8,4],[10,2],[10,7]]},curve:{t:"彎的關係",p:[[1,8],[2.5,5],[4,2.8],[5.5,2],[6.5,2],[8,2.8],[9.5,5],[11,8]]},out:{t:"一個離群點",p:[[2,3],[3,2],[3,4],[4,3],[2.5,3.5],[3.5,2.5],[3,3],[11,8]]}};
const PROJ=[[-3,-6.2],[-2.4,-4.2],[-1.9,-4.4],[-1.3,-2],[-.5,-1.6],[.2,.9],[.7,.8],[1.2,3],[1.8,3.1],[2.3,5.1],[2.9,5.5]];
const LINES=[["y ＝ 2x",1,2],["y ＝ −2x",1,-2],["y ＝ −x",1,-1],["y ＝ x/2",2,1],["y ＝ −x/2",2,-1]];
/* 四個量共用的範例數據：讀書時數、成績 */
const FN=["甲","乙","丙","丁","戊"],FX=[1,3,4,5,7],FY=[55,75,65,70,85];
const pn=x=>x<0?`(${nf(x)})`:nf(x);
const figCov=(()=>{const X=x=>50+x*54,Y=y=>300-(y-50)*6.6;
 return `<svg class="plot" viewBox="0 0 500 345" style="max-width:520px" role="img" aria-label="每個點和平均點圍成長方形，兩塊綠色大、一塊紅色小"><path class="ax" d="M50 20V300H480"/>${FX.map((x,i)=>{const d=(x-4)*(FY[i]-70);return d?`<rect class="${d>0?"pos":"neg"}" style="fill-opacity:.25;stroke:var(--${d>0?"green":"red"})" x="${Math.min(X(x),X(4))}" y="${Math.min(Y(FY[i]),Y(70))}" width="${Math.abs(X(x)-X(4))}" height="${Math.abs(Y(FY[i])-Y(70))}"/>`:"";}).join("")}
 <path class="gold" stroke-dasharray="6 5" d="M${X(4)} 20V300M50 ${Y(70)}H480"/>${FX.map((x,i)=>`<circle class="dot" cx="${X(x)}" cy="${Y(FY[i])}" r="7"/>`).join("")}
 <text x="${X(2.5)}" y="${Y(61)}" text-anchor="middle" style="fill:var(--green);font-weight:700">＋45</text><text x="${X(5.5)}" y="${Y(76.5)}" text-anchor="middle" style="fill:var(--green);font-weight:700">＋45</text><text x="${X(3)-12}" y="${Y(74)}" text-anchor="end" style="fill:var(--red);font-weight:700">−5</text>
 ${FX.map(x=>`<text class="mut" x="${X(x)}" y="320" text-anchor="middle">${x}</text>`).join("")}${[55,70,85].map(y=>`<text class="mut" x="42" y="${Y(y)+6}" text-anchor="end">${y}</text>`).join("")}<text class="mut" x="480" y="342" text-anchor="end">讀書時數</text><text class="mut" x="58" y="32">成績</text></svg>`;})();
const fourHTML=()=>sec("四個量，各在問什麼")
+tb(["名稱","在問什麼","怎麼算","單位"],[
["變異數 σ<sup>2</sup>","一組數據有多分散","離差平方的平均","原單位的平方"],
["標準差 σ","一組數據離平均大約多遠","變異數開根號","和原數據相同"],
["共變異數 Cov","兩組數據是同向還是反向變動","兩邊離差相乘，再取平均","兩個單位相乘"],
["相關係數 r","同向或反向的程度有多強","共變異數 ÷ 兩個標準差","沒有單位，−1 到 1"]])
+`<p class="cap">共變異數的英文是 covariance。把它的兩組數據換成同一組，離差乘自己就是離差平方，所以變異數是共變異數的特例。</p>`
+sec("同一組數據，從頭算到尾","五位學生的每週讀書時數 x 和考試成績 y，數據是自編的。")
+`<div class="card"><div class="step" style="margin-top:0"><h4><span>1</span>先求平均，再列離差</h4><div><p>x 的平均：(1 ＋ 3 ＋ 4 ＋ 5 ＋ 7) ÷ 5 ＝ 20 ÷ 5 ＝ <b>4</b> 小時</p><p>y 的平均：(55 ＋ 75 ＋ 65 ＋ 70 ＋ 85) ÷ 5 ＝ 350 ÷ 5 ＝ <b>70</b> 分</p><p>離差 ＝ 自己的數字 − 平均：</p>
${tb(["學生","x","y","x 離差","y 離差"],FN.map((n,i)=>[n,FX[i],FY[i],`${FX[i]} − 4 ＝ ${nf(FX[i]-4)}`,`${FY[i]} − 70 ＝ ${nf(FY[i]-70)}`]).concat([["合計",20,350,0,0]]))}
<p>再把離差平方，以及兩個離差相乘：</p>
${tb(["學生","x 離差平方","y 離差平方","離差相乘"],FN.map((n,i)=>{const a=FX[i]-4,b=FY[i]-70;return [n,`${pn(a)}<sup>2</sup> ＝ ${a*a}`,`${pn(b)}<sup>2</sup> ＝ ${b*b}`,`${pn(a)} × ${pn(b)} ＝ ${nf(a*b)}`];}).concat([["合計","9 ＋ 1 ＋ 0 ＋ 1 ＋ 9 ＝ <b>20</b>","225 ＋ 25 ＋ 25 ＋ 0 ＋ 225 ＝ <b>500</b>","45 − 5 ＋ 0 ＋ 0 ＋ 45 ＝ <b>85</b>"]]))}</div></div>
<div class="step"><h4><span>2</span>變異數：離差平方的平均</h4><div>${eq("x：",fr("9 ＋ 1 ＋ 0 ＋ 1 ＋ 9","5"),"＝",fr("20","5"),"＝",ans("4"))}${eq("y：",fr("225 ＋ 25 ＋ 25 ＋ 0 ＋ 225","5"),"＝",fr("500","5"),"＝",ans("100"))}<p>離差有正有負，直接相加一定是 0，所以先平方。代價是單位也平方了，變成「平方小時」，不好解讀。</p></div></div>
<div class="step"><h4><span>3</span>標準差：開根號，單位變回來</h4><div>${eq("σ<sub>x</sub> ＝ √4 ＝",ans("2"),"小時","，　σ<sub>y</sub> ＝ √100 ＝",ans("10"),"分")}<p>可以這樣說：讀書時數離平均大約 2 小時，成績離平均大約 10 分。</p></div></div>
<div class="step"><h4><span>4</span>共變異數：離差相乘的平均</h4><div>${figCov}<p>每個點和平均點圍成一個長方形，邊長是兩個離差，面積就是相乘的結果。</p><p>兩邊同時高於平均、或同時低於平均，相乘是<strong style="color:var(--green)">正的</strong>。一高一低，相乘是<strong style="color:var(--red)">負的</strong>。丙、丁各有一個離差是 0，沒有面積。</p>${eq("Cov","＝",fr("45 − 5 ＋ 0 ＋ 0 ＋ 45","5"),"＝",fr("85","5"),"＝",ans("17"))}<p>結果是正的，代表讀書時數多的人，成績大致也比較高。</p></div></div>
<div class="step"><h4><span>5</span>相關係數：除掉兩個標準差</h4><div><p>17 算大還是小？單看這個數字不知道，因為它會跟著單位變。除以兩個標準差，單位就消掉了。</p>${eq("r","＝",fr("Cov","σ<sub>x</sub> × σ<sub>y</sub>"),"＝",fr("17","2 × 10"),"＝",ans("0.85"))}<p>0.85 接近 1，是很明顯的正相關。</p></div></div></div>`
+sec("彙整：每個數字從哪裡來","由上往下算，下面的數字都用到上面的結果。")
+tb(["數字","是什麼","算式"],[
["4","x 的平均","(1 ＋ 3 ＋ 4 ＋ 5 ＋ 7) ÷ 5 ＝ 20 ÷ 5"],
["70","y 的平均","(55 ＋ 75 ＋ 65 ＋ 70 ＋ 85) ÷ 5 ＝ 350 ÷ 5"],
["20","x 離差平方和","(−3)<sup>2</sup> ＋ (−1)<sup>2</sup> ＋ 0<sup>2</sup> ＋ 1<sup>2</sup> ＋ 3<sup>2</sup> ＝ 9 ＋ 1 ＋ 0 ＋ 1 ＋ 9"],
["500","y 離差平方和","(−15)<sup>2</sup> ＋ 5<sup>2</sup> ＋ (−5)<sup>2</sup> ＋ 0<sup>2</sup> ＋ 15<sup>2</sup> ＝ 225 ＋ 25 ＋ 25 ＋ 0 ＋ 225"],
["85","離差相乘的和","(−3) × (−15) ＋ (−1) × 5 ＋ 0 × (−5) ＋ 1 × 0 ＋ 3 × 15 ＝ 45 − 5 ＋ 0 ＋ 0 ＋ 45"],
["4","x 的變異數","x 離差平方和 ÷ 人數 ＝ 20 ÷ 5"],
["100","y 的變異數","y 離差平方和 ÷ 人數 ＝ 500 ÷ 5"],
["2","x 的標準差","√(x 的變異數) ＝ √4"],
["10","y 的標準差","√(y 的變異數) ＝ √100"],
["17","共變異數","離差相乘的和 ÷ 人數 ＝ 85 ÷ 5"],
["0.85","相關係數","共變異數 ÷ (x 的標準差 × y 的標準差) ＝ 17 ÷ (2 × 10) ＝ 17 ÷ 20"]])
+`<p class="cap">第一個 4 是平均，第二個 4 是變異數，兩個剛好相同，意思不一樣。</p>`
+sec("為什麼不看共變異數就好？","把時數從小時改成分鐘，學生沒有變，關係也沒有變。")
+tb(["","σ<sub>x</sub>","σ<sub>y</sub>","共變異數","相關係數"],[["x 用小時",2,10,17,"17 ÷ (2 × 10) ＝ 0.85"],["x 用分鐘","2 × 60 ＝ 120",10,"17 × 60 ＝ 1020","1020 ÷ (120 × 10) ＝ 0.85"]])
+`<div class="pair"><div class="bad"><span class="i">✕</span>共變異數越大，相關越強</div><div class="good"><span class="i">✓</span>共變異數只看正負，強弱要看 r</div></div>`
+sec("和學測考卷附的公式是同一個")
+`<div class="card"><p class="ask">考卷後面附的 r 公式沒有寫共變異數，直接用離差的總和來算。</p>${eq("r","＝",fr("離差相乘的和","√(x 離差平方和) × √(y 離差平方和)").replace('"fr"','"fr long"'),"＝",fr("85","√20 × √500"),"＝",fr("85","100"),"＝",ans("0.85"))}<p>共變異數和兩個標準差裡都有「除以 n」，上下剛好約掉，所以結果一樣。</p></div>
<div class="tip">高中課綱的條目沒有列共變異數，考試用上面的公式就夠了。知道它，會比較容易懂 r 為什麼這樣算。</div>`;
/* 迴歸直線：沿用同一組數據，y ＝ 4.25x ＋ 53 */
const figReg=(()=>{const X=x=>50+x*54,Y=y=>300-(y-50)*6.6,f=x=>4.25*x+53;
 return `<svg class="plot" viewBox="0 0 500 345" style="max-width:520px" role="img" aria-label="五個點、迴歸直線，以及每個點到直線的鉛直誤差"><path class="ax" d="M50 20V300H480"/>${FX.map((x,i)=>`<path d="M${X(x)} ${Y(FY[i])}V${Y(f(x))}" style="stroke:var(--red);stroke-width:3"/>`).join("")}<path class="main" d="M${X(.3)} ${Y(f(.3))}L${X(7.7)} ${Y(f(7.7))}"/>${FX.map((x,i)=>`<circle class="dot" cx="${X(x)}" cy="${Y(FY[i])}" r="7"/>`).join("")}<circle class="dot2" cx="${X(4)}" cy="${Y(70)}" r="7"/><path class="gold" stroke-dasharray="4 4" d="M${X(4)} ${Y(70)-56}V${Y(70)-10}"/><text class="goldt" x="${X(4)}" y="${Y(70)-62}" text-anchor="middle">平均點 (4, 70)</text>
 ${FX.map(x=>`<text class="mut" x="${X(x)}" y="320" text-anchor="middle">${x}</text>`).join("")}${[55,70,85].map(y=>`<text class="mut" x="42" y="${Y(y)+6}" text-anchor="end">${y}</text>`).join("")}<text class="mut" x="480" y="342" text-anchor="end">讀書時數</text><text class="mut" x="58" y="32">成績</text></svg><p class="cap">紅色線段是誤差：實際成績和直線預測值的差。</p>`;})();
const regHTML=()=>sec("接著求迴歸直線","還是那五位學生。用讀書時數 x 預測成績 y，叫作 y 對 x 的迴歸直線。")
+`<div class="card"><div class="step" style="margin-top:0"><h4><span>1</span>準備前面算好的數字</h4><div>${tb(["","x（時數）","y（成績）"],[["平均",4,70],["標準差",2,10],["相關係數","0.85（兩者共用）",""]])}</div></div>
<div class="step"><h4><span>2</span>求斜率</h4><div>${eq("斜率","＝","r","×",fr("σ<sub>y</sub>","σ<sub>x</sub>"),"＝","0.85","×",fr("10","2"),"＝","0.85 × 5","＝",ans("4.25"))}<p>一共有三種算法，結果相同，看題目給什麼就用哪一種：</p>${tb(["題目給的","算式"],[["相關係數、標準差","0.85 × 10 ÷ 2 ＝ 4.25"],["離差的總和","離差相乘的和 ÷ x 離差平方和 ＝ 85 ÷ 20 ＝ 4.25"],["共變異數、變異數","共變異數 ÷ x 的變異數 ＝ 17 ÷ 4 ＝ 4.25"]])}<p>意思是：讀書時數每多 1 小時，預測成績多 4.25 分。</p></div></div>
<div class="step"><h4><span>3</span>用平均點寫出直線</h4><div><p>迴歸直線一定過平均點 (4, 70)，用點斜式：</p>${eq("y − 70 ＝ 4.25 × (x − 4)")}${eq("y ＝ 4.25x − 4.25 × 4 ＋ 70")}${eq("y ＝ 4.25x − 17 ＋ 70")}${eq("y ＝",ans("4.25x ＋ 53"))}<p>檢查：把 x ＝ 4 代回去，4.25 × 4 ＋ 53 ＝ 17 ＋ 53 ＝ 70，等號成立。</p></div></div>
<div class="step"><h4><span>4</span>用直線預測</h4><div><p>有人每週讀 6 小時，預測成績是：</p>${eq("4.25 × 6 ＋ 53","＝","25.5 ＋ 53","＝",ans("78.5"),"分")}<p>這是預測值，不是保證會考到的分數。時數超出原本的 1～7 小時太多，也不適合這樣推。</p></div></div>
<div class="step"><h4><span>5</span>看看每個人差多少</h4><div>${figReg}<p>誤差 ＝ 實際成績 − 預測值：</p>${tb(["學生","預測值","誤差","誤差平方"],FN.map((n,i)=>{const f=4.25*FX[i]+53,e=FY[i]-f;return [n,`4.25 × ${FX[i]} ＋ 53 ＝ ${nf(f)}`,`${FY[i]} − ${nf(f)} ＝ ${nf(e)}`,`${pn(e)}<sup>2</sup> ＝ ${nf(e*e,4)}`];}).concat([["合計","","−2.25 ＋ 9.25 − 5 − 4.25 ＋ 2.25 ＝ <b>0</b>","<b>138.75</b>"]]))}<p>誤差加起來是 0。迴歸直線是讓「誤差平方和」最小的那一條，換成別的直線，合計都會比 138.75 大。</p></div></div></div>`
+sec("彙整：迴歸直線的每個數字")
+tb(["數字","是什麼","算式"],[
["4.25","斜率","相關係數 × y 的標準差 ÷ x 的標準差 ＝ 0.85 × 10 ÷ 2"],
["53","常數項","y 的平均 − 斜率 × x 的平均 ＝ 70 − 4.25 × 4 ＝ 70 − 17"],
["78.5","x ＝ 6 的預測值","4.25 × 6 ＋ 53 ＝ 25.5 ＋ 53"],
["138.75","誤差平方和","5.0625 ＋ 85.5625 ＋ 25 ＋ 18.0625 ＋ 5.0625"]])
+`<div class="pair"><div class="bad"><span class="i">✕</span><span>斜率 ＝ r × σ<sub>x</sub> ÷ σ<sub>y</sub></span></div><div class="good"><span class="i">✓</span><span>用 x 預測 y，斜率 ＝ r × σ<sub>y</sub> ÷ σ<sub>x</sub>，要預測的放分子</span></div></div>`;
const renderRelate=()=>hero("型五、型六","兩組數據，一起變動嗎？","相關係數 r 說明點有多接近一條直線、往哪邊斜。迴歸直線則是最貼近這些點的那一條。",["看散布圖","→","算 r","→","畫迴歸直線"])
+sec("動手試：拖動這些點","以平均點為中心分成四區。點多落在綠區是正相關，多落在紅區是負相關。")
+`<div class="lab"><div class="seg" id="scPick">${Object.entries(SETS).map(([k,s])=>`<button data-v="${k}">${s.t}</button>`).join("")}</div>
 <svg class="plot" id="scSvg" viewBox="0 0 500 380" role="img" aria-label="可拖動的散布圖"></svg><div id="scOut" aria-live="polite"></div></div>`
+`<div class="tip">「彎的關係」r 接近 0，但兩者明明有關。r 只看<b>直線</b>關係。有相關也不代表有因果。</div>`
+fourHTML()
+regHTML()
+sec("換你算一次")
+card("練習","五筆數據 (1, 2)、(2, 5)、(3, 4)、(4, 7)、(5, 7)，求相關係數與 y 對 x 的迴歸直線。",
 think("算完再打開",`<p>x 的平均：(1 ＋ 2 ＋ 3 ＋ 4 ＋ 5) ÷ 5 ＝ 15 ÷ 5 ＝ 3。y 的平均：(2 ＋ 5 ＋ 4 ＋ 7 ＋ 7) ÷ 5 ＝ 25 ÷ 5 ＝ 5。平均點是 (3, 5)。</p><div class="scroll"><table class="table"><tr><th>x 離差</th><td>−2</td><td>−1</td><td>0</td><td>1</td><td>2</td><td></td></tr><tr><th>y 離差</th><td>−3</td><td>0</td><td>−1</td><td>2</td><td>2</td><td></td></tr><tr><th>相乘</th><td>6</td><td>0</td><td>0</td><td>2</td><td>4</td><td>和 12</td></tr><tr><th>x 離差平方</th><td>4</td><td>1</td><td>0</td><td>1</td><td>4</td><td>和 10</td></tr><tr><th>y 離差平方</th><td>9</td><td>0</td><td>1</td><td>4</td><td>4</td><td>和 18</td></tr></table></div>`
 +eq("r","＝",fr("12","√10 × √18"),"＝",fr("12","√180"),"≈",fr("12","13.42"),"≈",ans("0.89"))+eq("斜率","＝",fr("離差相乘的和","x 離差平方和"),"＝",fr("12","10"),"＝",ans("1.2"))+eq("y − 5 ＝ 1.2 × (x − 3)")+eq("y ＝ 1.2x − 3.6 ＋ 5 ＝",ans("1.2x ＋ 1.4"))
 +`<p>把平均點代回去：1.2 × 3 ＋ 1.4 ＝ 5，等號成立。</p>`))
+sec("迴歸直線的三件事")
+`<div class="grid">
<div class="card"><h3><span class="num">1</span>一定過平均點</h3><p>給了平均和斜率，用點斜式就能寫出直線。算完也用它檢查。</p></div>
<div class="card"><h3><span class="num">2</span>斜率不是 r</h3><p>斜率 ＝ r × ${fr("σ<sub>y</sub>","σ<sub>x</sub>")}。兩者正負相同，r ≠ 0 時，只有兩個標準差相等才會一樣。</p></div>
<div class="card"><h3><span class="num">3</span>標準化後斜率就是 r</h3><p>兩邊都標準化，標準差都是 1，平均點在原點，直線變成 y ＝ rx。</p></div></div>`
+sec("延伸：把點投影到一條直線","111 學年度單選 3 考這個。選一條直線，看投影後的點擠在一起還是散開。圖中數據是自編的。")
+`<div class="lab"><div class="seg" id="pjPick">${LINES.map((l,i)=>`<button data-v="${i}">${l[0]}</button>`).join("")}</div>
 <svg class="plot" id="pjSvg" viewBox="-220 -190 440 380" style="max-width:520px" role="img" aria-label="投影示意圖"></svg><div id="pjOut" aria-live="polite"></div></div>`;
function initRelate(){
  let pts,cur="up",drag=-1;const X=v=>30+v*37.5,Y=v=>350-v*36,svg=$("#scSvg");
  const draw=()=>{
    const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),mx=mean(x),my=mean(y),r=corr(x,y),sx=sd(x),sy=sd(y),m=sx<1e-9?NaN:sum(x.map((v,i)=>(v-mx)*(y[i]-my)))/sum(x.map(v=>(v-mx)**2));
    const L=X(0),R=X(12),T=Y(9),B=Y(0),cx=X(mx),cy=Y(my);
    svg.innerHTML=`<clipPath id="scClip"><rect x="${L}" y="${T}" width="${R-L}" height="${B-T}"/></clipPath><rect class="pos" x="${cx}" y="${T}" width="${R-cx}" height="${cy-T}"/><rect class="pos" x="${L}" y="${cy}" width="${cx-L}" height="${B-cy}"/><rect class="neg" x="${L}" y="${T}" width="${cx-L}" height="${cy-T}"/><rect class="neg" x="${cx}" y="${cy}" width="${R-cx}" height="${B-cy}"/>
     <path class="ax" d="M${L} ${T}V${B}H${R}"/><path class="gold" stroke-dasharray="5 5" d="M${cx} ${T}V${B}M${L} ${cy}H${R}"/>${isNaN(m)?"":`<line clip-path="url(#scClip)" class="main" x1="${L}" y1="${Y(my-m*mx)}" x2="${R}" y2="${Y(my+m*(12-mx))}"/>`}
     ${pts.map((p,i)=>`<circle class="dot drag" data-i="${i}" cx="${X(p[0])}" cy="${Y(p[1])}" r="11"/>`).join("")}<text class="goldt" x="${Math.min(cx+8,R-60)}" y="${T+16}">平均點</text>`;
    $("#scOut").innerHTML=stats([["r",isNaN(r)?"無法計算":nf(r)],["斜率",isNaN(m)?"無":nf(m)],["σx",nf(sx)],["σy",nf(sy)]])+(isNaN(r)?"":`<p>斜率 ＝ r × σy ÷ σx ≈ ${nf(r)} × ${nf(sy)} ÷ ${nf(sx)} ≈ ${nf(m)}</p>`)
     +(cur==="out"?`<p>左下那一團本來看不出關係，一個離群點就把 r 拉高。試著把它拖回來。</p>`:"");
  };
  const load=k=>{cur=k;press("#scPick",k);pts=SETS[k].p.map(p=>[...p]);draw();};
  svg.addEventListener("pointerdown",e=>{const i=e.target.dataset?.i;if(i===undefined)return;drag=+i;svg.setPointerCapture(e.pointerId);e.preventDefault();});
  svg.addEventListener("pointermove",e=>{if(drag<0)return;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());pts[drag]=[Math.min(12,Math.max(0,(q.x-30)/37.5)),Math.min(9,Math.max(0,(350-q.y)/36))];draw();});
  ["pointerup","pointercancel"].forEach(t=>svg.addEventListener(t,()=>drag=-1));
  $("#scPick").onclick=e=>{const b=e.target.closest("button");if(b)load(b.dataset.v);};load("up");
  const v=l=>{const n=Math.hypot(l[1],l[2]),t=PROJ.map(p=>(p[0]*l[1]+p[1]*l[2])/n);return {t,n,v:sd(t)**2};};
  const pj=i=>{
    press("#pjPick",String(i));const l=LINES[i],{t,n,v:va}=v(l),u=[l[1]/n,l[2]/n],S=26;
    $("#pjSvg").innerHTML=`<path class="ax" d="M-210 0H210M0 -185V185"/><line class="main" x1="${-200*u[0]}" y1="${200*u[1]}" x2="${200*u[0]}" y2="${-200*u[1]}"/>`
     +PROJ.map((p,k)=>`<line class="pj" x1="${p[0]*S}" y1="${-p[1]*S}" x2="${t[k]*u[0]*S}" y2="${-t[k]*u[1]*S}"/><circle class="dot2" cx="${p[0]*S}" cy="${-p[1]*S}" r="6"/>`).join("")+t.map(k=>`<circle class="dot" cx="${k*u[0]*S}" cy="${-k*u[1]*S}" r="6"/>`).join("");
    const all=LINES.map(x=>v(x).v),lo=Math.min(...all),hi=Math.max(...all);
    $("#pjOut").innerHTML=stats([["投影後的變異數",nf(va)]])+`<p>${va===lo?"五條裡最小。這條和數據的走向垂直，投影點全擠在一起。":va===hi?"五條裡最大。這條順著數據的走向，投影點最分散。":"不是最大也不是最小，換一條比比看。"}</p>`;
  };
  $("#pjPick").onclick=e=>{const b=e.target.closest("button");if(b)pj(+b.dataset.v);};pj(0);
}

/* ===== 5 遇上排列組合 ===== */
const renderCount=()=>hero("兩個單元的交會","給了統計量，數有幾組數據","中位數、最大值、全距都由「排第幾」決定。位置一固定，剩下的就是從兩邊各挑幾個，用 C 來數。",["統計量定出位置","→","左右各挑幾個","→","相乘"])
+sec("固定中位數")
+card("例題","從 1～9 取 5 個不同的數，中位數是 6，有幾種取法？",
 `<p>中位數是第 3 個，所以 6 一定要取，而且比它小的取 2 個、比它大的取 2 個。</p>
 <div class="pool">${[1,2,3,4,5].map(x=>`<span class="lo">${x}</span>`).join("")}<span class="mid">6</span>${[7,8,9].map(x=>`<span class="hi">${x}</span>`).join("")}</div>`
 +eq(C(5,2),"×",C(3,2),"＝","10 × 3","＝",ans("30"))
 +`<p>取出的數不必排順序，因為數據本來就會由小排到大。大小順序固定，用 C 就好。</p>`)
+sec("動手試：換中位數，看有幾組","點長條換中位數。全部加起來，正好是隨便取的總數。")
+`<div class="lab"><div class="ctl"><label>從 1 到 <input type="range" id="mdN" min="7" max="13" value="9"><output id="mdNo"></output></label><div class="seg" id="mdK"><button data-v="3">取 3 個</button><button data-v="5">取 5 個</button><button data-v="7">取 7 個</button></div></div>
 <div id="mdOut" aria-live="polite"></div></div>`
+sec("固定最大值、固定全距")
+`<div class="grid two">
${card("例題","從 1～10 取 4 個不同的數，最大的是 8，有幾種取法？",`<p>8 一定要取，其他 3 個都從 1～7 挑。</p>`+eq(C(7,3),"＝",ans("35"))+think("如果寫成「最大不超過 8」呢？",`<p>那 8 可取可不取，是從 1～8 取 4 個：${C(8,4)} ＝ 70。差一個字，答案就不同。</p>`))}
${card("例題","從 1～10 取 4 個不同的數，全距是 6，有幾種取法？",`<p>先定最小和最大：(1, 7)、(2, 8)、(3, 9)、(4, 10)，有 4 種。再從中間 5 個數挑 2 個。</p>`+eq("4","×",C(5,2),"＝",ans("40")))}
</div>`
+sec("固定平均數：換成總和來數","這題有三種算法，答案都一樣。數字小就窮舉，最快。")
+card("例題","從 1～9 取 3 個不同的數，平均是 5，有幾種取法？",
 `<p>平均看的是總和，不是位置，所以不能用 C 一步挑完。平均是 5，總和就是 5 × 3 ＝ 15。</p><p><b>方法一：分類窮舉。</b>從最小的數開始列，才不會漏掉或重複：</p>`
 +list(["最小是 1：1 5 9、1 6 8","最小是 2：2 4 9、2 5 8、2 6 7","最小是 3：3 4 8、3 5 7","最小是 4：4 5 6","最小是 5 以上：總和至少 5 ＋ 6 ＋ 7 ＝ 18，沒有"])+eq("2 ＋ 3 ＋ 2 ＋ 1 ＝",ans("8"),"種")
 +think("方法二：離差配對，平均在正中間時最好用",`<p>平均是 5，所以三個離差加起來是 0。把 1～9 都減 5，題目變成：從 −4～4 取 3 個不同的數，總和是 0。</p>
 ${tb(["情況","離差","原本的數","種數"],[
 ["有取 0","0 配一正一負：(−1, 1)、(−2, 2)、(−3, 3)、(−4, 4)","4 5 6、3 5 7、2 5 8、1 5 9",4],
 ["兩正一負","1 ＋ 2 ＝ 3，配 −3；1 ＋ 3 ＝ 4，配 −4","2 6 7、1 6 8",2],
 ["兩負一正","和上一列左右對稱","3 4 8、2 4 9",2]])}${eq("4 ＋ 2 ＋ 2 ＝",ans("8"),"種")}<p>兩正一負只要列出來，兩負一正就不用再算，這是對稱的好處。</p>`)
 +think("方法三：用 C 算，再扣掉不合的",`<p>先當成有順序，數 a ＋ b ＋ c ＝ 15 有幾組，最後再除以排列數。</p>
 ${tb(["步驟","算式","剩下"],[
 ["每個數至少是 1：15 個 1 排一列，14 個間隔選 2 個切開",`${C(14,2)} ＝ 91`,"91"],
 ["扣掉有數字超過 9：那個數先減 9，總和剩 6，5 個間隔選 2 個。是哪一個數超過，有 3 種",`3 × ${C(5,2)} ＝ 30`,"91 − 30 ＝ 61"],
 ["扣掉恰有兩個相同：3 3 9、4 4 7、6 6 3、7 7 1，各有 3 種順序","4 × 3 ＝ 12","61 − 12 ＝ 49"],
 ["扣掉三個都相同：5 5 5","1","49 − 1 ＝ 48"],
 ["取數字不看順序，每組重複算了 3! 次","48 ÷ 6","<b>8</b>"]])}<p>不會有兩個數同時超過 9，因為那樣總和至少 21，所以第二步不必再補回來。</p>`)
 +`<p><b>怎麼選？</b>數字小就窮舉。平均剛好在正中間，用離差配對。數字範圍大到列不完，才用 C 再扣除。</p>`)
+sec("數據可以重複時，先分類再排")
+card("例題","擲一顆骰子 3 次，三個點數的中位數是 4，有幾種情形？",
 `<p>擲骰子有先後順序，點數也能重複。依「出現幾個 4」分類：</p>
 <div class="scroll"><table class="table"><tr><th>4 的個數</th><th>另外的點數</th><th>排法</th><th>小計</th></tr>
 <tr><td>1 個</td><td>小的 3 種、大的 2 種</td><td>3! ＝ 6</td><td>3 × 2 × 6 ＝ 36</td></tr>
 <tr><td>2 個</td><td>任意非 4 的點數，5 種</td><td>3! ÷ 2! ＝ 3</td><td>5 × 3 ＝ 15</td></tr>
 <tr><td>3 個</td><td>沒有</td><td>1</td><td>1</td></tr></table></div>`
 +eq("36 ＋ 15 ＋ 1","＝",ans("52"))+`<p>機率就是 52 ÷ 216。算這個要用到加法原理和有相同物的排列。</p>`)
+`<div class="tip">先問「<b>這個統計量看排序，還是看總和</b>」。看排序就定位置、用 C；看總和就先分類窮舉，太多列不完再想別的算法。</div>`
+sec("學測真的這樣考")
+card("113 學年度 單選 5","1～50 平分成兩組，甲組中位數比乙組小 1。",`<p>這題就是「固定中位數」的兩組版本。到 ${go("exam","歷屆真題")} 做做看。</p>`);
function initCount(){
  let n=9,k=5,m=6;
  const draw=()=>{
    const h=(k-1)/2,lo=h+1,hi=n-h;m=Math.min(hi,Math.max(lo,m));$("#mdN").value=n;$("#mdNo").value=n;press("#mdK",String(k));
    const f=x=>comb(x-1,h)*comb(n-x,h),vals=Array.from({length:hi-lo+1},(_,i)=>lo+i),mx=Math.max(...vals.map(f));
    $("#mdOut").innerHTML=`<div class="bars" role="group" aria-label="選擇中位數">${vals.map(x=>`<button data-m="${x}" aria-pressed="${x===m}" aria-label="中位數 ${x}，${f(x)} 種">${f(x)}<i style="height:${Math.round(f(x)/mx*95)}px"></i>${x}</button>`).join("")}</div><p class="cap">長條上方是取法數，下方是中位數。</p>
     <div class="pool">${Array.from({length:n},(_,i)=>i+1).map(x=>`<span class="${x<m?"lo":x>m?"hi":"mid"}">${x}</span>`).join("")}</div>
     <p>${m} 一定要取，左邊 ${m-1} 個挑 ${h} 個，右邊 ${n-m} 個挑 ${h} 個。</p>${eq(C(m-1,h),"×",C(n-m,h),"＝",ans(f(m)))}
     <p>驗算：${vals.map(f).join(" ＋ ")} ＝ ${sum(vals.map(f))}，就是 ${C(n,k)}。</p>`;
  };
  $("#mdN").oninput=e=>{n=+e.target.value;draw();};
  $("#mdK").onclick=e=>{const b=e.target.closest("button");if(b){k=+b.dataset.v;draw();}};
  $("#mdOut").onclick=e=>{const b=e.target.closest("[data-m]");if(b){m=+b.dataset.m;draw();$(`#mdOut [data-m="${m}"]`).focus();}};
  draw();
}

/* ===== 題目元件：a 是數字＝單選，a 是陣列＝多選（ex 為逐選項說明） ===== */
const tabName={center:"中心與位置",spread:"標準差",shift:"平移伸縮",relate:"相關與迴歸",count:"遇上排列組合",cases:"近三年範例"};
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

/* ===== 7 真題自測（題意改寫，圖為重繪示意） ===== */
const fig111=`<svg class="plot" viewBox="-130 -125 260 250" style="max-width:300px" role="img" aria-label="數據大致沿著斜率 2 的直線分布"><path class="ax" d="M-125 0H125M0 -120V120"/>${PROJ.map(p=>`<circle class="dot" cx="${p[0]*17}" cy="${-p[1]*17}" r="5"/>`).join("")}<text class="mut" x="112" y="18">x</text><text class="mut" x="8" y="-106">y</text></svg><p class="cap">示意圖，非原題圖。數據大致沿 y ＝ 2x 分布。</p>`;
const fig112=`<svg class="plot" viewBox="0 0 400 230" style="max-width:420px" role="img" aria-label="點大致落在過原點與 (2,1) 的直線附近"><path class="ax" d="M40 10V190H390"/>${[1,2,3,4].map(t=>`<text class="mut" x="${40+t*80}" y="212" text-anchor="middle">${t}</text><line class="grid-l" x1="${40+t*80}" y1="10" x2="${40+t*80}" y2="190"/>`).join("")}${[1,2].map(t=>`<text class="mut" x="28" y="${196-t*80}" text-anchor="end">${t}</text><line class="grid-l" x1="40" y1="${190-t*80}" x2="390" y2="${190-t*80}"/>`).join("")}${Array.from({length:15},(_,i)=>{const s=.25+i*.26,e=[.05,-.04,.03,-.05,.04,.02,-.05,.05,-.03,.04,-.04,.02,.05,-.05,.01][i];return `<circle class="dot" cx="${40+s*80}" cy="${190-(s/2+e)*80}" r="5"/>`;}).join("")}<text x="376" y="182">s</text><text x="46" y="24">log t</text></svg><p class="cap">示意圖，非原題圖。</p>`;
const exams=[
{tag:"數A　111 學年度 單選 3",q:"把二維數據垂直投影到一條直線，會得到一組一維數據。下圖的數據投影到哪一條直線，變異數最小？",fig:fig111,o:["y ＝ 2x","y ＝ −2x","y ＝ −x","y ＝ x/2","y ＝ −x/2"],a:4,back:"relate",
 hint:"變異數小，就是投影點擠在一起。想像光線順著數據的走向照過去。",trap:{0:"這條順著數據的走向，投影點最分散，變異數最大。",1:"它看起來方向相反，但沒有和數據走向垂直。斜率 2 的垂直方向是 −1/2。",3:"斜率要變倒數，還要變號。"},
 why:"數據沿 y ＝ 2x 分布，投影到和它垂直的直線最集中，斜率是 −1/2。御藍教育整理的答對率只有 12%，難在沒看過「投影」這個說法。"},
{tag:"數A　112 學年度 單選 3",q:"某生有 15 筆 (s, t) 數據，把 t 取對數後標出 (s, log t)，點大致落在過原點和 (2, 1) 的直線附近。s、t 的關係最可能是哪一個？",fig:fig112,o:["s ＝ 2t","s ＝ 3t","t ＝ 10<sup>s</sup>","t<sup>2</sup> ＝ 10<sup>s</sup>","t<sup>3</sup> ＝ 10<sup>s</sup>"],a:3,back:"relate",
 hint:"縱軸不是 t，是 log t。先寫出直線方程式，再把 log 拆掉。",trap:{0:"把縱軸當成 t 了，它其實是 log t。",2:"這樣 log t ＝ s，斜率會是 1，但圖上的斜率是 1/2。",4:"這樣 log t ＝ s/3，斜率會是 1/3。"},
 why:"直線斜率是 1/2，所以 log t ＝ s/2，即 2 log t ＝ s，log t<sup>2</sup> ＝ s，得 t<sup>2</sup> ＝ 10<sup>s</sup>。"},
{tag:"數A　113 學年度 單選 5（和排列組合的交會）",q:"把 1～50 平分成甲、乙兩組，各 25 個數，甲組的中位數比乙組的中位數小 1，有幾種分法？",o:[C(50,25),C(48,24),C(24,12),`(${C(24,12)})<sup>2</sup>`,`${C(48,24)} × ${C(24,12)}`],a:3,back:"count",
 hint:"各組的中位數都是第 13 個。比兩個中位數小的數，總共有幾個？",trap:{1:"從其餘 48 個隨便挑 24 個，不保證左右各 12 個，中位數會跑掉。",2:"較大的 24 個數也要分給兩組。"},
 why:`兩組各有 12 個數比中位數小，合計 24 個，所以中位數是 25 和 26。1～24 挑 12 個給甲，27～50 也挑 12 個給甲，共 (${C(24,12)})<sup>2</sup> 種。`},
{tag:"數A　113 學年度 多選 9",q:"A、B 兩物種的身長 x（公分）平均是 5.2、6，標準差是 0.3、0.1。體重 y（公克）對身長的迴歸直線，A 是 y ＝ 2x − 0.6，B 是 y ＝ 1.5x ＋ 0.4；相關係數分別是 0.6、0.3。某個體 P 身長 5.6、體重 8.6。哪些正確？",
 o:["A 的平均體重小於 B 的平均體重","A 的體重標準差小於 B 的體重標準差","就 A 來看，P 的體重與平均體重相差超過一個標準差","點 P 到 A 的迴歸直線，比到 B 的迴歸直線近","點 P 到 A 的平均點，比到 B 的平均點近"],a:[2],back:"relate",
 hint:"直線過平均點，可以求平均體重。斜率 ＝ r × σy ÷ σx，可以倒推體重的標準差。",
 ex:["平均點代入直線：A 是 2 × 5.2 − 0.6 ＝ 9.8，B 是 1.5 × 6 ＋ 0.4 ＝ 9.4，A 比較大。","A：2 ＝ 0.6 × σ ÷ 0.3，σ ＝ 1。B：1.5 ＝ 0.3 × σ ÷ 0.1，σ ＝ 0.5。A 比較大。","|8.6 − 9.8| ＝ 1.2，超過 1。","到 A 直線的距離是 2/√5 ≈ 0.89，到 B 直線是 0.2/√3.25 ≈ 0.11，離 B 比較近。","距離平方：到 A 是 0.16 ＋ 1.44 ＝ 1.6，到 B 是 0.16 ＋ 0.64 ＝ 0.8，離 B 比較近。"]},
{tag:"數A　114 學年度 多選 12",q:"合金由甲、乙兩種金屬組成。測得甲占 x%、波長 y 奈米的 20 筆數據，迴歸直線是 y ＝ 21.3x − 40。改成乙占 u%、波長 v 微米後，迴歸直線是 v ＝ au ＋ b。（1 奈米 ＝ 10<sup>−9</sup> 公尺，1 微米 ＝ 10<sup>−6</sup> 公尺）哪些正確？",
 o:["每筆 u ＝ 100 − x","每筆 v ＝ 1000y","u 的標準差等於 x 的標準差","b ＝ 2.09","加入一筆恰好滿足 v ＝ au ＋ b 的新數據，迴歸直線不變"],a:[0,2,3,4],back:"shift",
 hint:"先把 u、v 都寫成 x、y 的一次式，再代回原本的直線。",
 ex:["只有兩種金屬，占比相加是 100%。","1 奈米是 0.001 微米，所以 v ＝ y ÷ 1000。","x 乘 −1 再加 100，標準差乘 |−1|，不變。","v ＝ [21.3(100 − u) − 40] ÷ 1000 ＝ 2.09 − 0.0213u。","新的點就在線上，不增加任何誤差，原本最貼近的直線仍然最貼近。"]},
{tag:"數A　115 學年度 多選 9",q:"T 分數的算法是 T ＝ 50 ＋ 10 × (S − μ) ÷ σ，S 是原始成績。某班數學、英文平均都是 60，標準差分別是 12、8。哪些正確？",
 o:["英文原始成績 52，T 分數是 40","每個人數學的 T 分數都不超過原始成績","兩科原始成績的平均較高的人，兩科 T 分數的平均也較高","兩科都以 T ≥ 40 為及格，數學及格的原始成績比英文低","數學對英文的迴歸直線，用原始成績和用 T 分數算，斜率相同"],a:[0,1,3],back:"shift",
 hint:"先把兩科的 T 都化簡成 S 的一次式。第 5 個選項用斜率 ＝ r × σy ÷ σx。",
 ex:["50 ＋ 10 × (52 − 60) ÷ 8 ＝ 40。","數學的 T ＝ 50 ＋ 10(S − 60)/12 ＝ 5S/6，S ≥ 0 時不會超過 S。","反例：數學 84、英文 60，原始平均 72，T 平均 (70 ＋ 50)/2 ＝ 60；數學 60、英文 80，原始平均 70，T 平均 (50 ＋ 75)/2 ＝ 62.5。","T ＝ 40 就是低於平均一個標準差：數學 48，英文 52。","原始成績的斜率是 r × 12/8 ＝ 1.5r，T 分數的標準差都是 10，斜率是 r。只有 r ＝ 0 才相同。"]}
];
/* ===== 數B 題目（113～115，題意改寫） ===== */
const examsB=[
{tag:"數B　113 學年度 單選 1",q:"210 位玩家都有寶石：持有 1 顆的有 1 人，持有 2 顆的有 2 人，依此類推，持有 20 顆的有 20 人。每人持有顆數的第 90 百分位數是多少？",o:["16","17","18","19","20"],a:3,back:"center",
 hint:"先算 210 × 90 ÷ 100，再從人數累計找那一筆。",trap:{0:"第 90 百分位數是由小排到大的第 189、190 筆，16 顆只排到第 136 筆。",1:"17 顆只排到第 153 筆。",2:"18 顆只排到第 171 筆，還差一點。",4:"20 顆從第 191 筆才開始。"},
 why:"210 × 0.9 ＝ 189，取第 189、190 筆的平均。19 顆的人排在第 172～190 筆，所以兩筆都是 19。"},
{tag:"數B　113 學年度 單選 7",q:"某城市分東、西兩區，當天的城市最高溫，取兩區當天最高溫中較大的那個。某月 30 天，兩區的天數分布如下（每段含下限、不含上限）。城市最高溫在這四段的天數 (A, B, C, D)，哪一組有可能？",
 fig:tb(["最高溫","18～24","24～30","30～36","36 以上"],[["東區",0,11,14,5],["西區",3,12,15,0],["城市","A","B","C","D"]]),
 o:["(0, 15, 15, 0)","(3, 12, 15, 5)","(0, 9, 16, 5)","(3, 7, 15, 5)","(0, 12, 13, 5)"],a:2,back:"cases",
 hint:"城市的溫度不會比東區低。先看最低段和最高段，最後才看中間。",trap:{0:"東區有 5 天達到 36 度，那 5 天城市也一定達到，D 不會是 0。",1:"這是把每一段各取較大的天數，合計 35 天，超過 30 天了。",3:"東區每天都在 24 度以上，城市不會低於 24，A 一定是 0。",4:"東區已有 14 天在 30～36 度，那些天的城市最高溫也在這段，C 至少 14。"},
 why:"A ＝ 0、D ＝ 5、C ≥ 14，合計 30 天。只有 (0, 9, 16, 5) 全部符合。"},
{tag:"數B　113 學年度 多選 11",q:"某國第 1 年碳排放 X，第 2 到 5 年依序是 A、B、C、Y，且 Y ＝ (1 − 0.05)<sup>4</sup>X。各年的成長率，是和前一年相比的變化比率，第 2 到 5 年依序是 −0.07、p、q、r。哪些正確？",
 o:["A ＝ 0.93X","Y ≤ 0.8X",`${fr("−0.07 ＋ p ＋ q ＋ r","4")} ＝ −0.05`,`<sup>4</sup>√(Y/X) − 1 ＝ −0.05`,"0.93(1 ＋ p)(1 ＋ q)(1 ＋ r) ＝ 0.95<sup>4</sup>"],a:[0,3,4],back:"cases",
 hint:"成長率是連乘的關係。把 Y 從 X 開始一年一年乘出來。",
 ex:["第 2 年減 7%，剩下 93%。","0.95<sup>4</sup> ≈ 0.8145，比 0.8 大。","成長率要相乘，不能直接相加平均。四個倍率不全相等，所以平均一定大於 0.95，左式大於 −0.05。","Y/X ＝ 0.95<sup>4</sup>，開四次方是 0.95，減 1 得 −0.05。","左邊是四年倍率連乘，就是 Y/X。"]},
{tag:"數B　114 學年度 多選 10",q:"某羽球選手和甲、乙、丙、丁各比一場，記錄四位對手的殺球情形如下。哪些正確？",
 fig:tb(["對手","殺球次數","每次用時平均（秒）","每次用時標準差（秒）"],[["甲",25,1.2,.5],["乙",14,1.5,.3],["丙",20,1.7,.2],["丁",30,1.2,.4]]),
 o:["每次殺球用時的平均，丙最多","殺球的總用時，丁最多","甲每次殺球的用時都和丁相同","甲每次用時的全距，大於丁每次用時的全距","乙各次殺球的用時，不可能都在 1.4 到 1.6 秒之間"],a:[0,1,4],back:"spread",
 hint:"總和 ＝ 平均 × 次數。最後一項，想想每筆離平均最多多遠。",
 ex:["丙 1.7 秒最多。","總用時：甲 30、乙 21、丙 34、丁 36，丁最多。","平均相同，不代表每一筆相同。兩人標準差也不同。","標準差大，全距不一定大，無法判斷。","都在 1.4～1.6 秒的話，每筆離平均最多 0.1，標準差不會超過 0.1，和 0.3 矛盾。"]},
{tag:"數B　115 學年度 多選 10",q:"某種昆蟲的身長平均 65、變異數 100；體內 A 濃度平均 50、變異數 225；兩者的相關係數是 0.75。每隻的 B 濃度都是 A 濃度的 0.5 倍。哪些正確？",
 o:["B 濃度的標準差是 15/2","若身長的中位數是 65，則 B 濃度的中位數是 25","B 濃度與 A 濃度的相關係數是 0.5","用 A 濃度對身長的迴歸直線預測，身長 65 的昆蟲 A 濃度是 50","B 濃度對身長的迴歸直線，斜率是 1/2"],a:[0,3],back:"relate",
 hint:"題目給的是變異數，先開根號。再把 B 看成 0.5A ＋ 0。",
 ex:["A 的標準差是 √225 ＝ 15，乘 0.5 得 15/2。","身長的中位數，推不出 A 或 B 濃度的中位數。","B 是 A 的正倍數，所有點都在一條上升的直線上，相關係數是 1。","迴歸直線一定過平均點 (65, 50)。","斜率 ＝ 0.75 × 7.5 ÷ 10 ＝ 0.5625。"]}
];
const allExams=[...exams,...examsB];

/* ===== 6 近三年範例：逐步講解 ===== */
const figStair=`<svg class="plot" viewBox="0 0 560 235" role="img" aria-label="持有 1 到 20 顆的人數長條圖，第 189、190 筆落在 19 顆"><path class="ax" d="M10 190H550"/>${Array.from({length:20},(_,i)=>{const n=i+1,x=14+i*26.6;return `<rect x="${x}" y="${190-n*7}" width="22" height="${n*7}" class="${n===19?"lv2":"soft"}"/>${n%2||n===20?`<text class="mut" x="${x+11}" y="210" text-anchor="middle" style="font-size:14px">${n}</text>`:""}`;}).join("")}<text class="ct" x="484" y="36" text-anchor="end">第 172～190 筆</text><text class="mut" x="280" y="230" text-anchor="middle" style="font-size:14px">持有顆數（長條高度是人數）</text></svg>`;
const strip50=`<div class="strip"><span class="lo" style="flex:24"><b>1～24</b>甲、乙各分 12 個</span><span class="mid" style="flex:5"><b>25</b>甲</span><span class="mid" style="flex:5"><b>26</b>乙</span><span class="hi" style="flex:24"><b>27～50</b>甲、乙各分 12 個</span></div>`;
const fig9=(()=>{const X=x=>30+(x-4.35)*100,Y=y=>20+(11.6-y)*100*.8,sx=(x,y)=>`${X(x)} ${Y(y)}`;
 return `<svg class="plot" viewBox="0 0 350 370" style="max-width:350px" role="img" aria-label="兩條迴歸直線、兩個平均點與點 P"><path class="ax" d="M30 20V350H330"/>${[5,5.5,6,6.5].map(x=>`<text class="mut" style="font-size:13px" x="${X(x)}" y="367" text-anchor="middle">${x}</text>`).join("")}${[8,9,10,11].map(y=>`<text class="mut" style="font-size:13px" x="24" y="${Y(y)+5}" text-anchor="end">${y}</text>`).join("")}
 <path class="main" d="M${sx(4.7,8.8)}L${sx(6,11.4)}"/><path class="gold" d="M${sx(4.9,7.75)}L${sx(6.6,10.3)}"/><circle class="dot" cx="${X(5.2)}" cy="${Y(9.8)}" r="7"/><circle class="dot2" cx="${X(6)}" cy="${Y(9.4)}" r="7"/><circle cx="${X(5.6)}" cy="${Y(8.6)}" r="7" style="fill:var(--red)"/>
 <text class="ct" x="${X(5.2)-12}" y="${Y(9.8)-8}" text-anchor="end">A 平均</text><text class="goldt" x="${X(6)+12}" y="${Y(9.4)+16}">B 平均</text><text x="${X(5.6)+12}" y="${Y(8.6)+14}" style="fill:var(--red);font-weight:700">P</text></svg><p class="cap">橫軸身長、縱軸體重。圖的兩軸比例不同，距離要用公式算，不能直接量圖。</p>`;})();
const opt=(n,ok,t)=>`<p class="op ${ok?"y":"x"}"><strong>(${n}) ${ok?"✓":"✕"}</strong><span>${t}</span></p>`;
const cases=[
{g:"A",s:"113 單選 5",r:35,t:"中位數＋組合",e:allExams[2],st:[
 ["看懂中位數在哪","<p>每組 25 個數，由小排到大，中位數是第 13 個。所以每組都有 12 個比它小、12 個比它大。</p>"],
 ["合起來看，鎖定兩個中位數",`<p>兩個中位數只差 1，中間沒有別的數。比它們小的，兩組合計 12 ＋ 12 ＝ 24 個，正好是 1～24。所以甲的中位數是 25，乙的是 26。</p>${strip50}`],
 ["左右各自分配",`<p>1～24 挑 12 個給甲，剩下的給乙。27～50 也一樣。兩步都要做，所以相乘。</p>${eq(C(24,12),"×",C(24,12),"＝",ans(`(${C(24,12)})<sup>2</sup>`))}<p>答案是 (4)。</p>`]],
 take:"中位數一定，左右個數就跟著定。先排位置，再用 C 挑。",v:["改成 1～30 平分成兩組，各 15 個，其他條件相同，有幾種？",`各組中位數是第 8 個，左右各 7 個。中位數是 15 和 16，共 (${C(14,7)})<sup>2</sup> 種。`]},
{g:"A",s:"113 多選 9",r:36,t:"迴歸直線倒推",e:allExams[3],st:[
 ["用平均點求平均體重",`<p>迴歸直線一定過平均點，把平均身長代進去就好。</p><p>A：2 × 5.2 − 0.6 ＝ 9.8。B：1.5 × 6 ＋ 0.4 ＝ 9.4。</p>${opt(1,0,"9.8 大於 9.4，A 的平均體重比較大。")}`],
 ["用斜率倒推標準差",`${eq("斜率","＝","r","×",fr("σ<sub>y</sub>","σ<sub>x</sub>"))}<p>A：2 ＝ 0.6 × σ ÷ 0.3，得 σ ＝ 1。B：1.5 ＝ 0.3 × σ ÷ 0.1，得 σ ＝ 0.5。</p>${opt(2,0,"1 大於 0.5，A 的標準差比較大。")}${opt(3,1,"|8.6 − 9.8| ＝ 1.2，超過一個標準差 1。")}`],
 ["比距離",`${fig9}<p>點到直線的距離：到 A 是 2/√5 ≈ 0.89，到 B 是 0.2/√3.25 ≈ 0.11。</p>${opt(4,0,"P 離 B 的直線比較近。")}<p>到平均點的距離平方：到 A 是 0.4<sup>2</sup> ＋ 1.2<sup>2</sup> ＝ 1.6，到 B 是 0.4<sup>2</sup> ＋ 0.8<sup>2</sup> ＝ 0.8。</p>${opt(5,0,"P 離 B 的平均點比較近。")}<p>答案只有 (3)。</p>`]],
 take:"看到迴歸直線，先寫兩件事：過平均點、斜率是 r × σy ÷ σx。",v:["如果 B 的相關係數改成 0.6，B 的體重標準差是多少？","1.5 ＝ 0.6 × σ ÷ 0.1，σ ＝ 0.25。"]},
{g:"A",s:"114 多選 12",r:22,t:"換單位",e:allExams[4],st:[
 ["把新變數寫成舊變數",`${tb(["新變數","關係","理由"],[["u（乙的占比）","u ＝ 100 − x","兩種金屬合計 100%"],["v（微米）","v ＝ y ÷ 1000","1 微米是 1000 奈米"]])}${opt(1,1,"u ＝ 100 − x。")}${opt(2,0,"要除以 1000，不是乘。單位變大，數字會變小。")}`],
 ["看標準差",`<p>u ＝ −1 × x ＋ 100。加 100 不影響標準差，乘 −1 要取絕對值，還是 1 倍。</p>${opt(3,1,"兩個標準差相等。")}`],
 ["代回原本的直線",`<p>把 x ＝ 100 − u 代入，再除以 1000：</p>${eq("v","＝",fr("21.3(100 − u) − 40","1000"),"＝",ans("2.09 − 0.0213u"))}${opt(4,1,"b ＝ 2.09。")}`],
 ["加一個線上的點",`<p>迴歸直線讓各點的鉛直誤差平方和最小。新的點在線上，誤差是 0，總和沒有變大，原本的線仍然最好。</p>${opt(5,1,"迴歸直線不變。")}<p>答案是 (1)(3)(4)(5)。</p>`]],
 take:"換單位的題目，先把新變數寫成 a × 舊 ＋ b，後面只剩代入。",v:["若 y 的標準差是 200 奈米，v 的標準差是多少微米？","200 ÷ 1000 ＝ 0.2 微米。"]},
{g:"A",s:"115 多選 9",r:44,t:"T 分數",e:allExams[5],st:[
 ["看懂 T 分數",`<p>(S − μ) ÷ σ 是「高出平均幾個標準差」。再乘 10 加 50，平均就變成 50，標準差變成 10。</p>${tb(["T 分數","30","40","50","60","70"],[["數學原始",36,48,60,72,84],["英文原始",44,52,60,68,76]])}`],
 ["查表就能判斷的選項",`${opt(1,1,"英文 52 分對到 T ＝ 40。")}${opt(4,1,"T ＝ 40 時，數學是 48 分，英文是 52 分，數學比較低。")}`],
 ["化簡再判斷",`<p>數學的 T ＝ 50 ＋ 10(S − 60) ÷ 12 ＝ 5S/6。</p>${opt(2,1,"S ≥ 0 時，5S/6 不會超過 S。")}`],
 ["找反例",`<p>英文標準差小，同樣多 1 分，T 分數加得比較多。</p>${tb(["學生","數學","英文","原始平均","T 平均"],[["小安",84,60,72,"(70 ＋ 50) ÷ 2 ＝ 60"],["小貝",60,80,70,"(50 ＋ 75) ÷ 2 ＝ 62.5"]])}${opt(3,0,"小安原始平均較高，T 平均卻較低。")}`],
 ["比較斜率",`<p>數學對英文：原始成績的斜率是 r × 12 ÷ 8 ＝ 1.5r。換成 T 分數後，兩科標準差都是 10，斜率是 r。</p>${opt(5,0,"只有 r ＝ 0 才會相同。")}<p>答案是 (1)(2)(4)。</p>`]],
 take:"標準化就是改用「幾個標準差」當單位。標準差都相同時，斜率就是 r。",v:["數學 84 分的 T 分數，相當於英文幾分？","數學 84 高出 2 個標準差。英文是 60 ＋ 2 × 8 ＝ 76 分。"]},
{g:"B",s:"113 單選 1",r:58,t:"百分位數",e:examsB[0],st:[
 ["算位置",`<p>由小排到大，210 × 90 ÷ 100 ＝ 189，是整數，所以取第 189 筆和第 190 筆的平均。</p>`],
 ["累計人數，找第 189 筆",`<p>持有 1～n 顆的人數，累計是 n(n ＋ 1) ÷ 2。</p>${figStair}${tb(["顆數","累計人數","排在第幾筆"],[["18",171,"154～171"],["19",190,"172～190"],["20",210,"191～210"]])}`],
 ["取值",`<p>第 189、190 筆都是 19 顆，平均是 ${ans("19")}。答案是 (4)。</p>`]],
 take:"百分位數問的是第幾筆。先算位置，再對照累計次數。",v:["同一批玩家，中位數是多少？","210 × 0.5 ＝ 105，取第 105、106 筆。14 顆累計剛好 105 人，所以是 14 和 15，平均 14.5。"]},
{g:"B",s:"113 單選 7",r:15,t:"合併分布",e:examsB[1],st:[
 ["先看兩端",`<p>城市的溫度是兩區較高的那個，所以不會低於東區，也不會低於西區。</p><p>東區每天都在 24 度以上，所以 A ＝ 0。36 度以上只有東區的 5 天，所以 D ＝ 5。</p>`],
 ["再看 30～36 度",`<p>東區在這段的 14 天，西區都沒到 36 度，城市溫度仍在這段，所以 C 至少是 14。</p><p>東區在 24～30 度的 11 天，只要西區當天在 30～36 度，城市就會升上來，C 還會增加。</p>`],
 ["動手排排看",`<div class="ctl"><label>西區把城市拉高的天數 <input type="range" class="wide" id="dayK" min="0" max="11" value="2"><output id="dayKo"></output></label></div><svg class="plot" id="daySvg" viewBox="0 0 560 130" role="img" aria-label="30 天的東區、西區與城市溫度分段"></svg><p class="legend"><span><i class="lv0"></i>18～24</span><span><i class="lv1"></i>24～30</span><span><i class="lv2"></i>30～36</span><span><i class="lv3"></i>36 以上</span></p><p id="dayOut" aria-live="polite"></p><p class="cap">每一直行是一天。日期先後是自編的，只用來示範。</p>`],
 ["對照選項",`<p>把西區拉高的天數叫 k，結果一定是 (0, 11 − k, 14 ＋ k, 5)，k 是 0～11。</p>${opt(1,0,"D 要是 5。")}${opt(2,0,"A 要是 0，而且合計 35 天。")}${opt(3,1,"k ＝ 2。")}${opt(4,0,"A 要是 0。")}${opt(5,0,"C 只有 13，不到 14。")}`]],
 take:"次數表只說有幾天，沒說是哪幾天。能確定的是範圍，不能把兩列直接取大的。",v:["C 最大可能是幾天？","k ＝ 11 時，C ＝ 25，分布是 (0, 0, 25, 5)。"]},
{g:"B",s:"113 多選 11",r:31,t:"平均成長率",e:examsB[2],st:[
 ["把成長率換成倍率",`<p>成長率 −0.07，就是變成原來的 0.93 倍。</p>${opt(1,1,"A ＝ 0.93X。")}`],
 ["一年一年乘",`${eq("X","→","0.93X","→","0.93(1 ＋ p)X","→","…","→","Y")}<p>從第 1 年到第 5 年，中間乘了 4 次，所以次方是 4。</p>${opt(5,1,"四個倍率連乘等於 Y/X，也就是 0.95<sup>4</sup>。")}${opt(4,1,"Y/X 開四次方是 0.95，減 1 得 −0.05。")}`],
 ["估 0.95 的四次方",`<p>0.95<sup>2</sup> ＝ 0.9025，再平方約 0.8145。</p>${opt(2,0,"Y ≈ 0.81X，比 0.8X 大。每年減 5%，四年不會剛好少 20%。")}`],
 ["平均成長率不能直接相加",`<p>四個倍率的連乘積是 0.95<sup>4</sup>。第一個是 0.93，所以四個不會全是 0.95。倍率不全相等時，算術平均大於幾何平均。</p>${opt(3,0,"四個倍率的算術平均大於 0.95，成長率的平均大於 −0.05，不會相等。")}<p>答案是 (1)(4)(5)。</p>`]],
 take:"成長率用乘的，平均成長率要開根號。這題跨了數據分析和成長模型。",v:["第 1 年到第 5 年從 X 變成 0.6561X，平均每年成長率是多少？","0.6561 ＝ 0.9<sup>4</sup>，平均每年 −10%。"]},
{g:"B",s:"114 多選 10",r:46,t:"平均與標準差",e:examsB[3],st:[
 ["平均和總和",`${tb(["對手","次數 × 平均","總用時（秒）"],[["甲","25 × 1.2",30],["乙","14 × 1.5",21],["丙","20 × 1.7",34],["丁","30 × 1.2",36]])}${opt(1,1,"丙的平均 1.7 秒最多。")}${opt(2,1,"丁的總用時 36 秒最多。平均最大，總和不一定最大。")}`],
 ["平均相同，能說每筆相同嗎？",`<p>甲和丁的平均都是 1.2 秒，但標準差是 0.5 和 0.4，分散的程度不一樣。</p>${opt(3,0,"兩人的用時不可能每次都相同。")}`],
 ["標準差大，全距就大嗎？",`<p>下面兩組都符合題目的次數、平均和標準差（四捨五入），全距卻相反：</p>${tb(["選手","可能的用時","標準差","全距"],[["甲","12 次 1.72 秒、13 次 0.72 秒",0.5,"1.00"],["丁","29 次 1.126 秒、1 次 3.354 秒",0.4,"2.23"]])}<p>甲比較常離平均遠，丁只有一次特別遠。</p>${opt(4,0,"無法判斷。")}`],
 ["從範圍反推標準差",`<p>乙平均 1.5 秒。如果每次都在 1.4～1.6 秒，離差最多 0.1，離差平方最多 0.01，標準差最多 0.1。</p>${opt(5,1,"題目的標準差是 0.3，所以不可能。")}<p>答案是 (1)(2)(5)。</p>`]],
 take:"標準差是平均離多遠，全距只看最大和最小。標準差不會超過最大的離差。",v:["四場合起來，平均每次殺球幾秒？","總用時 121 秒，共 89 次，121 ÷ 89 ≈ 1.36 秒。不能把四個平均直接相加除以 4。"]},
{g:"B",s:"115 多選 10",r:35,t:"伸縮＋迴歸",e:examsB[4],st:[
 ["整理條件",`<p>題目給變異數，先開根號換成標準差。B ＝ 0.5A，平均和標準差都乘 0.5。</p>${tb(["","平均","標準差","和身長的 r"],[["身長",65,10,"—"],["A 濃度",50,15,0.75],["B 濃度",25,7.5,0.75]])}${opt(1,1,"15 × 0.5 ＝ 15/2。")}`],
 ["中位數能推嗎？",`<p>平均數可以這樣換算，是因為 B 由 A 算出來。中位數也是，但題目只給了身長的中位數。</p>${opt(2,0,"身長的中位數，推不出 A 或 B 濃度的中位數。")}`],
 ["相關係數",`<p>B ＝ 0.5A，所有點都在同一條上升的直線上。</p>${opt(3,0,"相關係數是 1。0.5 是斜率，不是 r。")}`],
 ["迴歸直線",`<p>A 對身長的迴歸直線，一定過平均點 (65, 50)。</p>${opt(4,1,"身長 65 剛好是平均，預測值就是 A 的平均 50。")}<p>B 對身長的斜率：</p>${eq("0.75","×",fr("7.5","10"),"＝",ans("0.5625"))}${opt(5,0,"斜率不是 1/2。")}<p>答案是 (1)(4)。</p>`]],
 take:"給變異數就先開根號。r、倍數、斜率是三件事，不要混用。",v:["身長 75 的昆蟲，預測 A 濃度是多少？","斜率是 0.75 × 15 ÷ 10 ＝ 1.125，50 ＋ 1.125 × 10 ＝ 61.25。"]}
];
const caseSeg=g=>`<div class="seg" data-g="${g}">${cases.map((c,i)=>c.g===g?`<button data-v="${i}">${c.s}</button>`:"").join("")}</div>`;
const renderCases=()=>hero("113～115 學年度學測","近三年 9 題，一步一步講","數A 4 題、數B 5 題。先讀題想一想，再按「下一步」看講解。題意已改寫，數字與選項照原題。",["讀題","→","找觀念","→","逐項判斷"])
+sec("選一題開始")
+`<div class="lab" id="caseBox"><div class="pickrow"><strong>數A</strong>${caseSeg("A")}</div><div class="pickrow"><strong>數B</strong>${caseSeg("B")}</div><div id="caseOut"></div></div>`
+sec("三年考了什麼")
+tb(["題目","重點","答對率"],cases.map(c=>[`數${c.g} ${c.s}`,c.t,`<span class="rate"><i style="width:${c.r}%"></i></span>${c.r}%`]))
+`<p class="cap">答對率引自<a href="https://www.royalblue-education.com/guides/exam-item-difficulty">御藍教育逐題答對率總表</a>，該站依大考中心報告整理，多選題是得分率。</p>
<div class="grid two" style="margin:16px 0">
<div class="card"><h3><span class="num">4</span>伸縮與迴歸</h3><p>數A 113 多選 9、114 多選 12、115 多選 9，數B 115 多選 10。最常考，先把 y ＝ ax ＋ b 和斜率公式練熟。</p></div>
<div class="card"><h3><span class="num">2</span>排序與位置</h3><p>數A 113 單選 5、數B 113 單選 1。先算第幾筆，再處理數字。</p></div>
<div class="card"><h3><span class="num">2</span>判讀表格</h3><p>數B 113 單選 7、114 多選 10。計算很少，重點是哪些結論推得出來。</p></div>
<div class="card"><h3><span class="num">1</span>平均成長率</h3><p>數B 113 多選 11。和指數成長一起考。</p></div></div>
<p>講完想自己重做，到 ${go("exam","真題自測")}。</p>`;
function initCases(){
  let cur=0,n=0;const box=$("#caseBox"),out=$("#caseOut");
  const days=()=>{const s=$("#daySvg");if(!s)return;
    const k=+$("#dayK").value,E=Array.from({length:30},(_,d)=>d<11?1:d<25?2:3),W=Array.from({length:30},(_,d)=>d<k||(d>=11&&d<26-k)?2:d>26?0:1),T=E.map((v,d)=>Math.max(v,W[d])),ct=[0,1,2,3].map(v=>T.filter(x=>x===v).length);
    $("#dayKo").textContent=k;
    s.innerHTML=[["東區",E],["西區",W],["城市",T]].map(([t,a],r)=>`<text x="0" y="${25+r*44}">${t}</text>`+a.map((v,d)=>`<rect class="lv${v}" x="${46+d*17}" y="${6+r*44}" width="15" height="28" rx="3"/>`).join("")).join("");
    $("#dayOut").innerHTML=`城市分布是 <b>(${ct.join(", ")})</b>${k===2?"，就是選項 (3)。":"。"}`;};
  const step=()=>{const c=cases[cur];
    out.querySelectorAll(".step").forEach((s,i)=>s.hidden=i>=n);
    const end=n>=c.st.length;out.querySelector(".after").hidden=!end;
    out.querySelector(".next").hidden=end;out.querySelector(".all").hidden=end;out.querySelector(".redo").hidden=!n;
    out.querySelector(".next").textContent=n?`下一步（${n}／${c.st.length}）`:"開始講解";};
  const draw=()=>{const c=cases[cur],e=c.e;n=0;press("#caseBox .seg",String(cur));
    out.innerHTML=`<div class="qbox"><span class="qno">${e.tag}　答對率 ${c.r}%</span><p class="ask">${e.q}</p>${e.fig||""}<ol class="olist">${e.o.map(o=>`<li>${o}</li>`).join("")}</ol></div>
    <div aria-live="polite">${c.st.map(([t,h],i)=>`<div class="step" hidden><h4><span>${i+1}</span>${t}</h4><div>${h}</div></div>`).join("")}</div>
    <div class="after" hidden><div class="tip">${c.take}</div>${think("換個數字試試：",`<p>${c.v[1]}</p>`).replace("試試：","試試："+c.v[0])}${cur<cases.length-1?`<button class="send nextq">下一題：數${cases[cur+1].g} ${cases[cur+1].s}</button>`:""}</div>
    <div class="ctl"><button class="send next"></button><button class="ghost all">全部展開</button><button class="ghost redo">從頭講</button></div>`;
    if($("#dayK"))$("#dayK").addEventListener("input",days);days();step();};
  box.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;
    if(b.dataset.v){cur=+b.dataset.v;draw();}
    else if(b.matches(".nextq")){cur++;draw();box.scrollIntoView();}
    else if(b.matches(".next")){n++;step();out.querySelectorAll(".step")[n-1].scrollIntoView({block:"nearest"});}
    else if(b.matches(".all")){n=cases[cur].st.length;step();}
    else if(b.matches(".redo")){n=0;step();box.scrollIntoView();}});
  draw();
}

const renderExam=()=>hero("真題自測","自己做一次，11 題","數A 是 111～115 學年度 6 題，數B 是 113～115 學年度 5 題。題意已改寫，數字與選項照原題。多選題選好後按「對答案」。",["讀懂統計量","→","寫成一次式","→","逐項判斷"])
+sec("數A 五年考了什麼","數B 的整理在「近三年範例」。")
+`<div class="scroll"><table class="table"><tr><th>題號</th><th>情境</th><th>關鍵觀念</th></tr>
<tr><td>111 單選 3</td><td>投影到直線</td><td>變異數就是分散程度</td></tr><tr><td>112 單選 3</td><td>log 圖</td><td>迴歸直線＋對數</td></tr><tr><td>113 單選 5</td><td>分兩組、中位數差 1</td><td>中位數＋組合</td></tr><tr><td>113 多選 9</td><td>兩物種身長體重</td><td>平均點、由斜率倒推標準差</td></tr><tr><td>114 多選 12</td><td>合金換單位</td><td>平移伸縮、迴歸直線</td></tr><tr><td>115 多選 9</td><td>T 分數</td><td>標準化、斜率與 r</td></tr></table></div>
<p class="cap">五年 6 題，平均答對率 33%，111 單選 3 只有 12%。數字，引自<a href="https://www.royalblue-education.com/guides/columns/data-analysis-common-problems">御藍教育</a>依大考中心報告的整理，多選題以得分率計。</p>`
+sec("開始作答")+quizHTML(allExams,"exam")+`<p class="cap">完整題目與官方答案以<a href="https://www.ceec.edu.tw/">大考中心</a>公布為準。</p>`;

/* ===== 8 總複習 ===== */
const drills=[
{tag:"1　四分位數",q:"15 筆數據由小排到大，第三四分位數 Q<sub>3</sub>（第 75 百分位數）是哪一筆？",o:["第 11 筆","第 12 筆","第 11、12 筆的平均","第 13 筆"],a:1,back:"center",trap:{0:"11.25 要進位，不是捨去。",2:"算出來是整數才取兩筆平均。",3:"進位到 12 就好。"},why:"Q<sub>3</sub> 是第 75 百分位數。15 × 0.75 ＝ 11.25，不是整數，進位取第 12 筆。"},
{tag:"2　平均與中位數",q:"3、7、8、12、x 的平均數等於中位數，x 有幾個可能的值？",o:["1","2","3","4"],a:2,back:"center",trap:{0:"只做了一段，x 在其他位置也要算。",1:"可能漏了 x 自己就是中位數的情況。",3:"x 只有三段要討論，每段最多一個解。"},why:`平均數是 (30 ＋ x) ÷ 5。中位數是排序後的第 3 筆，會隨 x 的位置換人，所以要分段。</p>
${tb(["x 的位置","排序後","中位數","解出 x"],[["x ≤ 7","x 和 3 在前兩個，接著 <b>7</b>、8、12","7","30 ＋ x ＝ 35，x ＝ 5 ✓"],["7 ＜ x ＜ 8","3、7、<b>x</b>、8、12","x","30 ＋ x ＝ 5x，x ＝ 7.5 ✓"],["x ≥ 8","3、7、<b>8</b>，x 和 12 在後兩個","8","30 ＋ x ＝ 40，x ＝ 10 ✓"]])}
<p>三個解都落在自己那一段，所以有 3 個。</p><p>分界怎麼找：已知的四個數排好，中間兩個 7 和 8 就是分界。x 比 3 小或比 12 大，第 3 筆都不會再變，不必多分。`},
{tag:"3　標準差",q:"2、4、8、10 的變異數是多少？",o:["√10","10","40/3","40"],a:1,back:"spread",trap:{0:"這是標準差，題目問變異數。",2:"除以 n − 1 了，高中是除以 n。",3:"平方和還要除以筆數。"},why:"平均 6，離差平方是 16、4、4、16，和 40，除以 4 得 10。"},
{tag:"4　平移伸縮",q:"x 的平均是 20、標準差是 5。y ＝ −3x ＋ 10 的平均和標準差是多少？",o:["−50、−15","−50、5","−50、15","−50、25"],a:2,back:"shift",trap:{0:"標準差不會是負的。",1:"乘上 −3，標準差要乘 3。",3:"加 10 不影響標準差。"},why:"平均 −3 × 20 ＋ 10 ＝ −50，標準差 |−3| × 5 ＝ 15。"},
{tag:"5　標準化",q:"小芸數學 74（平均 60、標準差 10），英文 80（平均 70、標準差 5），自然 66（平均 60、標準差 4）。哪科相對最好？",o:["數學","英文","自然","三科一樣"],a:1,back:"shift",trap:{0:"數學高出最多分，但標準差也最大，只有 1.4 個標準差。",2:"自然是 1.5 個標準差，英文更高。",3:"三科分別是 1.4、2、1.5 個標準差。"},why:"英文高出平均 (80 − 70) ÷ 5 ＝ 2 個標準差，三科最高。"},
{tag:"6　相關係數",q:"x、y 的相關係數是 0.6。把 x 變成 −2x ＋ 1、y 變成 3y，新的相關係數是多少？",o:["−3.6","−0.6","0.6","1.2"],a:1,back:"relate",trap:{0:"r 一定在 −1 到 1 之間，不會跟著放大。",2:"只有一邊乘負數，要變號。",3:"r 不會超過 1。"},why:"平移和放大不影響 r，只有 x 乘了負數，所以變號，得 −0.6。"},
{tag:"7　迴歸直線",q:"x 平均 10、標準差 2；y 平均 50、標準差 6；相關係數 0.5。用 y 對 x 的迴歸直線，預測 x ＝ 14 時的 y。",o:["21","52","56","62"],a:2,back:"relate",trap:{0:"直線不過原點，要從平均點出發。",1:"把 r 當成斜率了。",3:"斜率漏乘 r。"},why:"斜率 0.5 × 6 ÷ 2 ＝ 1.5，從平均點 (10, 50) 往右 4，增加 6，得 56。"},
{tag:"8　中位數＋組合",q:"從 1～11 取 5 個不同的數，中位數是 4，有幾種取法？",o:["24","63","100","462"],a:1,back:"count",trap:{0:"左右兩邊是分步完成，要相乘，不是相加。",2:"100 是中位數為 6 的情形。",3:"462 是沒有任何限制。"},why:`4 一定要取。左邊 3 個挑 2 個、右邊 7 個挑 2 個：${C(3,2)} × ${C(7,2)} ＝ 3 × 21 ＝ 63。`},
{tag:"9　全距＋組合",q:"從 1～12 取 4 個不同的數，全距是 7，有幾種取法？",o:["5","15","75","140"],a:2,back:"count",trap:{0:"只定了最小和最大，中間還要挑 2 個。",1:"只算了一組最小和最大。",3:"中間只有 6 個數可挑，最小和最大不能再挑一次。"},why:`最小和最大有 (1, 8) 到 (5, 12) 共 5 種，中間 6 個挑 2 個：5 × ${C(6,2)} ＝ 75。`},
{tag:"10　兩組中位數",q:"把 1～10 平分成甲、乙兩組，各 5 個數，甲的中位數比乙的中位數小 1，有幾種分法？",o:["6","36","70","72"],a:1,back:"count",trap:{0:"只分了較小的那一半，較大的也要分。",2:"隨便挑，不保證中位數在中間。",3:"題目指定甲比較小，不用再乘 2。"},why:`中位數是 5 和 6。1～4 挑 2 個給甲，7～10 挑 2 個給甲：(${C(4,2)})<sup>2</sup> ＝ 36。這是 113 學年度那題的縮小版。`},
{tag:"11　可重複的數據",q:"擲骰子 3 次，中位數是 3，有幾種情形？",o:["12","36","51","52"],a:3,back:"count",trap:{0:"擲骰子有先後順序，還要乘上排法。",1:"只算了恰有一個 3 的情形。",2:"漏了三次都是 3。"},why:"一個 3：2 × 3 × 3! ＝ 36。兩個 3：5 × 3 ＝ 15。三個 3：1。合計 52。"},
{tag:"12　平均數＋窮舉",q:"從 1～9 取 3 個不同的數，平均是 4，有幾種取法？",o:["3","7","11","42"],a:1,back:"count",trap:{0:"只列了含有 4 的，總和 12 還有其他組合。",2:"要取不同的數，像 3、3、6 不算。",3:"取數字不看順序，不用再乘 3!。"},why:`<b>方法一：分類窮舉。</b>總和是 4 × 3 ＝ 12，從最小的數開始列：</p>${list(["最小是 1：1 2 9、1 3 8、1 4 7、1 5 6","最小是 2：2 3 7、2 4 6","最小是 3：3 4 5"])}<p>4 ＋ 2 ＋ 1 ＝ 7 種。</p>
<p><b>方法二：離差配對。</b>把 1～9 都減 4，變成從 −3～5 取 3 個不同的數，總和是 0：</p>
${tb(["情況","離差","原本的數","種數"],[
["有取 0","0 配 (−1, 1)、(−2, 2)、(−3, 3)","3 4 5、2 4 6、1 4 7",3],
["兩正一負","1 ＋ 2 ＝ 3，配 −3","1 5 6",1],
["兩負一正","−1 − 2 ＝ −3，配 3；−1 − 3 ＝ −4，配 4；−2 − 3 ＝ −5，配 5","2 3 7、1 3 8、1 2 9",3]])}
<p>3 ＋ 1 ＋ 3 ＝ 7 種。</p><p>注意：4 不在 1～9 的正中間，離差左右不對稱，所以「兩正一負」和「兩負一正」要分開算，不能算一邊再乘 2。`}
];
const renderReview=()=>hero("考前看這頁","先看速查，再做 12 題","第 1～7 題是數據分析，第 8～12 題加上排列組合。答錯時先讀那句說明。",null)
+sec("速查表")
+`<div class="scroll"><table class="table"><tr><th>看到</th><th>先做</th><th>檢查</th></tr>
<tr><td>中位數、有未知數</td><td>排序，分段討論</td><td>解要落在那一段</td></tr>
<tr><td>四分位數 Q<sub>1</sub>、Q<sub>2</sub>、Q<sub>3</sub></td><td>k 分別用 25、50、75，算 n × k ÷ 100</td><td>整數取兩筆平均，否則進位</td></tr>
<tr><td>標準差</td><td>先求平均，再算離差</td><td>離差和是 0，σ 不超過全距的一半</td></tr>
<tr><td>換單位、調分數</td><td>寫成 ax ＋ b</td><td>標準差乘 |a|，不管 b</td></tr>
<tr><td>相關係數</td><td>離差相乘的和，除以兩個離差平方和的根號</td><td>−1 ≤ r ≤ 1</td></tr>
<tr><td>迴歸直線</td><td>過平均點，斜率 r × σy ÷ σx</td><td>平均點代回，等號成立</td></tr>
<tr><td>有幾組數據，中位數、最大值、全距固定</td><td>先定位置，再用 C 挑</td><td>各情形加總等於全部</td></tr>
<tr><td>有幾組數據，平均數固定</td><td>換成總和，分類窮舉；平均在正中間可用離差配對</td><td>由最小的數開始列</td></tr></table></div>`
+sec("練習 12 題","每個錯的選項都對應一種常見的想法。")+`<div id="drillBox">${quizHTML(drills,"drill")}</div><div class="score" id="score" aria-live="polite"></div>`
+sec("考試範圍與資料來源")
+`<div class="card">${list([
"範圍：十年級課綱條目「數據分析」列出一維數據的平均數、標準差，二維數據的散布圖、最適直線與相關係數，以及數據的標準化；備註提到四分位數延伸到百分位數。查自大考中心《分科測驗數學考科考試說明》附表",
`題型分類與答對率：御藍教育〈<a href="https://www.royalblue-education.com/guides/columns/data-analysis-common-problems">數據分析常考題型</a>〉`,
`數A 111、112、114 學年度題目：<a href="https://top1tutorinasia.com/115a-college-entrance-exam-math">巫老師高中數學家教</a>的歷屆詳解、<a href="https://fanfly.me/exam/gsat-math2025a/">FanFly’s Base</a>`,
`數B 題目：翰林學測精彩解析（<a href="https://public.ehanlin.com.tw/pre-exam/gsat/113%E7%BF%B0%E6%9E%97%E5%AD%B8%E6%B8%AC%E7%B2%BE%E5%BD%A9%E8%A7%A3%E6%9E%90-%E6%95%B8%E5%AD%B8B%E8%80%83%E7%A7%91.pdf">113</a>、<a href="https://public.ehanlin.com.tw/pre-exam/gsat/114%E7%BF%B0%E6%9E%97%E5%AD%B8%E6%B8%AC%E7%B2%BE%E5%BD%A9%E8%A7%A3%E6%9E%90-%E6%95%B8%E5%AD%B8B%E8%80%83%E7%A7%91.pdf">114</a>、<a href="https://public.ehanlin.com.tw/pre-exam/gsat/115%E7%BF%B0%E6%9E%97%E5%AD%B8%E6%B8%AC%E7%B2%BE%E5%BD%A9%E8%A7%A3%E6%9E%90-%E6%95%B8B.pdf">115</a>），並與<a href="https://top1tutorinasia.com/115b-college-entrance-exam-math">巫老師高中數學家教</a>的詳解對照`,
`數A 113、115 學年度題目：翰林學測精彩解析（<a href="https://public.ehanlin.com.tw/pre-exam/gsat/113%E7%BF%B0%E6%9E%97%E5%AD%B8%E6%B8%AC%E7%B2%BE%E5%BD%A9%E8%A7%A3%E6%9E%90-%E6%95%B8%E5%AD%B8A%E8%80%83%E7%A7%91.pdf">113</a>、<a href="https://public.ehanlin.com.tw/pre-exam/gsat/115%E7%BF%B0%E6%9E%97%E5%AD%B8%E6%B8%AC%E7%B2%BE%E5%BD%A9%E8%A7%A3%E6%9E%90-%E6%95%B8A.pdf">115</a>）`])}</div>`;
function initReview(){
  let res={};const box=$("#drillBox");
  const draw=()=>{const k=Object.keys(res).length,r=Object.values(res).filter(Boolean).length,weak=[...new Set(Object.entries(res).filter(([,v])=>!v).map(([i])=>drills[i].back))];
    $("#score").innerHTML=`<span>已作答 ${k}／${drills.length}，答對 ${r} 題</span>${k===drills.length?`<span>${weak.length?"建議回去看："+weak.map(w=>tabName[w]).join("、"):"全部答對"}</span>`:""}${k?`<button id="again">重新作答</button>`:""}`;};
  initQuiz(box,drills,(i,ok)=>{res[i]=ok;draw();});
  $("#score").addEventListener("click",e=>{if(e.target.id!=="again")return;res={};box.querySelectorAll(".opts button").forEach(b=>{b.disabled=false;b.className="";});box.querySelectorAll(".fbk").forEach(f=>f.innerHTML="");draw();box.scrollIntoView();});
  draw();
}

/* ===== 分頁切換 ===== */
const renderers={center:[renderCenter,initCenter],spread:[renderSpread,initSpread],shift:[renderShift,initShift],relate:[renderRelate,initRelate],count:[renderCount,initCount],cases:[renderCases,initCases],exam:[renderExam,()=>initQuiz($("#exam"),allExams)],review:[renderReview,initReview]};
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
    try{localStorage.setItem("da-theme",b.dataset.themeBtn);}catch(e){}
    mark();
  }));
  mq.addEventListener("change",mark);
  mark();
})();

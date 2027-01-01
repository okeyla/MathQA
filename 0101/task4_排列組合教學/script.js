/* ===== 版型小工具 ===== */
const hero=(src,title,lead,f)=>`
  <div class="hero"><span class="src">${src}</span><h2>${title}</h2><p class="lead">${lead}</p>
  ${f?`<div class="formula">${formula(f)}</div>`:""}</div>`;
const formula=parts=>parts.map(p=>/^[＋→＝+÷×]$/.test(p)?`<i>${p}</i>`:`<span>${p}</span>`).join("");
const sec=(title,note)=>`<h3 class="sec-title">${title}</h3>${note?`<p class="sec-note">${note}</p>`:""}`;
const list=items=>`<ul>${items.map(t=>`<li>${t}</li>`).join("")}</ul>`;
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const cp=(s,n,k)=>`<span class="cp" role="img" aria-label="${s} ${n} 取 ${k}">${s}<span aria-hidden="true"><span>${n}</span><span>${k}</span></span></span>`;
const C=(n,k)=>cp("C",n,k), P=(n,k)=>cp("P",n,k);
const eq=(...p)=>`<div class="eq">${p.map(x=>`<span>${x}</span>`).join("")}</div>`;
const ans=x=>`<span class="ans">${x}</span>`;
const think=(q,a)=>`<details class="think"><summary>${q}</summary><div>${a}</div></details>`;
const card=(no,q,body)=>`<div class="card">${no?`<span class="qno">${no}</span>`:""}<p class="ask">${q}</p>${body}</div>`;
const go=(tab,text)=>`<button class="link" data-go="${tab}">${text}</button>`;
const $=s=>document.querySelector(s);

/* ===== 數學小工具 ===== */
const fact=n=>n<2?1:n*fact(n-1);
const comb=(n,k)=>k<0||k>n?0:Math.round(fact(n)/fact(k)/fact(n-k));
const nf=n=>n.toLocaleString("en-US");
function perms(a){return a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));}

/* 配對圖：上排與下排一對一；連續相同的東西上色，並標出要除的階乘 */
function match(top,bot,cap){
  top=[...top];bot=[...bot];let k=0;
  const runs=a=>{const r=[];a.forEach((x,i)=>{const l=r[r.length-1];if(l&&l.x===x)l.len++;else r.push({x,i,len:1});});return r;};
  const row=(a,line,brace,up)=>runs(a).map(r=>{
    const same=r.len>1,cls=same?` same k${k++%4}`:"";
    let h="";for(let j=0;j<r.len;j++)h+=`<span class="chip${cls}" style="grid-area:${line}/${r.i+j+1}">${r.x}</span>`;
    return h+(same?`<span class="br${up?" up":""}" style="grid-area:${brace}/${r.i+1}/auto/span ${r.len}">÷${r.len}!</span>`:"");
  }).join("");
  return `<div class="match" style="--n:${top.length}">${row(top,2,1,true)}${top.map((_,i)=>`<span class="ln" style="grid-area:3/${i+1}"></span>`).join("")}${row(bot,4,5,false)}</div>${cap?`<p class="cap">${cap}</p>`:""}`;
}
const X="✕";

/* ===== 1 一對一配對 ===== */
const renderMatch=()=>hero("思考基準一","全部都不同，一對一配對","八顆不同的球給八個不同的人，一人一顆。這是整個單元的起點，想不清楚的題目都退回這裡比較。",["8 顆不同的球","＋","8 個不同的人","→","8!"])
+sec("先把起點弄懂")
+card("原文第 1 題","a～h 八顆不同的球，分給 1～8 號八個人，一人一顆，有幾種分法？",
  match("abcdefgh","12345678","每一條線就是一組配對。圖上是其中一種分法。")
  +`<p>1 號先挑，有 8 顆可選；他拿走一顆，2 號剩 7 顆；3 號剩 6 顆……挑到最後一人剩 1 顆。</p>`
  +eq("8 × 7 × 6 × 5 × 4 × 3 × 2 × 1","＝","8!","＝",ans("40320")))
+card("原文第 2 題","八顆不同的球「排一列」，有幾種排法？",
  `<p>排一列，就是把球和「第 1 個位置到第 8 個位置」一對一配對。位置也是 8 個不同的東西，所以和上一題是同一題，答案還是 <b>8!</b>。</p>`)
+sec("為什麼不是 8 × 8？","很多人知道答案是 8!，卻說不出 8 × 8 錯在哪。反過來想：什麼情況才會是 8 × 8？")
+`<div class="grid">
  ${card("","什麼時候是 8 × 8？",think("想好了再打開",`<p>乘幾次，就是選了幾次。8 × 8 只選了兩次，例如先挑一名學生，再挑一種吐司。八個人都要拿球，得選八次。</p>`))}
  ${card("","什麼時候是 8<sup>8</sup>？",think("想好了再打開",`<p>選了八次，而且每次都有 8 種可選。例如 8 個學生各點一種吐司，口味<b>可以重複</b>。</p>`))}
  ${card("","什麼時候是 8!？",think("想好了再打開",`<p>選了八次，每次少一種。例如 8 個學生各點一種吐司，口味<b>不能重複</b>。這和分球是同一題。</p>`))}
</div>`
+sec("動手試：點吐司","改變人數、口味數，再切換能不能重複，看乘式怎麼變。")
+`<div class="lab">
  <div class="ctl">
    <label>學生 <input type="range" id="toastS" min="1" max="6" value="4"><output id="toastSo"></output> 人</label>
    <label>吐司 <input type="range" id="toastF" min="2" max="8" value="6"><output id="toastFo"></output> 種</label>
    <div class="seg" id="toastR"><button data-v="1">可以重複</button><button data-v="0">不能重複</button></div>
  </div>
  <div id="toastOut" aria-live="polite"></div>
</div>`
+`<div class="tip">先問「<b>誰在做選擇、做幾次</b>」，再問「<b>每次剩幾種可選</b>」。學測數A 的乘法原理就是這兩句話。</div>`;

function initMatch(){
  let rep=true;
  const draw=()=>{
    const s=+$("#toastS").value,f=+$("#toastF").value;
    $("#toastSo").value=s;$("#toastFo").value=f;
    document.querySelectorAll("#toastR button").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.v==="1")===rep));
    const n=Array.from({length:s},(_,i)=>rep?f:Math.max(0,f-i));
    const total=n.reduce((a,b)=>a*b,1);
    $("#toastOut").innerHTML=`<div class="slots">${n.map((x,i)=>`<div class="slot"><small>第 ${i+1} 人</small><strong>${x}</strong></div>`).join("<i>×</i>")}</div>`
      +eq("共",ans(nf(total)),"種點法")
      +`<p>${rep?`每個人都有 ${f} 種可選，選了 ${s} 次，就是 ${f} 的 ${s} 次方。`:total===0?`口味只有 ${f} 種，人卻有 ${s} 個，不可能都不重複，所以是 0 種。`:`前一人點走一種，下一人就少一種可選。`}</p>`;
  };
  $("#toastS").oninput=$("#toastF").oninput=draw;
  $("#toastR").onclick=e=>{const b=e.target.closest("button");if(b){rep=b.dataset.v==="1";draw();}};
  draw();
}

/* ===== 2 除掉沒差別 ===== */
const renderDivide=()=>hero("從基準一出發","對調了也沒差，就除掉","先假裝每個都不同，算出全部；再看哪些東西互換後根本是同一種，把它們併起來。",["先當成全不同","÷","對調沒差別的"])
+sec("為什麼是「除」，不是「減」？")
+card("原文第 3 題","a b c d e f f f 八球排一列，其中三個 f 一模一樣，有幾種排法？",
  match("12345678",[..."abcde","f","f","f"],"三個 f 互換位置，看起來完全一樣。")
  +`<p>先給三個 f 編號 f₁ f₂ f₃，八球全不同，有 8! 種。但同一組位置上，f₁ f₂ f₃ 有 3! ＝ 6 種放法，擦掉編號後都是同一種。</p>`
  +eq("每 6 種算作 1 種","→",fr("8!","3!"),"＝",ans("6720"))
  +`<div class="pair"><div class="bad"><span class="i">✕</span>三個 f 多算了，所以 8! − 3!</div><div class="good"><span class="i">✓</span>每 3! 種併成 1 種，所以 8! ÷ 3!</div></div>`)
+sec("動手試：把編號擦掉","每個框是同一種排法。框裡的小字是還沒擦掉編號時，被當成不同的那幾種。")
+`<div class="lab">
  <div class="seg" id="famPick">${[["abff","a b f f"],["afff","a f f f"],["aaff","a a f f"],["abfff","a b f f f"]].map(([v,t])=>`<button data-v="${v}">${t}</button>`).join("")}</div>
  <div id="famOut" aria-live="polite"></div>
</div>`
+sec("沒拿到的，也是一種東西","人和球數量不同時，用 ✕ 補齊，就又回到一對一配對。")
+`<div class="grid two">
  ${card("原文第 4 題","5 顆不同的球分給 8 人，每人最多一顆，有幾種分法？",match([..."abcde",X,X,X],"甲乙丙丁戊己庚辛","✕ 是沒拿到。三個 ✕ 對調沒差別。")+eq(fr("8!","3!"),"＝",ans("6720")))}
  ${card("原文第 5 題","8 顆不同的球分給 5 人，每人一顆，剩 3 顆，有幾種分法？",match("abcdefgh",[..."甲乙丙丁戊",X,X,X],"✕ 是沒送出去。三個 ✕ 對調沒差別。")+eq(fr("8!","3!"),"＝",ans("6720")))}
</div>`
+card("","第 4 題如果想成「甲有 5 顆可挑、乙剩 4 顆……」，得到 5!，錯在哪？",
  think("先找找看",`<p>甲也可能<b>沒拿到</b>。從人的角度挑，甲的選項是 a、b、c、d、e、沒₁、沒₂、沒₃，共 8 種。乙剩 7 種……乘起來是 8!，再把三個「沒」併掉，還是 8! ÷ 3!。</p><p>由球挑人也可以：a 有 8 人可給，b 剩 7 人……8 × 7 × 6 × 5 × 4 ＝ 6720，結果相同。</p>`))
+sec("P 和 C 就是這樣來的")
+`<div class="grid two">
  ${card("原文第 6 題","8 顆不同的球，取 5 顆排一列，有幾種排法？",match("abcdefgh",["1","2","3","4","5",X,X,X],"1～5 是不同的位置，✕ 是留在袋子裡。")+eq(P(8,5),"＝",fr("8!","3!"),"＝",ans("6720")))}
  ${card("原文第 7、8 題","8 顆不同的球，只取 5 顆、不排，有幾種取法？",match("abcdefgh",["取","取","取","取","取",X,X,X],"取出的 5 顆沒有順序，留下的 3 顆也沒有。")+eq(C(8,5),"＝",fr("8!","5! 3!"),"＝",ans("56"))+`<p>取 5 顆留 3 顆，和取 3 顆留 5 顆是同一件事，所以 ${C(8,5)} ＝ ${C(8,3)}。</p>`)}
</div>`
+`<div class="tip">取了不排，再把取出的 5 顆排一列，就是取 5 顆排一列：${C(8,5)} × 5! ＝ ${P(8,5)}。</div>`
+sec("所以不必急著分排列還是組合")
+`<div class="grid two">
  ${card("原文第 14 題","5 顆紅球、3 顆白球排一列，有幾種排法？",match("12345678",["紅","紅","紅","紅","紅","白","白","白"])+eq(fr("8!","5! 3!"),"＝",ans("56"))+think("明明是排列，為什麼答案等於 C？",`<p>換個說法：從 8 個位置挑 5 個放紅球，其餘放白球，就是 ${C(8,5)}。配對的樣子和上一題一模一樣，題目叫「排列」還是「組合」不影響算法。</p>`))}
  ${card("原文第 10 題","3 枝相同的鉛筆、2 枝相同的原子筆，分給 8 人，每人最多一枝，有幾種分法？",match(["鉛","鉛","鉛","原","原",X,X,X],"甲乙丙丁戊己庚辛","三種各自對調都沒差別，各除一次。")+eq(fr("8!","3! 2! 3!"),"＝",ans("560")))}
</div>`;

function initDivide(){
  const sub="₁₂₃";
  const draw=v=>{
    document.querySelectorAll("#famPick button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v));
    const cnt={};[...v].forEach(x=>cnt[x]=(cnt[x]||0)+1);
    const seen={},items=[...v].map(x=>{seen[x]=(seen[x]||0)+1;return {x,t:cnt[x]>1?x+sub[seen[x]-1]:x};});
    const fam=new Map();
    perms(items).forEach(p=>{const k=p.map(i=>i.x).join("");if(!fam.has(k))fam.set(k,[]);fam.get(k).push(p.map(i=>i.t).join(""));});
    const n=v.length,d=Object.values(cnt).filter(c=>c>1),each=d.reduce((a,c)=>a*fact(c),1);
    $("#famOut").innerHTML=eq(fr(`${n}!`,d.map(c=>c+"!").join(" ")),"＝",`${fact(n)} ÷ ${each}`,"＝",ans(fam.size),"種")
      +`<p>${fact(n)} 種裡，每 ${each} 種併成 1 種，剛好裝成 ${fam.size} 個框。</p>`
      +`<div class="boxes" tabindex="0" role="group" aria-label="所有排法">${[...fam].map(([k,m])=>`<div class="fam"><strong>${k}</strong><div>${m.map(t=>`<span>${t}</span>`).join("")}</div></div>`).join("")}</div>`;
  };
  $("#famPick").onclick=e=>{const b=e.target.closest("button");if(b)draw(b.dataset.v);};
  draw("afff");
}

/* ===== 3 分組分堆 ===== */
const renderGroup=()=>hero("思考基準二","誰拿幾顆，已經說定","把這一型當成中繼站。題目變化時，只比較它和基準差在哪裡，再決定要乘還是要除。",["8 顆不同的球","→","甲 3、乙 3、丙 2"])
+sec("先站穩第二個基準")
+card("原文第 9 題","8 顆不同的球，甲拿 3 顆、乙拿 3 顆、丙拿 2 顆，有幾種分法？",
  match("abcdefgh","甲甲甲乙乙乙丙丙","同一個人手上的球，先拿後拿沒差別。")
  +eq(fr("8!","3! 3! 2!"),"＝",ans("560"))
  +`<p>也可以一個一個取：8 顆取 3 給甲、剩 5 顆取 3 給乙、剩 2 顆全給丙，${C(8,3)} × ${C(5,3)} × ${C(2,2)} ＝ 56 × 10 × 1 ＝ 560。兩種寫法都要會。</p>`)
+`<div class="tip">這個基準有三個特色：同一人內部<b>沒差別</b>；甲、乙、丙之間<b>有差別</b>；每人拿幾顆<b>已經固定</b>。後面的變化題，就是改掉其中一項。</div>`
+sec("變化一：只分堆，要再除")
+card("原文第 11 題","8 顆不同的球分成三堆，3 顆、3 顆、2 顆，有幾種分法？",
  `<p>和基準比：甲、乙、丙的名字不見了。</p>
  <div class="say">甲 abc、乙 def、丙 gh　和　甲 def、乙 abc、丙 gh<br>擦掉名字後，都是 abc／def／gh 這三堆。</div>
  <p>兩堆 3 顆的互換沒差別，每 2! 種併成 1 種。2 顆那堆數量不同，一眼就認得出來，不用除。</p>`
  +eq(fr("8!","3! 3! 2!"),"×",fr("1","2!"),"＝",ans("280")))
+sec("變化二：沒說誰拿幾顆，要再乘")
+`<div class="grid two">
  ${card("原文第 12 題","8 顆不同的球分給四人，兩人拿 3 顆、兩人拿 1 顆，有幾種分法？",
    `<p>先假設甲 3、乙 3、丙 1、丁 1，有 8! ÷ (3! 3! 1! 1!) ＝ 1120 種。</p><p>但誰拿 3、誰拿 1 還沒決定，所以把人和數量再配對一次：</p>`
    +match("甲乙丙丁",["③","③","①","①"])
    +eq("1120","×",fr("4!","2! 2!"),"＝","1120 × 6","＝",ans("6720")))}
  ${card("原文第 13 題","8 顆不同的球分給四人，一人 4 顆、一人 2 顆、兩人各 1 顆，有幾種分法？",
    `<p>先假設甲 4、乙 2、丙 1、丁 1，有 8! ÷ (4! 2! 1! 1!) ＝ 840 種。</p><p>再決定誰拿幾顆：</p>`
    +match("甲乙丙丁",["④","②","①","①"])
    +eq("840","×",fr("4!","2!"),"＝","840 × 12","＝",ans("10080")))}
</div>`
+card("","第 12 題：人是四個不同的人，為什麼配對時是 4! ÷ (2! 2!)，不是 4!？",
  think("學生最常卡在這裡",`<p>把兩份 3 顆叫做 P、Q。乘 4! 會把下面兩種當成不同：</p><div class="say">P ＝ abc、Q ＝ def，甲拿 P、乙拿 Q<br>P ＝ def、Q ＝ abc，甲拿 Q、乙拿 P</div><p>兩種結果都是甲 abc、乙 def。同一件事算了兩次，所以兩個 ③ 要除 2!，兩個 ① 也一樣。</p>`))
+sec("動手試：同樣的數量，三種問法","先選每份幾顆，再切換問法，看多了哪個乘或除。")
+`<div class="lab">
  <div class="ctl"><span>每份</span><div class="seg" id="grpSize">${["3,3,2","3,3,1,1","4,2,1,1","2,2,2,2","4,4"].map(s=>`<button data-v="${s}">${s.replaceAll(",","、")}</button>`).join("")}</div></div>
  <div class="ctl"><span>問法</span><div class="seg" id="grpMode"><button data-v="fix">指定誰拿幾顆</button><button data-v="pile">只分堆</button><button data-v="free">分給人，沒說誰拿幾顆</button></div></div>
  <div id="grpOut" aria-live="polite"></div>
</div>`
+sec("什麼時候乘，什麼時候除")
+`<div class="scroll"><table class="table"><tr><th>題目怎麼說</th><th>和基準差在哪</th><th>怎麼調整</th></tr>
<tr><td>甲 3、乙 3、丙 2</td><td>就是基準</td><td>不用調整</td></tr>
<tr><td>分成三堆</td><td>少了名字，同數量的堆分不出來</td><td>有幾堆同數量，就除以幾!</td></tr>
<tr><td>兩人 3 顆、兩人 1 顆</td><td>有名字，但還沒決定誰拿幾顆</td><td>乘上「人和數量」的配對數</td></tr></table></div>`;

function groupCalc(sizes,mode){
  const n=sizes.reduce((a,b)=>a+b,0),k=sizes.length,cnt={};
  sizes.forEach(s=>cnt[s]=(cnt[s]||0)+1);
  const dup=Object.values(cnt).filter(c=>c>1),d=dup.reduce((a,c)=>a*fact(c),1);
  const base=fact(n)/sizes.reduce((a,s)=>a*fact(s),1);
  return {n,k,cnt,dup,d,base,total:mode==="fix"?base:mode==="pile"?base/d:base*fact(k)/d};
}
function initGroup(){
  let size="3,3,2",mode="fix";
  const names="甲乙丙丁",cir="①②③④";
  const draw=()=>{
    [["#grpSize",size],["#grpMode",mode]].forEach(([s,v])=>document.querySelectorAll(s+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v)));
    const a=size.split(",").map(Number),g=groupCalc(a,mode),dd=g.dup.map(c=>c+"!").join(" ");
    const baseF=fr(`${g.n}!`,a.map(s=>s+"!").join(" "));
    let h=`<p>基準：${a.map((s,i)=>`${names[i]} ${s} 顆`).join("、")}，共 ${nf(g.base)} 種。</p>`;
    if(mode==="fix")h+=eq(baseF,"＝",ans(nf(g.total)))+`<p>誰拿幾顆已經說定，不用調整。</p>`;
    if(mode==="pile")h+=eq(baseF,"×",fr("1",dd),"＝",ans(nf(g.total)))+`<p>${Object.entries(g.cnt).filter(([,c])=>c>1).map(([s,c])=>`${s} 顆的有 ${c} 堆，互換沒差別，除以 ${c}!`).join("；")}。</p>`;
    if(mode==="free")h+=match(names.slice(0,g.k),a.map(s=>cir[s-1]))+eq(baseF,"×",fr(`${g.k}!`,dd),"＝",ans(nf(g.total)))
      +(g.total===g.base?`<p>每個人拿的一樣多，配對只有 1 種，所以和指定時相同。</p>`:`<p>人和數量再配對一次，有 ${fact(g.k)/g.d} 種。</p>`)
      +`<p>驗算：先分堆有 ${nf(g.base/g.d)} 種，再把 ${g.k} 堆發給 ${g.k} 個人，乘 ${g.k}!，也是 ${nf(g.base/g.d*fact(g.k))}。</p>`;
    $("#grpOut").innerHTML=h;
  };
  $("#grpSize").onclick=e=>{const b=e.target.closest("button");if(b){size=b.dataset.v;draw();}};
  $("#grpMode").onclick=e=>{const b=e.target.closest("button");if(b){mode=b.dataset.v;draw();}};
  draw();
}

/* ===== 4 限制條件 ===== */
const limits={
  adj:{t:"甲乙相鄰",f:p=>Math.abs(p.indexOf("甲")-p.indexOf("乙"))===1,e:["4! × 2!"],d:"把甲乙綁成一包，和其他 3 人一起排，有 4! 種；包裡面誰在左還有 2! 種。"},
  gap:{t:"甲乙不相鄰",f:p=>Math.abs(p.indexOf("甲")-p.indexOf("乙"))>1,e:["3! × 4 × 3"],d:"先排其他 3 人，有 3! 種；留下 4 個空隙，甲挑一個、乙挑剩下的。也可以用 120 − 48。"},
  head:{t:"甲不排第一",f:p=>p[0]!=="甲",e:["5! − 4!"],d:"全部減掉甲排第一的。甲固定後，其他 4 人有 4! 種。"},
  both:{t:"甲不排第一，且乙不排最後",f:p=>p[0]!=="甲"&&p[4]!=="乙",e:["5! − 4! − 4! + 3!"],d:"減掉甲第一、減掉乙最後。「甲第一且乙最後」被減了兩次，要加回 3! 一次。這就是取捨原理。"},
  order:{t:"甲一定在乙左邊",f:p=>p.indexOf("甲")<p.indexOf("乙"),e:[fr("5!","2!")],d:"甲乙的左右順序固定，等於這兩個位置對調不算新的，每 2! 種只留 1 種。"}
};
const renderLimit=()=>hero("補上學測會考的部分","有條件時，先處理有條件的","原文講的是配對與分堆。學測數A 還會加上相鄰、不相鄰、至少、不能排哪裡，這一頁補齊。",["分類用加","分步用乘","難算就扣"])
+sec("動手試：五個人排一列","120 種全部列出來，亮起來的是符合條件的。先猜答案，再看算式。")
+`<div class="lab"><div class="seg" id="limPick">${Object.entries(limits).map(([k,l])=>`<button data-v="${k}">${l.t}</button>`).join("")}</div><div id="limOut" aria-live="polite"></div></div>`
+sec("加法、乘法與取捨")
+`<div class="grid">
  <div class="card"><h3><span class="key">加</span>分類</h3><p>情況之間不會同時發生，各算各的再相加。</p><div class="say">從 3 件上衣或 2 件洋裝中挑一件穿，3 ＋ 2 ＝ 5 種。</div></div>
  <div class="card"><h3><span class="key">乘</span>分步</h3><p>一件事要做完好幾步才算完成，每步相乘。</p><div class="say">3 件上衣搭 4 條褲子，3 × 4 ＝ 12 種。</div></div>
  <div class="card"><h3><span class="key">扣</span>取捨</h3><p>兩種情況會重疊，相加後扣掉重疊的一次。</p><div class="say">1～30 中 2 或 3 的倍數：15 ＋ 10 − 5 ＝ 20 個。</div></div>
</div>`
+sec("看到「至少」，先想相反")
+card("","6 男 4 女選 3 人，至少 1 名女生，有幾種選法？",
  `<div class="pair"><div class="bad"><span class="i">✕</span>先挑 1 女，再從剩下 9 人挑 2 人：4 × 36 ＝ 144</div><div class="good"><span class="i">✓</span>全部減掉全是男生：120 − 20 ＝ 100</div></div>`
  +think("144 多算了什麼？",`<p>假設選到小美、小華兩名女生和阿明。先挑小美再補小華，與先挑小華再補小美，被算成兩種，其實是同一組人。</p>`))
+sec("數字題：先填最挑剔的位置")
+card("","用 0、1、2、3、4 組成沒有重複數字的三位數，有幾個？偶數有幾個？",
  `<p><b>全部：</b>百位不能是 0，有 4 種；十位從剩下 4 個挑；個位剩 3 個。4 × 4 × 3 ＝ 48 個。</p>
  <p><b>偶數：</b>個位和百位都有限制，而且 0 會影響百位，所以依個位分類。</p>`
  +list(["個位是 0：百位 4 種、十位 3 種，共 12 個","個位是 2 或 4：個位 2 種、百位 3 種（不能 0）、十位 3 種，共 18 個"])
  +eq("12 ＋ 18","＝",ans("30")))
+sec("走捷徑，也是排一列")
+card("","棋盤街道向右 4 格、向上 3 格，走捷徑有幾種走法？",
  match("1234567",["→","→","→","→","↑","↑","↑"],"每一種走法，就是 4 個 → 和 3 個 ↑ 排一列。")+eq(fr("7!","4! 3!"),"＝",ans("35")))
+sec("二項式展開，也是配對",`(x ＋ y)<sup>n</sup> 就是 n 個括號，每個括號出一個 x 或 y。點三角形裡的數字看它在數什麼。`)
+`<div class="lab"><div class="pascal" id="pas"></div><div id="pasOut" aria-live="polite"></div></div>`;

function initLimit(){
  const all=perms([..."甲乙丙丁戊"]);
  const draw=k=>{
    document.querySelectorAll("#limPick button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===k));
    const l=limits[k],hit=all.filter(l.f).length;
    $("#limOut").innerHTML=think("看答案與算法",`${eq(l.e[0],"＝",ans(hit),"種")}<p>${l.d}</p>`)
      +`<div class="perms">${all.map(p=>`<span${l.f(p)?' class="hit"':""}>${p.join("")}</span>`).join("")}</div>`;
  };
  $("#limPick").onclick=e=>{const b=e.target.closest("button");if(b)draw(b.dataset.v);};
  draw("adj");
  const pow=(x,n)=>n===0?"":n===1?x:`${x}<sup>${n}</sup>`;
  const pas=(n,k)=>{
    $("#pas").innerHTML=Array.from({length:7},(_,r)=>`<div>${Array.from({length:r+1},(_,c)=>`<button data-n="${r}" data-k="${c}" class="${r===n?"row":""}${r===n&&c===k?" on":""}" aria-label="第 ${r} 列第 ${c} 項，${comb(r,c)}">${comb(r,c)}</button>`).join("")}</div>`).join("");
    $("#pasOut").innerHTML=n===0?`<p>(x ＋ y) 的 0 次方是 1。往下點點看。</p>`
      :eq(`${pow("x",n-k)}${pow("y",k)} 的係數`,"＝",C(n,k),"＝",ans(comb(n,k)))
      +`<p>${n} 個括號裡，挑 ${k} 個出 y，其餘 ${n-k} 個出 x。</p><p>(x ＋ y)<sup>${n}</sup> ＝ ${Array.from({length:n+1},(_,c)=>`${comb(n,c)>1?comb(n,c):""}${pow("x",n-c)}${pow("y",c)}`).join(" ＋ ")}</p>`;
  };
  $("#pas").onclick=e=>{const b=e.target.closest("button");if(b){const n=+b.dataset.n,k=+b.dataset.k;pas(n,k);$(`#pas [data-n="${n}"][data-k="${k}"]`).focus();}};
  pas(5,2);
}

/* ===== 題目元件 ===== */
/* {tag, q, o:選項, a:正解索引, why:解說, hint:提示, trap:{索引:為什麼會選錯}, back:分頁} */
const tabName={match:"一對一配對",divide:"除掉沒差別",group:"分組分堆",limit:"限制條件"};
const quizHTML=(set,id)=>set.map((q,i)=>`<div class="quiz" data-set="${id}" data-i="${i}"><span class="qno">${q.tag}</span><p class="ask">${q.q}</p>
  ${q.hint?think("給我提示",`<p>${q.hint}</p>`):""}
  <div class="opts">${q.o.map((o,j)=>`<button data-j="${j}">${o}</button>`).join("")}</div><div class="fbk" aria-live="polite"></div></div>`).join("");
function initQuiz(root,set,done){
  root.addEventListener("click",e=>{
    const b=e.target.closest(".opts button");if(!b||b.disabled)return;
    const box=b.closest(".quiz"),q=set[+box.dataset.i],j=+b.dataset.j,ok=j===q.a;
    box.querySelectorAll(".opts button").forEach((x,k)=>{x.disabled=true;if(k===q.a)x.classList.add("right");else if(k===j)x.classList.add("wrong");});
    box.querySelector(".fbk").innerHTML=`<div class="fb"><p><strong>${ok?"✓ 答對了":"✕ 再想一下"}</strong></p>
      ${!ok&&q.trap&&q.trap[j]?`<p class="trap">${q.trap[j]}</p>`:""}<p>${q.why}</p><p>對應觀念：${go(q.back,tabName[q.back])}</p></div>`;
    if(done)done(+box.dataset.i,ok);
  });
}

/* ===== 5 歷屆真題（題意為改寫） ===== */
const exams=[
 {tag:"111 學年度 單選 1",q:"冰淇淋店想讓「任選兩球不同口味」的組合超過 100 種，準備了剛好夠用的最少口味數 n。顧客從 n 種口味選兩球，可以選同一種，有幾種選法？",
  o:["101","105","115","120","225"],a:3,back:"divide",
  hint:"先求 n：兩球不分先後，用 C。再把「同口味」和「不同口味」分開算。",
  trap:{1:"105 只算了不同口味，漏掉兩球同口味。",4:"15 × 15 把「先香草後草莓」和「先草莓後香草」當成不同。"},
  why:`${C(14,2)} ＝ 91 不夠，${C(15,2)} ＝ 105 才超過 100，所以 n ＝ 15。不同口味 105 種，同口味 15 種，共 120 種。`},
 {tag:"112 學年度 單選 4",q:"用 1～9 各一次排成九位數，前 5 位由左到右越來越大，後 5 位由左到右越來越小，有幾個這樣的數？",
  o:[fr("8!","4! 4!"),fr("8!","5! 3!"),fr("9!","5! 4!"),fr("8!","5!"),fr("9!","5!")],a:0,back:"divide",
  hint:"第 5 位同時是前半的最後一個、後半的第一個，它一定是哪個數字？",
  trap:{2:"9 一定在正中間，沒有選擇，只剩 8 個數字要分配。"},
  why:`正中間一定是 9。剩下 8 個數字挑 4 個放左邊，大小順序已經固定，只有一種排法；右邊也是。所以是 ${C(8,4)} ＝ 8! ÷ (4! 4!) ＝ 70。順序固定，就等於對調不算新的。`},
 {tag:"113 學年度 單選 5",q:"把 1～50 平分成甲、乙兩組，各 25 個數，甲組的中位數比乙組的中位數小 1，有幾種分法？",
  o:[C(50,25),C(48,24),C(24,12),`(${C(24,12)})<sup>2</sup>`,`${C(48,24)} × ${C(24,12)}`],a:3,back:"group",
  hint:"25 個數的中位數是第 13 個，各組都有 12 個比它小。兩個中位數相鄰，比它們小的總共幾個？",
  trap:{1:"從其餘 48 個隨便挑 24 個，沒有保證兩邊各 12 個，中位數就會跑掉。",2:"只分了較小的那一半，較大的 24 個數也要分。"},
  why:`比兩個中位數小的共 12 ＋ 12 ＝ 24 個，所以中位數是 25 和 26。1～24 挑 12 個給甲，27～50 也挑 12 個給甲，兩步相乘，得 (${C(24,12)})<sup>2</sup>。`},
 {tag:"114 學年度 單選 3",q:"音樂會有鋼琴 5 首、小提琴 4 首、歌唱 3 首，曲目都不同。同類要排在一起，而且歌唱要在鋼琴之後或小提琴之後，有幾種排法？",
  o:["5! 4! 3!","2 × 5! 4! 3!","3 × 5! 4! 3!","4 × 5! 4! 3!","6 × 5! 4! 3!"],a:3,back:"limit",
  hint:"三類各綁成一包。「或」只要滿足一個就好，反過來想，什麼順序不行？",
  trap:{1:"2 種是歌唱排最後，那是「在鋼琴之後<b>且</b>在小提琴之後」。題目是「或」。",4:"6 種是三包任意排，還沒扣掉歌唱排第一。"},
  why:`三包任意排有 3! ＝ 6 種，只有歌唱排第一不行，那有 2 種，剩 4 種。各包裡面再排 5!、4!、3!。大考中心統計的答對率是 60%。`},
 {tag:"115 學年度 單選 4",q:"遊戲有 6 種基本材料、10 種進階材料，任選 3 種不同材料合成。三種都是基本，只會得到同一種草藥；兩種基本加一種進階，得到的食物只由進階材料決定；其他組合各得到不同的藥水。總共能合成幾種道具？",
  o:["256","370","401","455","560"],a:2,back:"limit",
  hint:"數的是「道具」有幾種，不是「選材料」有幾種。分三類，第三類用全部去扣。",
  trap:{4:"560 是選材料的方法數，但很多種選法會做出同一個道具。"},
  why:`草藥 1 種，食物 10 種。藥水用扣的：${C(16,3)} − ${C(6,3)} − ${C(6,2)} × 10 ＝ 560 − 20 − 150 ＝ 390。合計 1 ＋ 10 ＋ 390 ＝ 401。`}
];
const renderExam=()=>hero("111～115 學年度學測數A","每年單選都有一題純計數","新制五年，單選題都出現一題不牽涉機率的計數題，每題 5 分。題意已改寫，數字與選項照原題。",["讀懂在數什麼","→","找基準","→","乘或除"])
+sec("先看五年考了什麼")
+`<div class="scroll"><table class="table"><tr><th>年度</th><th>情境</th><th>關鍵一步</th></tr>
<tr><td>111</td><td>冰淇淋口味</td><td>分成同口味與不同口味</td></tr>
<tr><td>112</td><td>先增後減的九位數</td><td>順序固定，就只剩挑誰在左邊</td></tr>
<tr><td>113</td><td>中位數差 1</td><td>由中位數定出兩邊各幾個</td></tr>
<tr><td>114</td><td>音樂會曲目</td><td>綁成一包，「或」用反面扣</td></tr>
<tr><td>115</td><td>遊戲合成道具</td><td>分三類，第三類用全部扣</td></tr></table></div>
<div class="tip">五題都不需要罕見公式，難在<b>把敘述翻成「誰和誰配對」</b>。計數也會藏在機率題裡，例如 112 學年度單選 6 從 7 個頂點取 2 個，分母就是 ${C(7,2)} ＝ 21。</div>`
+sec("自己做一次","點選項就會看到解說。卡住先開提示。")+quizHTML(exams,"exam")
+`<p class="cap">完整題目與官方答案以<a href="https://www.ceec.edu.tw/">大考中心</a>公布為準。</p>`;
const initExam=()=>initQuiz($("#exam"),exams);

/* ===== 6 練習 ===== */
const drills=[
 {tag:"1　暖身",q:"4 個人各點一種飲料，共 6 種可選，可以重複，有幾種點法？",o:["24","360","1296","4096"],a:2,back:"match",
  trap:{0:"6 × 4 只選了兩次：挑一個人、挑一種飲料。",1:"6 × 5 × 4 × 3 是不能重複的情況。",3:"4<sup>6</sup> 是讓飲料挑人，但做選擇的是人。"},why:"人做選擇，選 4 次，每次 6 種：6<sup>4</sup> ＝ 1296。"},
 {tag:"2　暖身",q:"5 個空位，3 個人去坐，有幾種坐法？",o:["10","15","60","125"],a:2,back:"divide",
  trap:{0:`${C(5,3)} 只挑了哪 3 個位子，還沒決定誰坐哪裡。`,1:"5 × 3 只選了兩次。",3:"5<sup>3</sup> 允許兩人坐同一個位子。"},why:"補上 2 個「沒人」，和 5 個位子配對：5! ÷ 2! ＝ 60。"},
 {tag:"3　暖身",q:"BANANA 六個字母重新排列，共有幾種排法？",o:["60","120","360","720"],a:0,back:"divide",
  trap:{1:"只除了三個 A，兩個 N 對調也沒差別。",2:"只除了兩個 N，三個 A 對調也沒差別。",3:"相同的字母對調看不出差別，還要除。"},why:"三個 A、兩個 N：6! ÷ (3! 2!) ＝ 60。"},
 {tag:"4　暖身",q:"9 人中選 4 人當值日生，工作都一樣，有幾種選法？",o:["36","126","3024","6561"],a:1,back:"divide",
  trap:{0:"9 × 4 只選了兩次。",2:"3024 是 4 個職位都不同時的算法，這裡工作一樣。",3:"9<sup>4</sup> 允許同一人被選好幾次。"},why:`9! ÷ (4! 5!) ＝ ${C(9,4)} ＝ 126。`},
 {tag:"5　分堆",q:"6 本不同的書，平分成三堆，每堆 2 本，有幾種分法？",o:["15","45","90","720"],a:0,back:"group",
  trap:{1:"三堆都一樣大，要除 3!，不是 2!。",2:"90 是分給甲、乙、丙的算法，三堆沒有名字，還要除。",3:"每堆裡面的順序也沒差別。"},why:"6! ÷ (2! 2! 2!) ＝ 90，三堆互換沒差別，再除以 3!，得 15。"},
 {tag:"6　分給人",q:"6 本不同的書，平分給甲、乙、丙，每人 2 本，有幾種分法？",o:["15","90","540","720"],a:1,back:"group",
  trap:{0:"15 是只分堆。這裡給的是三個不同的人。",2:"每人都是 2 本，沒有「誰拿幾本」要決定，不用再乘 3!。",3:"同一人手上的兩本，先拿後拿沒差別。"},why:"就是基準二：6! ÷ (2! 2! 2!) ＝ 90。"},
 {tag:"7　分給人",q:"7 顆不同的球分給甲、乙、丙，一人 3 顆、兩人各 2 顆，有幾種分法？",o:["105","210","630","1260"],a:2,back:"group",
  trap:{0:"105 是只分成三堆。",1:"210 已經指定了誰拿 3 顆，但題目沒說。",3:"乘 3! 太多了，拿 2 顆的有兩人，只要乘 3! ÷ 2!。"},why:"7! ÷ (3! 2! 2!) ＝ 210，再決定誰拿 3 顆，乘 3，得 630。"},
 {tag:"8　限制",q:"6 人排一列，甲、乙、丙三人要相鄰，有幾種排法？",o:["24","72","144","720"],a:2,back:"limit",
  trap:{0:"三人綁成一包後，包裡面還可以換位置。",1:"三人內部排列是 3! ＝ 6，不是 3。",3:"720 是沒有任何限制。"},why:"一包加上其他 3 人排 4!，包裡面 3!：24 × 6 ＝ 144。"},
 {tag:"9　限制",q:"6 人排一列，甲、乙不相鄰，有幾種排法？",o:["240","360","480","720"],a:2,back:"limit",
  trap:{0:"240 是甲乙相鄰，正好是要扣掉的。",1:"除以 2 是「甲在乙左邊」這種順序固定的題目。",3:"720 是沒有任何限制。"},why:"其他 4 人先排 4!，5 個空隙放甲乙 5 × 4：24 × 20 ＝ 480。也等於 720 − 240。"},
 {tag:"10　至少",q:"5 男 4 女選 4 人，至少 1 名女生，有幾種選法？",o:["5","121","126","224"],a:1,back:"limit",
  trap:{0:"5 是全部都男生，是要扣掉的。",2:"126 是沒有限制的選法。",3:"先挑 1 女再補 3 人，同一組人會重複算。"},why:`全部 ${C(9,4)} ＝ 126，扣掉全是男生的 ${C(5,4)} ＝ 5，得 121。`},
 {tag:"11　綜合",q:"用 0、1、2、3、4、5 組成沒有重複數字的三位數，偶數有幾個？",o:["32","52","60","100"],a:1,back:"limit",
  trap:{0:"漏了個位是 0 的情況。",2:"個位選完後直接算 5 × 4，把百位是 0 的也算進去了。",3:"100 是所有三位數，還沒限制偶數。"},why:"個位 0：5 × 4 ＝ 20。個位 2 或 4：百位不能 0，2 × 4 × 4 ＝ 32。合計 52。"},
 {tag:"12　綜合",q:"(x ＋ 2)<sup>5</sup> 展開後，x<sup>3</sup> 的係數是多少？",o:["10","20","40","80"],a:2,back:"limit",
  trap:{0:"忘了 2 也要乘進去。",1:"兩個括號都出 2，要乘 2<sup>2</sup>，不是乘 2。",3:"出 2 的是 2 個括號，不是 3 個。"},why:`5 個括號挑 2 個出 2，其餘出 x：${C(5,2)} × 2<sup>2</sup> ＝ 40。`}
];
const renderDrill=()=>hero("12 題，由淺入深","答錯時，看清楚錯在哪","每個錯的選項都對應一種常見的想法。答錯不用急著重來，先讀那句說明，比記住答案有用。",null)
+quizHTML(drills,"drill")+`<div class="score" id="score" aria-live="polite"></div>`;
function initDrill(){
  let res={};
  const draw=()=>{
    const k=Object.keys(res).length,r=Object.values(res).filter(Boolean).length;
    const weak=[...new Set(Object.entries(res).filter(([,v])=>!v).map(([i])=>drills[i].back))];
    $("#score").innerHTML=`<span>已作答 ${k}／${drills.length}，答對 ${r} 題</span>${k===drills.length?`<span>${weak.length?"建議回去看："+weak.map(w=>tabName[w]).join("、"):"全部答對"}</span>`:""}${k?`<button id="again">重新作答</button>`:""}`;
  };
  initQuiz($("#drill"),drills,(i,ok)=>{res[i]=ok;draw();});
  $("#score").addEventListener("click",e=>{
    if(e.target.id!=="again")return;
    res={};document.querySelectorAll("#drill .quiz").forEach(q=>{q.querySelectorAll(".opts button").forEach(b=>{b.disabled=false;b.className="";});q.querySelector(".fbk").innerHTML="";});
    draw();window.scrollTo({top:0});
  });
  draw();
}

/* ===== 7 總整理 ===== */
const renderRecap=()=>hero("考前看這頁","四個問題走完一題","不用先判斷這題是 P 還是 C，照順序問自己四件事。",["配對","→","除掉","→","比基準","→","看條件"])
+sec("解題順序")
+`<div class="timeline">${[
 ["誰和誰配對？","人和球、球和位置、括號和 x／y。數量不同就用 ✕ 補齊。"],
 ["哪些對調沒差別？","相同的球、同一人手上的球、沒取到的球。有幾個一樣，就除以幾!。"],
 ["和基準差在哪？","沒有名字就再除；有名字但沒說誰拿幾個，就再乘。"],
 ["有沒有額外條件？","相鄰綁一包，不相鄰插空隙，至少和「不能」先想相反。"]
].map(([h,b],i)=>`<div class="day"><div class="d">${i+1}</div><div class="body"><h3>${h}</h3><p>${b}</p></div></div>`).join("")}</div>`
+sec("速查表")
+`<div class="scroll"><table class="table"><tr><th>題型</th><th>算法</th><th>例子</th></tr>
<tr><td>可重複選</td><td>n<sup>r</sup></td><td>4 人各點 6 種飲料：6<sup>4</sup> ＝ 1296</td></tr>
<tr><td>全部排一列</td><td>n!</td><td>5 人排一列：120</td></tr>
<tr><td>取出再排</td><td>${P("n","r")} ＝ ${fr("n!","(n − r)!")}</td><td>8 球取 5 排列：6720</td></tr>
<tr><td>只取不排</td><td>${C("n","r")} ＝ ${fr("n!","r! (n − r)!")}</td><td>8 球取 5：56</td></tr>
<tr><td>有相同物</td><td>n! 除以各組相同物的階乘</td><td>5 紅 3 白排一列：56</td></tr>
<tr><td>指定誰拿幾個</td><td>n! 除以每人數量的階乘</td><td>3、3、2 給甲乙丙：560</td></tr>
<tr><td>只分堆</td><td>上一列，再除以同數量堆數的階乘</td><td>3、3、2 分三堆：280</td></tr>
<tr><td>相鄰</td><td>綁成一包，再乘包內排法</td><td>5 人、甲乙相鄰：48</td></tr>
<tr><td>不相鄰</td><td>先排其他人，再插空隙</td><td>5 人、甲乙不相鄰：72</td></tr>
<tr><td>二項式展開</td><td>x<sup>n−r</sup>y<sup>r</sup> 的係數是 ${C("n","r")}</td><td>(x ＋ y)<sup>5</sup> 中 x<sup>3</sup>y<sup>2</sup>：10</td></tr></table></div>`
+sec("學測數A 考到哪裡")
+`<div class="grid two">
  <div class="card"><h3>範圍內</h3><p>十年級課綱條目 D-10-3「有系統的計數」列出：</p>${list(["有系統的窮舉、樹狀圖","加法原理、乘法原理、取捨原理","直線排列與組合","備註寫明要包含二項式展開"])}</div>
  <div class="card"><h3>條目沒列出</h3><p>環狀排列、重複組合（H）不在這個條目的文字裡。坊間題本常見，但準備學測數A 時，先把左邊的練熟。</p><p>下一個條目 D-10-4 是古典機率與期望值，計數就是用來算它的分子和分母。</p></div>
</div>`
+sec("資料來源")
+`<div class="card">${list([
 `教學脈絡與 14 題：有熊老師〈<a href="https://tpdjdje0525.medium.com/%E6%8E%92%E5%88%97%E7%B5%84%E5%90%88-%E5%85%A5%E9%96%80-%E5%88%B0-%E9%80%B2%E9%9A%8E-1da13dfbd8fa">排列組合 入門到進階</a>〉`,
 `課綱條目：大考中心《分科測驗數學考科考試說明》附表中的十年級必修部分`,
 `111、112 學年度題目：<a href="https://top1tutorinasia.com/115a-college-entrance-exam-math">巫老師高中數學家教</a>的歷屆詳解`,
 `113、115 學年度題目：翰林學測精彩解析（<a href="https://public.ehanlin.com.tw/pre-exam/gsat/113%E7%BF%B0%E6%9E%97%E5%AD%B8%E6%B8%AC%E7%B2%BE%E5%BD%A9%E8%A7%A3%E6%9E%90-%E6%95%B8%E5%AD%B8A%E8%80%83%E7%A7%91.pdf">113</a>、<a href="https://public.ehanlin.com.tw/pre-exam/gsat/115%E7%BF%B0%E6%9E%97%E5%AD%B8%E6%B8%AC%E7%B2%BE%E5%BD%A9%E8%A7%A3%E6%9E%90-%E6%95%B8A.pdf">115</a>）`,
 `114 學年度題目：<a href="https://fanfly.me/exam/gsat-math2025a/">FanFly’s Base</a>；答對率：<a href="https://math.ntnu.edu.tw/~li/108/114A.html">臺師大數學系網頁</a>`
])}
<p class="cap">對照原文圖片時請留意兩處筆誤，本頁已更正：第 9 題法 2 的最後一項應為 ${C(2,2)}（原圖寫 ${C(3,2)}）；第 11 題的分母應為 3! 3! 2!（原圖寫 3! 2! 2!）。</p></div>`;

/* ===== 分頁切換 ===== */
const renderers={match:[renderMatch,initMatch],divide:[renderDivide,initDivide],group:[renderGroup,initGroup],limit:[renderLimit,initLimit],exam:[renderExam,initExam],drill:[renderDrill,initDrill],recap:[renderRecap]};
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

/* ===== 明亮／暗色 ===== */
(function(){
  const root=document.documentElement,mq=window.matchMedia("(prefers-color-scheme: dark)");
  const btns=document.querySelectorAll("[data-theme-btn]");
  const current=()=>root.getAttribute("data-theme")||(mq.matches?"dark":"light");
  const mark=()=>btns.forEach(b=>b.classList.toggle("on",b.dataset.themeBtn===current()));
  btns.forEach(b=>b.addEventListener("click",()=>{
    root.setAttribute("data-theme",b.dataset.themeBtn);
    try{localStorage.setItem("pc-theme",b.dataset.themeBtn);}catch(e){}
    mark();
  }));
  mq.addEventListener("change",mark);
  mark();
})();

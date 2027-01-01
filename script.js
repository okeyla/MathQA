(function(){
  var root=document.documentElement;
  function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function load(k){try{return localStorage.getItem(k)}catch(e){return null}}

  /* ===== 日期總表＋題目列表 ===== */
  // 三層：題目總表（所有日期，表格）→ 某天的題目列表（主題色塊）→ 單一題目。
  // 網址：#all（或沒有 #）是總表，#MMDD 是當天列表，#MMDD-n 是第 n 題。
  var days=[].slice.call(document.querySelectorAll('.day'));
  var main=document.getElementById('main');
  var crumbs=document.getElementById('dateTabs');
  crumbs.className='crumbs';
  var tones=[[6,35],[20,60],[36,85],[52,100]]; // 主題色塊：[底色濃度%, 邊條濃度%]
  var splitTitle=function(day){
    var t=day.dataset.title||day.dataset.date,m=/^(\S+)\s+(.*)$/.exec(t);
    return {d:m?m[1]:day.dataset.date,topic:m?m[2]:t,full:t};
  };

  days.forEach(function(day){
    var date=day.dataset.date;
    var qs=[].slice.call(day.querySelectorAll('.q'));
    var holder=day.querySelector('.q-tabs');

    // 當天的題目列表：相鄰、同主題（data-group）的題目放在同一個色塊
    var list=document.createElement('div');
    list.className='q-groups';
    var gs=[],ol=null;
    qs.forEach(function(q,i){
      var g=q.dataset.group||'';
      if(!ol||g!==gs[gs.length-1].name){
        var t=tones[gs.length%tones.length];
        var box=document.createElement('section');
        box.className='q-group';
        box.style.setProperty('--mix',t[0]+'%');box.style.setProperty('--edge',t[1]+'%');
        if(g)box.innerHTML='<div class="q-group-h"><span class="q-group-name">'+g+'</span><span class="q-group-range"></span></div>';
        ol=document.createElement('ol');ol.className='q-list';
        box.appendChild(ol);list.appendChild(box);
        gs.push({name:g,box:box,from:i,to:i,tone:t});
      }
      var G=gs[gs.length-1];G.to=i;q._g=G;
      var li=document.createElement('li');
      var a=document.createElement('a');
      a.href='#'+date+'-'+(i+1);
      var h3=q.querySelector('.card h3');
      var tags=[].map.call(q.querySelectorAll('.card .q-meta .tag'),function(t){return '<span class="tag">'+t.textContent+'</span>'}).join('');
      a.innerHTML='<span class="q-no">'+(i+1)+'</span><span class="q-main"><span class="q-name">'+q.dataset.q+'</span>'+
        (h3?'<span class="q-sub">'+h3.innerHTML+'</span>':'')+(tags?'<span class="q-tags">'+tags+'</span>':'')+'</span><span class="q-go">›</span>';
      a.onclick=function(e){e.preventDefault();go(a.getAttribute('href'))};
      li.appendChild(a);ol.appendChild(li);
    });
    gs.forEach(function(G){
      var r=G.box.querySelector('.q-group-range');
      if(r)r.textContent=G.from===G.to?'第 '+(G.from+1)+' 題':'第 '+(G.from+1)+'–'+(G.to+1)+' 題';
    });

    // 題目頁上方的導覽列
    var nav=document.createElement('div');
    nav.className='q-nav';
    nav.innerHTML='<button type="button" class="nav-back">← 題目列表</button>'+
      '<span class="nav-pos"></span>'+
      '<button type="button" class="nav-prev">‹ 上一題</button>'+
      '<button type="button" class="nav-next">下一題 ›</button>'+
      '<button type="button" class="toggle-all"></button>';
    var tg=nav.querySelector('.toggle-all');
    var setLabel=function(){
      var cur=day.querySelector('.q:not([hidden])');if(!cur)return;
      var all=cur.querySelectorAll('details.step'),open=cur.querySelectorAll('details.step[open]');
      tg.hidden=!all.length;
      tg.textContent=all.length&&open.length===all.length?'全部收起':'全部展開';
    };
    tg.onclick=function(){
      var cur=day.querySelector('.q:not([hidden])');if(!cur)return;
      var expand=tg.textContent==='全部展開';
      cur.querySelectorAll('details.step').forEach(function(d){d.open=expand});
      setLabel();
    };
    day.querySelectorAll('details.step').forEach(function(d){d.addEventListener('toggle',setLabel)});
    nav.querySelector('.nav-back').onclick=function(){go('#'+date)};

    // 當天列表上方的「回總表」
    var back=document.createElement('button');
    back.type='button';back.className='day-back';back.textContent='← 全部日期';
    back.onclick=function(){go('#all')};
    day.insertBefore(back,day.firstChild);

    day._setLabel=setLabel;day._list=list;day._nav=nav;day._qs=qs;day._groups=gs;day._back=back;
    holder.replaceWith(list);
    list.parentNode.insertBefore(nav,list.nextSibling);
  });

  // 題目總表（最新的日期在最上面）
  var hero=document.getElementById('hero');
  var home=document.createElement('section');
  home.className='home';
  var total=0,rows=days.slice().reverse().map(function(day){
    var st=splitTitle(day),n=day._qs.length;total+=n;
    var chips=day._groups.filter(function(G){return G.name}).map(function(G){
      return '<span class="g-chip" style="--mix:'+G.tone[0]+'%;--edge:'+G.tone[1]+'%">'+G.name+'</span>'}).join('');
    return '<tr data-date="'+day.dataset.date+'" tabindex="0"><td class="d-date"><a href="#'+day.dataset.date+'">'+st.d+'</a></td>'+
      '<td class="d-topic">'+st.topic+'</td><td class="d-n">'+n+'</td><td class="d-groups">'+chips+'</td></tr>';
  });
  home.innerHTML='<div class="home-head"><h2>題目總表</h2>'+
    '<p class="muted">共 '+days.length+' 天、'+total+' 題，最新的在最上面。點一列進入當天的題目。</p>'+
    '<input type="search" class="home-search" placeholder="搜尋主題，例如：機率、三角、柯西" aria-label="搜尋主題"></div>'+
    '<div class="tbl-wrap"><table class="day-table"><thead><tr><th>日期</th><th>主題</th><th>題數</th><th>分類</th></tr></thead>'+
    '<tbody>'+rows.join('')+'</tbody></table></div><p class="muted small home-empty" hidden>找不到符合的主題。</p>';
  main.insertBefore(home,hero.nextSibling);
  home.appendChild(document.getElementById('guides')); // 延伸教學跟著總表一起顯示、隱藏
  home.querySelectorAll('tbody tr').forEach(function(tr){
    var open=function(e){if(e)e.preventDefault();go('#'+tr.dataset.date)};
    tr.addEventListener('click',open);
    tr.addEventListener('keydown',function(e){if(e.key==='Enter')open(e)});
  });
  var search=home.querySelector('.home-search');
  search.addEventListener('input',function(){
    var k=search.value.trim().toLowerCase(),shown=0;
    home.querySelectorAll('tbody tr').forEach(function(tr){
      var day=days.filter(function(d){return d.dataset.date===tr.dataset.date})[0];
      var hay=(tr.textContent+' '+day._qs.map(function(q){return q.dataset.q}).join(' ')).toLowerCase();
      tr.hidden=k&&hay.indexOf(k)<0;if(!tr.hidden)shown++;
    });
    home.querySelector('.home-empty').hidden=shown>0;
  });

  // 上方黏頂的路徑列（麵包屑）
  crumbs.addEventListener('click',function(e){
    var a=e.target.closest('a');if(!a)return;e.preventDefault();go(a.getAttribute('href'));
  });

  function go(hash){
    if(location.hash!==hash)history.pushState(null,'',hash);
    route();window.scrollTo({top:0});
  }
  function route(){
    var m=/^#(\w+?)(?:-(\d+))?$/.exec(location.hash);
    var day=m?days.filter(function(d){return d.dataset.date===m[1]})[0]:null;
    var homeLink='<a href="#all">🏠 題目總表</a>';
    if(!day){ // 總表
      home.hidden=false;hero.hidden=false;days.forEach(function(d){d.hidden=true});
      crumbs.innerHTML='<span class="cr-in"><b>🏠 題目總表</b></span>';
      if(location.hash==='#guides')document.getElementById('guides').scrollIntoView();
      return;
    }
    home.hidden=true;hero.hidden=true;
    var date=day.dataset.date,st=splitTitle(day);
    days.forEach(function(d){d.hidden=d!==day});
    var qs=day._qs,n=qs.length;
    var i=m[2]?Math.max(0,Math.min(+m[2]-1,n-1)):-1;
    var head=day.querySelector('.day-head');
    if(i<0){ // 當天列表
      qs.forEach(function(q){q.hidden=true});
      day._list.hidden=false;day._nav.hidden=true;day._back.hidden=false;if(head)head.hidden=false;
      crumbs.innerHTML='<span class="cr-in">'+homeLink+'<i>›</i><b>'+st.full+'</b></span>';
      return;
    }
    qs.forEach(function(q,k){q.hidden=k!==i});
    day._list.hidden=true;day._nav.hidden=false;day._back.hidden=true;if(head)head.hidden=true;
    crumbs.innerHTML='<span class="cr-in">'+homeLink+'<i>›</i><a href="#'+date+'">'+st.full+'</a><i>›</i><b>第 '+(i+1)+' 題</b></span>';
    var nav=day._nav,G=qs[i]._g;
    nav.style.setProperty('--mix',G.tone[0]+'%');nav.style.setProperty('--edge',G.tone[1]+'%');
    nav.querySelector('.nav-pos').innerHTML=(G.name?'<b>'+G.name+'</b>｜':'')+'第 '+(i+1)+' / '+n+' 題';
    var pv=nav.querySelector('.nav-prev'),nx=nav.querySelector('.nav-next');
    pv.disabled=i===0;nx.disabled=i===n-1;
    pv.onclick=function(){go('#'+date+'-'+i)};
    nx.onclick=function(){go('#'+date+'-'+(i+2))};
    day._setLabel();
    window.dispatchEvent(new Event('resize')); // 讓互動圖在顯示後重畫
  }
  window.addEventListener('popstate',route);
  route();

  /* ===== Q1 機率表 ===== */
  var rN=document.getElementById('robotN');
  if(rN){
    var fr=function(num,den){ // 化簡分數
      var g=function(a,b){return b?g(b,a%b):a};var d=g(num,den);
      num/=d;den/=d;return den===1?String(num):num+'/'+den;
    };
    var draw=function(){
      var n=+rN.value;document.getElementById('robotNv').textContent=n;
      // 用整數分子、分母 4^k 精確計算
      var a=1,b=0,c=0,d=0,den=1,rows=[];
      rows.push([0,a,b,c,d,den]);
      for(var k=1;k<=n;k++){
        var na=2*a+b+c, nb=2*b+a+d, nc=2*c+a+d, nd=2*d+b+c;
        a=na;b=nb;c=nc;d=nd;den*=4;rows.push([k,a,b,c,d,den]);
      }
      var h='<thead><tr><th>n</th><th>a<sub>n</sub></th><th>b<sub>n</sub></th><th>c<sub>n</sub></th><th>d<sub>n</sub></th><th>a<sub>n</sub>+d<sub>n</sub></th></tr></thead><tbody>';
      rows.forEach(function(r){
        h+='<tr'+(r[0]===n?' class="hl"':'')+'><td>'+r[0]+'</td><td>'+fr(r[1],r[5])+'</td><td>'+fr(r[2],r[5])+'</td><td>'+fr(r[3],r[5])+'</td><td>'+fr(r[4],r[5])+'</td><td>'+fr(r[1]+r[4],r[5])+'</td></tr>';
      });
      document.getElementById('robotTbl').innerHTML=h+'</tbody>';
    };
    rN.addEventListener('input',draw);draw();
  }


  /* ===== 11/24 小圖：三次函數草圖 ===== */
  var miniFns={
    two:{f:function(x){return x*x*x-3*x},x0:-2.2,x1:2.2,sx:34,sy:12,cx:80,cy:60},
    flat:{f:function(x){return x*x*x},x0:-1.6,x1:1.6,sx:45,sy:12,cx:80,cy:60},
    mono:{f:function(x){return x*x*x+x},x0:-1.4,x1:1.4,sx:52,sy:12,cx:80,cy:60},
    hike:{f:function(x){return x*x*x-3*x},x0:-2.15,x1:2.15,sx:62,sy:18,cx:150,cy:100},
    x3m3x:{f:function(x){return x*x*x-3*x},x0:-2.25,x1:2.25,sx:60,sy:20,cx:150,cy:110}
  };
  document.querySelectorAll('[data-fn]').forEach(function(el){
    var cfg=miniFns[el.dataset.fn];if(!cfg)return;
    var line=el.tagName.toLowerCase()==='polyline'?el:el.querySelector('polyline');
    var pts=[];
    for(var i=0;i<=80;i++){var x=cfg.x0+(cfg.x1-cfg.x0)*i/80;pts.push((cfg.cx+cfg.sx*x).toFixed(1)+','+(cfg.cy-cfg.sy*cfg.f(x)).toFixed(1));}
    line.setAttribute('points',pts.join(' '));
  });

  /* ===== 11/24 互動：三次函數 ===== */
  var cv=document.getElementById('cubicCv');
  if(cv){
    var ids=['A','B','C','D'],inp={};
    ids.forEach(function(k){inp[k]=document.getElementById('cb'+k)});
    var showD=document.getElementById('cbShowD'),info=document.getElementById('cbInfo');
    var X0=-5,X1=5,Y0=-12,Y1=12;
    var num=function(v){v=Math.round(v*100)/100;if(v===0)v=0;return (v<0?'−':'')+Math.abs(v)};
    var poly=function(cs,pw){ // 係數由高次到低次
      var s='',sup=['','','²','³'];
      cs.forEach(function(c,i){
        var p=pw-i;if(Math.abs(c)<1e-9)return;
        var ac=Math.abs(c),sign=c<0?' − ':' + ';
        if(s==='')sign=c<0?'−':'';
        var coef=(p>0&&Math.abs(ac-1)<1e-9)?'':String(Math.round(ac*100)/100);
        s+=sign+coef+(p>0?'x':'')+(p>1?sup[p]:'');
      });
      return s||'0';
    };
    var col=function(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()};
    var drawCubic=function(){
      var a=+inp.A.value,b=+inp.B.value,c=+inp.C.value,d=+inp.D.value;
      ids.forEach(function(k){document.getElementById('cb'+k+'v').textContent=num(+inp[k].value)});
      var W=cv.clientWidth,H=cv.clientHeight;
      if(!W)return; // 分頁沒顯示時不畫
      var dpr=window.devicePixelRatio||1;
      cv.width=W*dpr;cv.height=H*dpr;var g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
      var px=function(x){return (x-X0)/(X1-X0)*W},py=function(y){return H-(y-Y0)/(Y1-Y0)*H};
      g.clearRect(0,0,W,H);
      g.lineWidth=1;g.strokeStyle=col('--line');
      var x,y;
      for(x=X0;x<=X1;x++){g.beginPath();g.moveTo(px(x),0);g.lineTo(px(x),H);g.stroke();}
      for(y=Y0;y<=Y1;y+=2){g.beginPath();g.moveTo(0,py(y));g.lineTo(W,py(y));g.stroke();}
      g.strokeStyle=col('--muted');g.lineWidth=1.5;
      g.beginPath();g.moveTo(0,py(0));g.lineTo(W,py(0));g.moveTo(px(0),0);g.lineTo(px(0),H);g.stroke();
      g.fillStyle=col('--muted');g.font='12px sans-serif';
      for(x=X0+1;x<X1;x++){if(x)g.fillText(x,px(x)-4,py(0)+14);}
      for(y=Y0+4;y<Y1;y+=4){if(y)g.fillText(y,px(0)+4,py(y)+4);}
      var f=function(x){return ((a*x+b)*x+c)*x+d},fp=function(x){return (3*a*x+2*b)*x+c};
      var curve=function(fn,color,width,dash){
        g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash||[]);g.beginPath();
        for(var i=0;i<=400;i++){var x=X0+(X1-X0)*i/400,y=Math.max(Y0-50,Math.min(Y1+50,fn(x)));if(i)g.lineTo(px(x),py(y));else g.moveTo(px(x),py(y));}
        g.stroke();g.setLineDash([]);
      };
      var dot=function(x,y,color,label){
        g.fillStyle=color;g.beginPath();g.arc(px(x),py(y),6,0,7);g.fill();
        g.font='bold 13px sans-serif';g.fillText(label,px(x)+8,py(y)-8);
      };
      if(a===0){
        curve(f,col('--accent'),3);
        info.innerHTML='<div class="verdict-box warn">a = 0 時就不是三次函數了，請把 a 調成非 0。</div>';return;
      }
      if(showD.checked)curve(fp,col('--muted'),2,[6,5]);
      curve(f,col('--accent'),3);
      var D=b*b-3*a*c,h=-b/(3*a),k=f(h),ext=[];
      if(D>1e-9){
        var r=Math.sqrt(D),x1=(-b-r)/(3*a),x2=(-b+r)/(3*a);
        if(x1>x2){var t=x1;x1=x2;x2=t;}
        ext=[x1,x2];
      }
      // a>0：左邊是極大、右邊是極小；a<0 相反
      ext.forEach(function(x,i){dot(x,f(x),col('--ok'),((a>0)===(i===0))?'極大':'極小')});
      dot(h,k,col('--miss'),'反曲點');
      var html='';
      html+='<div class="row"><span class="k">f(x)</span><b>'+poly([a,b,c,d],3)+'</b></div>';
      html+='<div class="row"><span class="k">f′(x)（斜率）</span><b>'+poly([3*a,2*b,c],2)+'</b></div>';
      html+='<div class="row"><span class="k">b² − 3ac</span><b>('+num(b)+')² − 3·('+num(a)+')·('+num(c)+') = '+num(D)+'</b></div>';
      html+='<div class="row"><span class="k">反曲點</span><b>x = −b/(3a) = '+num(h)+'，坐標 ('+num(h)+', '+num(k)+')</b></div>';
      var dir=a>0?'往上':'往下',v;
      if(D>1e-9){
        html+='<div class="row"><span class="k">f′(x)=0 的根</span><b>x = '+num(ext[0])+'、'+num(ext[1])+'（兩相異實根）</b></div>';
        html+='<div class="row"><span class="k">極值</span><b>f('+num(ext[0])+') = '+num(f(ext[0]))+'，f('+num(ext[1])+') = '+num(f(ext[1]))+'</b></div>';
        v=a>0?'b² − 3ac > 0：兩個彎，圖形 上 → 下 → 上，有極大值、極小值':'b² − 3ac > 0：兩個彎，圖形 下 → 上 → 下，有極小值、極大值';
      }else if(Math.abs(D)<=1e-9){
        html+='<div class="row"><span class="k">f′(x)=0 的根</span><b>x = '+num(h)+'（重根）</b></div>';
        v='b² − 3ac = 0：一路'+dir+'，只在反曲點躺平一下（平台），沒有極值';
      }else{
        html+='<div class="row"><span class="k">f′(x)=0 的根</span><b>沒有實根</b></div>';
        v='b² − 3ac < 0：一路'+dir+'，沒有彎，沒有極值';
      }
      info.innerHTML=html+'<div class="verdict-box">'+v+'</div>';
    };
    ids.forEach(function(k){inp[k].addEventListener('input',drawCubic)});
    showD.addEventListener('change',drawCubic);
    document.querySelectorAll('[data-preset]').forEach(function(bt){
      bt.addEventListener('click',function(){
        var v=bt.dataset.preset.split(',');ids.forEach(function(k,i){inp[k].value=v[i]});drawCubic();
      });
    });
    window.addEventListener('resize',drawCubic);
    new MutationObserver(drawCubic).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    if(window.matchMedia)window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',drawCubic);
    // 分頁切換後才有寬度，切換時重畫
    document.querySelectorAll('.q-tab,.date-tab').forEach(function(t){t.addEventListener('click',function(){setTimeout(drawCubic,0)})});
    drawCubic();
  }


  /* ===== 11/24 三角與算幾：互動圖解 ===== */
  var D2R=Math.PI/180;
  var r3=function(v){return (Math.round(v*1000)/1000).toFixed(3)};
  var L=function(x1,y1,x2,y2,cls){return '<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" class="'+cls+'"/>'};
  var T=function(x,y,s,cls,anchor){return '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" class="'+(cls||'fig-s')+'"'+(anchor?' text-anchor="'+anchor+'"':'')+'>'+s+'</text>'};
  var Pg=function(pts,cls){return '<polygon points="'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')+'" class="'+cls+'"/>'};
  var Dot=function(x,y,cls){return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4.5" class="'+(cls||'fig-dot')+'"/>'};
  // 以 (cx,cy) 為圓心、半徑 r，從角度 a0 到 a1（數學角度，逆時針）畫弧
  var Arc=function(cx,cy,r,a0,a1,cls){
    var x0=cx+r*Math.cos(a0*D2R),y0=cy-r*Math.sin(a0*D2R),x1=cx+r*Math.cos(a1*D2R),y1=cy-r*Math.sin(a1*D2R);
    return '<path d="M'+x0.toFixed(1)+','+y0.toFixed(1)+' A'+r+','+r+' 0 '+((a1-a0)>180?1:0)+' 0 '+x1.toFixed(1)+','+y1.toFixed(1)+'" class="'+(cls||'fig-arc-s')+'"/>';
  };
  var wire=function(ids,fn){
    var ok=true;ids.forEach(function(id){if(!document.getElementById(id))ok=false});
    if(!ok)return;
    ids.forEach(function(id){document.getElementById(id).addEventListener('input',fn)});
    fn();
  };

  // ---- 和角公式 ----
  wire(['saA','saB'],function(){
    var a=+document.getElementById('saA').value,b=+document.getElementById('saB').value;
    document.getElementById('saAv').textContent=a+'°';document.getElementById('saBv').textContent=b+'°';
    var S=230,ox=30,oy=270,mx=function(x){return ox+S*x},my=function(y){return oy-S*y};
    var A=[Math.cos(b*D2R)*Math.cos(a*D2R),Math.cos(b*D2R)*Math.sin(a*D2R)];
    var B=[Math.cos((a+b)*D2R),Math.sin((a+b)*D2R)];
    var Ax=mx(A[0]),Ay=my(A[1]),Bx=mx(B[0]),By=my(B[1]);
    var s='';
    s+=L(8,oy,334,oy,'fig-line');
    s+=Pg([[ox,oy],[Ax,Ay],[Ax,oy]],'tri1');
    s+=Pg([[Ax,Ay],[Ax,By],[Bx,By]],'tri2');
    s+=L(Bx,By,Bx,oy,'fig-dash');
    s+=L(ox,oy,Ax,Ay,'fig-line')+L(Ax,Ay,Bx,By,'fig-line');
    s+=L(Ax,oy,Ax,Ay,'seg-ok')+L(Ax,Ay,Ax,By,'seg-ok2')+L(Bx,By,Ax,By,'seg-bad');
    s+=L(ox,oy,Bx,By,'seg-acc');
    s+=Arc(ox,oy,42,0,a)+Arc(ox,oy,60,a,a+b,'fig-arc-s2')+Arc(Ax,Ay,22,90,90+a);
    s+=T(ox+52*Math.cos(a/2*D2R),oy-52*Math.sin(a/2*D2R)+5,'α','fig-s acc-t');
    s+=T(ox+72*Math.cos((a+b/2)*D2R)-4,oy-72*Math.sin((a+b/2)*D2R)+5,'β','fig-s acc-t');
    s+=T(Ax+30*Math.cos((90+a/2)*D2R)-4,Ay-30*Math.sin((90+a/2)*D2R)+4,'α','fig-s acc-t');
    s+=T((ox+Bx)/2-14,(oy+By)/2,'1','fig-s acc-t');
    s+=T((ox+Ax)/2+4,(oy+Ay)/2+18,'cos β','fig-xs');
    s+=T((Ax+Bx)/2-10*Math.cos(a*D2R),(Ay+By)/2+10*Math.sin(a*D2R)+8,'sin β','fig-xs',"end");
    s+=T(Ax+6,(oy+Ay)/2+4,'cosβ·sinα','fig-xs ok-t');
    s+=T(Ax+6,(Ay+By)/2+4,'sinβ·cosα','fig-xs ok2-t');
    s+=T((Ax+Bx)/2,By-7,'sinβ·sinα','fig-xs bad-t','middle');
    s+=T((ox+Ax)/2,oy+17,'cosβ·cosα','fig-xs','middle');
    s+=Dot(ox,oy)+Dot(Ax,Ay)+Dot(Bx,By);
    s+=T(ox-6,oy+18,'O')+T(Ax+6,Ay+16,'A')+T(Bx-9,By+5,'B','fig-s','end');
    document.getElementById('saSvg').innerHTML=s;
    var sa=Math.sin(a*D2R),ca=Math.cos(a*D2R),sb=Math.sin(b*D2R),cb=Math.cos(b*D2R);
    document.getElementById('saInfo').innerHTML=
      '<div class="row"><span class="k">B 的高度</span><b>sin('+(a+b)+'°) = '+r3(Math.sin((a+b)*D2R))+'</b></div>'+
      '<div class="row"><span class="k">兩段相加</span><b>綠 '+r3(cb*sa)+' ＋ 橘 '+r3(sb*ca)+' = '+r3(cb*sa+sb*ca)+' ✔</b></div>'+
      '<div class="row"><span class="k">B 的水平距離</span><b>cos('+(a+b)+'°) = '+r3(Math.cos((a+b)*D2R))+'</b></div>'+
      '<div class="row"><span class="k">走過去再退回</span><b>'+r3(cb*ca)+' − 紅 '+r3(sb*sa)+' = '+r3(cb*ca-sb*sa)+' ✔</b></div>'+
      '<div class="row"><span class="k">對照：錯誤寫法</span><b>sin'+a+'° + sin'+b+'° = '+r3(sa+sb)+' ≠ '+r3(Math.sin((a+b)*D2R))+'</b></div>';
  });

  // ---- 和差化積 ----
  wire(['spA','spB'],function(){
    var A=+document.getElementById('spA').value,B=+document.getElementById('spB').value;
    document.getElementById('spAv').textContent=A+'°';document.getElementById('spBv').textContent=B+'°';
    var R=150,cx=160,cy=190,mx=function(x){return cx+R*x},my=function(y){return cy-R*y};
    var P=[Math.cos(A*D2R),Math.sin(A*D2R)],Q=[Math.cos(B*D2R),Math.sin(B*D2R)];
    var M=[(P[0]+Q[0])/2,(P[1]+Q[1])/2],mid=(A+B)/2,half=(A-B)/2;
    var s='';
    s+=L(4,cy,316,cy,'fig-line')+L(cx,cy,cx,30,'fig-dash');
    s+='<path d="M'+(cx-R)+','+cy+' A'+R+','+R+' 0 0 1 '+(cx+R)+','+cy+'" class="fig-line"/>';
    s+=L(cx,cy,mx(P[0]),my(P[1]),'fig-thin')+L(cx,cy,mx(Q[0]),my(Q[1]),'fig-thin');
    s+=L(cx,cy,mx(Math.cos(mid*D2R)),my(Math.sin(mid*D2R)),'fig-dash');
    s+=L(mx(P[0]),my(P[1]),mx(Q[0]),my(Q[1]),'fig-line');
    s+=L(mx(M[0]),my(M[1]),mx(M[0]),cy,'seg-ok');
    s+=L(cx,cy,mx(M[0]),my(M[1]),'seg-acc');
    if(Math.abs(half)>=4)s+=Arc(cx,cy,34,Math.min(mid,A),Math.max(mid,A));
    s+=Dot(mx(P[0]),my(P[1]))+Dot(mx(Q[0]),my(Q[1]))+Dot(mx(M[0]),my(M[1]),'fig-ok');
    var lab=function(p,txt){var x=mx(p[0]),y=my(p[1]);if(p[0]>0.45)return T(x-4,y+24,txt,'fig-s','end');if(p[0]<-0.45)return T(x+4,y+24,txt,'fig-s','start');return T(x+(p[0]>=0?8:-8),y-8,txt,'fig-s',p[0]>=0?'start':'end')};
    s+=lab(P,'P（角 A）')+lab(Q,'Q（角 B）');
    s+=T(mx(M[0])+(M[0]>=0?8:-8),my(M[1])+16,'M','fig-s ok-t',M[0]>=0?'start':'end');
    var lx=(cx+mx(M[0]))/2,ly=(cy+my(M[1]))/2;
    s+=T(lx+(M[0]>=0?-6:6),ly,'cos((A−B)/2)','fig-xs acc-t',M[0]>=0?'end':'start');
    s+=T(cx,cy+16,'O','fig-s','middle');
    document.getElementById('spSvg').innerHTML=s;
    var sA=Math.sin(A*D2R),sB=Math.sin(B*D2R),cA=Math.cos(A*D2R),cB=Math.cos(B*D2R);
    var cm=Math.cos(half*D2R);
    document.getElementById('spInfo').innerHTML=
      '<div class="row"><span class="k">平均角、半差角</span><b>(A+B)/2 = '+mid+'°，(A−B)/2 = '+half+'°</b></div>'+
      '<div class="row"><span class="k">OM 長度</span><b>cos('+half+'°) = '+r3(cm)+'</b></div>'+
      '<div class="row"><span class="k">sinA + sinB</span><b>'+r3(sA+sB)+'　＝　2·sin('+mid+'°)·cos('+half+'°) = '+r3(2*Math.sin(mid*D2R)*cm)+' ✔</b></div>'+
      '<div class="row"><span class="k">cosA + cosB</span><b>'+r3(cA+cB)+'　＝　2·cos('+mid+'°)·cos('+half+'°) = '+r3(2*Math.cos(mid*D2R)*cm)+' ✔</b></div>'+
      '<div class="row"><span class="k">綠線（M 的高度）</span><b>(sinA + sinB)/2 = '+r3((sA+sB)/2)+'</b></div>';
  });

  // ---- 算幾不等式 ----
  wire(['amA','amB'],function(){
    var a=+document.getElementById('amA').value,b=+document.getElementById('amB').value;
    document.getElementById('amAv').textContent=a;document.getElementById('amBv').textContent=b;
    var by=190,x0=20,W=300,s0=W/(a+b),cx=x0+W/2,R=W/2;
    var Dx=x0+a*s0,h=Math.sqrt(a*b)*s0,Ey=by-h;
    var s='';
    s+=L(x0,by,x0+W,by,'fig-line');
    s+='<path d="M'+x0+','+by+' A'+R+','+R+' 0 0 1 '+(x0+W)+','+by+'" class="fig-line"/>';
    s+=L(x0,by,Dx,Ey,'fig-thin')+L(x0+W,by,Dx,Ey,'fig-thin');
    s+=L(cx,by,cx,by-R,'seg-acc');
    s+=L(Dx,by,Dx,Ey,'seg-ok');
    s+=Dot(cx,by)+Dot(Dx,Ey,'fig-ok');
    var right=Dx>=cx;
    s+=T(cx+(right?-6:6),by-R/2,'(a+b)/2 = '+((a+b)/2),'fig-xs acc-t',right?'end':'start');
    s+=T(Dx+(right?6:-6),(by+Ey)/2+16,'√ab = '+r3(Math.sqrt(a*b)).replace(/\.?0+$/,''),'fig-xs ok-t',right?'start':'end');
    s+=T((x0+Dx)/2,by+16,'a','fig-s','middle')+T((Dx+x0+W)/2,by+16,'b','fig-s','middle');
    document.getElementById('amSvg').innerHTML=s;
    var am=(a+b)/2,gm=Math.sqrt(a*b);
    document.getElementById('amInfo').innerHTML=
      '<div class="row"><span class="k">算術平均（半徑）</span><b>('+a+' + '+b+')/2 = '+am+'</b></div>'+
      '<div class="row"><span class="k">幾何平均（綠線）</span><b>√('+a+' × '+b+') = '+r3(gm)+'</b></div>'+
      '<div class="verdict-box">'+(Math.abs(a-b)<1e-9?'a = b，綠線剛好就是半徑：算術平均 = 幾何平均（等號成立）':'a ≠ b，綠線比半徑短：算術平均 > 幾何平均')+'</div>';
  });


  /* ===== 12/02 互動：P 沿赤道繞一圈 ===== */
  (function(){
    var sl=document.getElementById('epT');if(!sl)return;
    var D=Math.PI/180,f2=function(v){v=Math.round(v*100)/100;if(v===0)v=0;return (v<0?'−':'')+Math.abs(v)};
    var Ln=function(x1,y1,x2,y2,c){return '<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" class="'+c+'"/>'};
    var Tx=function(x,y,s,c,an){return '<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" class="'+c+'"'+(an?' text-anchor="'+an+'"':'')+'>'+s+'</text>'};
    var Ci=function(x,y,r,c){return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" class="'+c+'"/>'};
    var draw=function(){
      var t=+sl.value;document.getElementById('epTv').textContent=t+'°';
      var x=2*Math.cos(t*D),y=2*Math.sin(t*D),dot=Math.sqrt(3)*x+y,ap2=8-dot;
      // 俯視圖
      var cx=130,cy=130,S=50,mx=function(v){return cx+S*v},my=function(v){return cy-S*v};
      var s='';
      s+=Ln(10,cy,250,cy,'fig-dash')+Ln(cx,10,cx,250,'fig-dash');
      s+='<circle cx="'+cx+'" cy="'+cy+'" r="100" class="fig-line"/>';
      s+=Ln(mx(-Math.sqrt(3)),my(-1),mx(Math.sqrt(3)),my(1),'fig-thin');
      s+=Ln(mx(Math.sqrt(3)/2),my(.5),mx(x),my(y),'seg-bad');
      s+=Ln(cx,cy,mx(x),my(y),'seg-ok');
      s+=Ci(mx(Math.sqrt(3)/2),my(.5),5,'fig-miss')+Ci(mx(x),my(y),6,'fig-ok')+Ci(cx,cy,3.5,'fig-dot');
      s+=Ci(mx(-Math.sqrt(3)),my(-1),4,'fig-hole');
      s+=Tx(mx(Math.sqrt(3)/2)+6,my(.5)+18,'A 的影子','fig-xs miss-t');
      var lx=mx(x)+(x>=0?8:-8),ly=my(y)+(y>=0?-8:16);
      s+=Tx(lx,ly,'P','fig-s ok-t',x>=0?'start':'end');
      s+=Tx(mx(-Math.sqrt(3))-6,my(-1)+16,'最遠','fig-xs muted-t','end');
      s+=Tx(cx-12,cy+16,'O','fig-s');
      document.getElementById('epTop').innerHTML=s;
      // AP² 圖形
      var X=function(v){return 36+v/360*250},Y=function(v){return 170-(v-4)/8*140};
      var p='';
      p+=Ln(36,170,290,170,'fig-line')+Ln(36,30,36,170,'fig-line');
      [4,8,12].forEach(function(v){p+=Ln(32,Y(v),290,Y(v),'fig-dash')+Tx(28,Y(v)+4,String(v),'fig-xs muted-t','end')});
      [0,90,180,270,360].forEach(function(v){p+=Tx(X(v),186,v+'°','fig-xs muted-t','middle')});
      var pts=[];for(var k=0;k<=360;k+=5){pts.push(X(k).toFixed(1)+','+Y(8-4*Math.cos((k-30)*D)).toFixed(1))}
      p+='<polyline points="'+pts.join(' ')+'" class="mini-f"/>';
      p+=Ln(X(210),Y(12),X(210),170,'fig-lv')+Tx(X(210),Y(12)-8,'最遠 210°','fig-xs ok-t','middle');
      p+=Ln(X(30),Y(4),X(30),170,'fig-lv')+Tx(X(30)+4,Y(4)-8,'最近 30°','fig-xs acc-t');
      p+=Ci(X(t),Y(ap2),6,'fig-ok');
      p+=Tx(42,26,'AP²','fig-xs');
      document.getElementById('epPlot').innerHTML=p;
      var far=Math.abs(t-210)<1e-9,near=t%360===30;
      document.getElementById('epInfo').innerHTML=
        '<div class="row"><span class="k">P 的坐標</span><b>('+f2(x)+', '+f2(y)+', 0)</b></div>'+
        '<div class="row"><span class="k">√3x + y</span><b>'+f2(dot)+'</b></div>'+
        '<div class="row"><span class="k">AP² = 8 − (√3x + y)</span><b>'+f2(ap2)+'，AP = '+f2(Math.sqrt(ap2))+'</b></div>'+
        '<div class="verdict-box'+(far?'':' warn')+'">'+(far?'θ = 210°：√3x + y = −4 最小，AP² = 12 最大，這就是 P！':near?'θ = 30°：P 剛好在 A 的影子方向，離 A 最近':'把 θ 拉到 210° 看看：P 走到 A 影子的正對面時最遠')+'</div>';
    };
    sl.addEventListener('input',draw);draw();
  })();

  /* ===== 12/29 任選兩題看獨立 ===== */
  (function(){
    var A=document.getElementById('idA'),B=document.getElementById('idB');if(!A)return;
    var R=['1011111110','1000101111','0100011110','0101101111','1011001010','1100101111','0111010100','0001111011','0110110110','0111001100'];
    for(var i=1;i<=10;i++){A.add(new Option(i,i));B.add(new Option(i,i))}
    A.value=6;B.value=7;
    function draw(){
      var a=+A.value-1,b=+B.value-1,n=[[0,0],[0,0]];
      R.forEach(function(r){n[+r[a]][+r[b]]++});
      var pa=n[1][0]+n[1][1],pb=n[0][1]+n[1][1],both=n[1][1],T=document.getElementById('idTbl'),I=document.getElementById('idInfo');
      if(a===b){T.innerHTML='';I.innerHTML='<div class="verdict-box warn">請選兩個不同的題目</div>';return}
      var qa='第 '+(a+1)+' 題',qb='第 '+(b+1)+' 題';
      T.innerHTML='<div class="tbl-wrap"><table><thead><tr><th>人數</th><th>'+qb+'對</th><th>'+qb+'錯</th><th>合計</th></tr></thead><tbody>'+
        '<tr><th>'+qa+'對</th><td><b>'+both+'</b></td><td>'+n[1][0]+'</td><td>'+pa+'</td></tr>'+
        '<tr><th>'+qa+'錯</th><td>'+n[0][1]+'</td><td>'+n[0][0]+'</td><td>'+(10-pa)+'</td></tr>'+
        '<tr><th>合計</th><td>'+pb+'</td><td>'+(10-pb)+'</td><td>10</td></tr></tbody></table></div>';
      var ind=both*10===pa*pb,s=10*both-pa*pb,r=s/Math.sqrt(pa*(10-pa)*pb*(10-pb));
      I.innerHTML='<div class="row"><span class="k">同時對的比例</span><b>'+both/10+'</b></div>'+
        '<div class="row"><span class="k">答對率相乘</span><b>'+pa/10+' × '+pb/10+' = '+pa*pb/100+'</b></div>'+
        '<div class="row"><span class="k">相關係數</span><b>'+(Math.round(r*100)/100).toString().replace('-','−')+'</b></div>'+
        '<div class="verdict-box'+(ind?'':' warn')+'">'+(ind?'兩個數字相等 → 獨立':'兩個數字不相等 → 不獨立')+'</div>';
    }
    A.onchange=B.onchange=draw;draw();
  })();

  /* ===== 12/29 相關係數散布圖 ===== */
  (function(){
    var box=document.getElementById('crBtns');if(!box)return;
    var sets=[['正相關',[[1,2],[2,4],[3,3],[4,6],[5,5]]],['負相關',[[1,6],[2,4],[3,5],[4,2],[5,3]]],
      ['完全正相關',[[1,2],[2,3],[3,4],[4,5],[5,6]]],['沒有趨勢',[[1,1.5],[1,6.5],[3,4],[5,1.5],[5,6.5]]],['拋物線',[[1,6],[2,3],[3,2],[4,3],[5,6]]]];
    var f=function(v){return String(Math.round(v*100)/100).replace('-','−')};
    function draw(k){
      [].forEach.call(box.children,function(b,i){b.setAttribute('aria-selected',i===k)});
      var P=sets[k][1],n=P.length,mx=0,my=0;P.forEach(function(p){mx+=p[0]/n;my+=p[1]/n});
      var X=function(x){return 30+x*45},Y=function(y){return 235-y*30};
      var sp=0,sm=0,xx=0,yy=0,dots='';
      P.forEach(function(p){
        var a=p[0]-mx,b=p[1]-my,m=a*b;xx+=a*a;yy+=b*b;if(Math.abs(m)<1e-9)m=0;if(m>0)sp+=m;else sm+=m;
        var c=m>0?'ok':m<0?'bad':'muted';
        dots+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="7" style="fill:var(--'+c+')"/>'+
          '<text x="'+(X(p[0])+10)+'" y="'+(Y(p[1])-8)+'" class="fig-xs" style="fill:var(--'+c+')">'+(m>0?'+':'')+f(m)+'</text>';
      });
      var s=sp+sm;if(Math.abs(s)<1e-9)s=0;var r=s/Math.sqrt(xx*yy),q=s/xx,cx=X(mx),cy=Y(my);
      document.getElementById('crPlot').innerHTML=
        '<rect x="'+cx+'" y="10" width="'+(300-cx)+'" height="'+(cy-10)+'" style="fill:var(--ok-bg)"/><rect x="30" y="'+cy+'" width="'+(cx-30)+'" height="'+(235-cy)+'" style="fill:var(--ok-bg)"/>'+
        '<rect x="30" y="10" width="'+(cx-30)+'" height="'+(cy-10)+'" style="fill:var(--bad-bg)"/><rect x="'+cx+'" y="'+cy+'" width="'+(300-cx)+'" height="'+(235-cy)+'" style="fill:var(--bad-bg)"/>'+
        '<line x1="30" y1="235" x2="300" y2="235" class="fig-line"/><line x1="30" y1="235" x2="30" y2="10" class="fig-line"/>'+
        '<line x1="'+cx+'" y1="10" x2="'+cx+'" y2="235" class="fig-dash"/><line x1="30" y1="'+cy+'" x2="300" y2="'+cy+'" class="fig-dash"/>'+
        '<line x1="'+X(.5)+'" y1="'+Y(my+q*(.5-mx))+'" x2="'+X(5.5)+'" y2="'+Y(my+q*(5.5-mx))+'" class="fig-arc" style="stroke-width:2.5"/>'+dots+
        '<text x="'+cx+'" y="251" class="fig-xs muted-t" text-anchor="middle">x 平均 '+f(mx)+'</text><text x="298" y="251" class="fig-xs" text-anchor="end">x</text><text x="18" y="20" class="fig-xs">y</text>'+
        '<text x="298" y="'+(cy+14)+'" class="fig-xs muted-t" text-anchor="end">y 平均 '+f(my)+'</text>';
      var msg=['正的贏 → 正相關','負的贏 → 負相關','所有點都在一條直線上 → r = 1','正負剛好抵銷 → r = 0','明明有規律，但不是直線，正負抵銷 → r = 0'][k];
      document.getElementById('crInfo').innerHTML='<div class="row"><span class="k">正的合計</span><b class="ok-c">'+f(sp)+'</b></div><div class="row"><span class="k">負的合計</span><b class="bad-c">'+f(sm)+'</b></div>'+
        '<div class="row"><span class="k">相關係數 r</span><b>'+f(r)+'</b></div><div class="verdict-box">'+msg+'</div>';
    }
    sets.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.className='q-tab';b.textContent=s[0];b.onclick=function(){draw(i)};box.appendChild(b)});
    draw(0);
  })();

  /* ===== KaTeX ===== */
  function renderMath(){
    if(window.renderMathInElement){
      renderMathInElement(document.getElementById('main'),{delimiters:[{left:'$',right:'$',display:false}],throwOnError:false});
    }
  }
  if(window.renderMathInElement)renderMath();else window.addEventListener('load',renderMath);

  /* ===== 首頁：對話框＋學測倒數 ===== */
  var says=['今天也一起算一題吧！','先自己想，再看提示喔～','錯了沒關係，訂正最重要！','嗶嗶！題目來囉～','一天一題，學測不怕！'];
  document.getElementById('say').textContent=says[Math.floor(Math.random()*says.length)];
  (function(){
    var wk='日一二三四五六',now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    var exam=new Date(2027,0,22),d=Math.round((exam-t0)/864e5);
    document.getElementById('cd-today').textContent=now.getFullYear()+'/'+(now.getMonth()+1)+'/'+now.getDate()+'（'+wk[now.getDay()]+'）';
    if(d>0){
      document.getElementById('cd-days').textContent=d;
      document.getElementById('cd-sub').textContent=d>=7?'也就是 '+Math.floor(d/7)+' 週又 '+(d%7)+' 天':'最後衝刺！';
    }else{
      document.getElementById('cd-k').textContent=d===0?'就是今天！':'學測辛苦了';
      document.getElementById('cd-days').textContent=d===0?'加油':'🎉';
      document.getElementById('cd-unit').textContent='';
      document.getElementById('cd-sub').textContent=d===0?'深呼吸，你可以的！':'休息一下吧～';
    }
  })();
})();

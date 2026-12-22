/* M.A.J site script: nameplate tilt + enquiry slip. No library. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* nameplate tilt */
  var p=document.querySelector('.plate');
  if(p&&!reduce){
    var set=function(rx,ry,mx,my){p.style.setProperty('--rx',rx.toFixed(2)+'deg');p.style.setProperty('--ry',ry.toFixed(2)+'deg');p.style.setProperty('--mx',mx.toFixed(1)+'%');p.style.setProperty('--my',my.toFixed(1)+'%');};
    if(matchMedia('(hover: hover) and (pointer: fine)').matches){
      p.addEventListener('pointermove',function(e){var r=p.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;set((.5-y)*9,(x-.5)*12,x*100,y*100);});
      p.addEventListener('pointerleave',function(){set(0,0,30,0);});
    }else{var q=0,f=function(){q=0;var r=p.getBoundingClientRect(),c=Math.max(-.6,Math.min(.6,(r.top+r.height/2)/innerHeight-.5));set(c*14,0,50,40-c*90);};
      addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(f);},{passive:true});f();}
  }
  /* header: close the menu when tapping outside; show "My list (n)" on every page */
  var menu=document.querySelector('.menu');
  if(menu)document.addEventListener('click',function(e){if(menu.open&&!menu.contains(e.target))menu.open=false;});
  function badge(n){var b=document.querySelector('.nav-list');if(b){b.hidden=!n;b.querySelector('b').textContent=n;}var f=document.querySelector('.fab');if(f){f.hidden=!n;f.querySelector('b').textContent=n;}document.dispatchEvent(new Event('majlist'));}
  try{badge(JSON.parse(localStorage.getItem('majSlip')||'[]').reduce(function(a,it){return a+it.q;},0));}catch(e){}
  /* 3D viewer: hide the "Drag to turn" sign after the first touch */
  document.querySelectorAll('.viewer').forEach(function(v){v.addEventListener('pointerdown',function(){v.classList.add('used');},{once:true});});
  /* product cards: tap anywhere on the card to open the product */
  document.querySelectorAll('.cards li').forEach(function(li){var a=li.querySelector('.c-img');li.addEventListener('click',function(e){if(!e.target.closest('a,button'))location.href=a.href;});});

  /* v11: add to list from any card, kept between visits */
  function stored(){try{return JSON.parse(localStorage.getItem('majSlip')||'[]');}catch(e){return [];}}
  document.querySelectorAll('.pc-add').forEach(function(b){b.addEventListener('click',function(e){
    if(document.getElementById('slip-form'))return; /* home page: normal link adds it to the list */
    e.preventDefault();var k=b.dataset.add,it=stored(),f=it.filter(function(x){return x.k===k;})[0];
    if(f)f.q+=1;else it.push({k:k,q:1});try{localStorage.setItem('majSlip',JSON.stringify(it));}catch(err){}
    badge(it.reduce(function(a,x){return a+x.q;},0));b.textContent='Added \u2713';b.classList.add('done');
  });});
  /* v11: live shop status, Chennai time (Mon to Sat, 10 am to 8 pm) */
  var st=document.querySelector('[data-status]');
  if(st){try{var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date());
    var wd=parts.filter(function(x){return x.type==='weekday';})[0].value,h=+parts.filter(function(x){return x.type==='hour';})[0].value%24;
    var open=wd!=='Sun'&&h>=10&&h<20;
    var ta=document.documentElement.lang==='ta';
    if(ta)st.textContent=open?'இப்போது திறந்துள்ளது · இரவு 8 மணி வரை':'இப்போது மூடப்பட்டுள்ளது · காலை 10 மணிக்கு திறக்கும்';else st.textContent=open?'Open now · closes 8 pm':(wd==='Sun'||(wd==='Sat'&&h>=20)?'Closed now · opens Monday 10 am':(h<10?'Closed now · opens 10 am':'Closed now · opens 10 am tomorrow'));
    st.classList.add(open?'is-open':'is-closed');}catch(e){}}
  /* enquiry list */
  var form=document.getElementById('slip-form');if(!form)return;
  var data=JSON.parse(document.getElementById('slip-data').textContent);
  var $=function(id){return document.getElementById(id);};
  var lines=$('slip-lines'),send=$('slip-send'),qo=$('sf-q'),sel=$('sf-m'),slip=document.querySelector('.slip');
  var items=[],qty=1;
  try{items=JSON.parse(localStorage.getItem('majSlip')||'[]');}catch(e){}
  function save(){try{localStorage.setItem('majSlip',JSON.stringify(items));}catch(e){}badge(items.reduce(function(a,it){return a+it.q;},0));}
  function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function render(){
    lines.innerHTML=items.length?items.map(function(it,i){var d=data[it.k];return '<li><span class="sl-n">'+esc(d[0])+'</span><span class="sl-q">× '+it.q+'</span><button type="button" class="sl-x" data-i="'+i+'" aria-label="Remove '+esc(d[0])+'">Remove</button><span class="sl-p">'+(d[1]?d[1]+' each':'Call for price')+'</span></li>';}).join(''):'<li class="slip-empty">Nothing added yet. Choose a machine and press "Add to list".</li>';
    var site=$('sf-site').value.trim(),when=$('sf-when').value,name=$('sf-name').value.trim();
    $('sl-site').textContent=site||'–';$('sl-when').textContent=when;$('sl-name').textContent=name||'–';
    var msg='Hi, I found your website. Price enquiry:\n'+items.map(function(it){return '- '+data[it.k][0]+' x '+it.q;}).join('\n')+(site?'\nSite: '+site:'')+'\nNeeded by: '+when+(name?'\nName: '+name:'');
    send.href='https://wa.me/919360289903?text='+encodeURIComponent(msg);
    send.setAttribute('aria-disabled',items.length?'false':'true');
    save();
  }
  function add(k,n){if(!data[k])return;var f=items.filter(function(it){return it.k===k;})[0];if(f)f.q+=n;else items.push({k:k,q:n});render();
    if(slip&&!reduce){slip.classList.remove('flash');void slip.offsetWidth;slip.classList.add('flash');}}
  $('sf-minus').onclick=function(){qty=Math.max(1,qty-1);qo.textContent=qty;};
  $('sf-plus').onclick=function(){qty=Math.min(99,qty+1);qo.textContent=qty;};
  form.addEventListener('submit',function(e){e.preventDefault();add(sel.value,qty);qty=1;qo.textContent=1;});
  form.addEventListener('input',render);
  lines.addEventListener('click',function(e){var b=e.target.closest('.sl-x');if(b){items.splice(+b.dataset.i,1);render();}});
  var a=new URLSearchParams(location.search).get('add');
  if(a&&data[a]){sel.value=a;if(!items.some(function(it){return it.k===a;}))add(a,1);history.replaceState(null,'',location.pathname+'#list');}
  render();
})();

/* v12: drawer, search, needle picker, exploded drawing */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var idx=null,wait=[];
  function load(cb){if(idx)return cb(idx);wait.push(cb);if(wait.length>1)return;fetch('/search.json').then(function(r){return r.json();}).then(function(d){idx=d;wait.forEach(function(f){f(d);});wait=[];}).catch(function(){});}
  function get(){try{return JSON.parse(localStorage.getItem('majSlip')||'[]');}catch(e){return [];}}
  function put(it){try{localStorage.setItem('majSlip',JSON.stringify(it));}catch(e){}var n=it.reduce(function(a,x){return a+x.q;},0);
    var f=document.querySelector('.fab');if(f){f.hidden=!n;f.querySelector('b').textContent=n;}var b=document.querySelector('.nav-list');if(b){b.hidden=!n;b.querySelector('b').textContent=n;}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  /* drawer */
  var fab=document.querySelector('.fab'),dr=document.getElementById('drawer'),dl=document.getElementById('dr-lines'),ds=document.getElementById('dr-send');
  put(get());
  function drawDrawer(){load(function(d){var by={};d.forEach(function(x){by[x.k]=x;});var it=get();
    dl.innerHTML=it.length?it.map(function(x,i){var p=by[x.k];return '<li><a href="'+(p?p.u:'/')+'">'+esc(p?p.n:x.k)+'</a><span class="sl-q">× '+x.q+'</span><button type="button" class="sl-x" data-i="'+i+'">Remove</button></li>';}).join(''):'<li class="slip-empty">Your list is empty. Add a machine to get prices.</li>';
    var msg='Hi, I found your website. Price enquiry:\n'+it.map(function(x){var p=by[x.k];return '- '+(p?p.n:x.k)+' x '+x.q;}).join('\n');
    ds.href='https://wa.me/919360289903?text='+encodeURIComponent(msg);});}
  if(fab&&dr){
    if(document.getElementById('slip-form'))fab.classList.add('on-home');
    fab.addEventListener('click',function(){dr.hidden=false;requestAnimationFrame(function(){dr.classList.add('open');});drawDrawer();});
    dr.addEventListener('click',function(e){if(e.target===dr||e.target.closest('[data-close]')){dr.classList.remove('open');setTimeout(function(){dr.hidden=true;},reduce?0:250);}
      var x=e.target.closest('.sl-x');if(x){var it=get();it.splice(+x.dataset.i,1);put(it);drawDrawer();}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!dr.hidden){dr.classList.remove('open');dr.hidden=true;}});
  }
  /* search */
  var dlg=document.getElementById('srch'),q=document.getElementById('srch-q'),rs=document.getElementById('srch-r');
  function norm(s){return s.toLowerCase().replace(/[^a-z0-9\u0B80-\u0BFF ]+/g,' ');}
  function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;var m=[],i,j;for(i=0;i<=b.length;i++)m[i]=[i];for(j=0;j<=a.length;j++)m[0][j]=j;
    for(i=1;i<=b.length;i++)for(j=1;j<=a.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(b[i-1]===a[j-1]?0:1));return m[b.length][a.length];}
  function score(x,terms){var hay=norm(x.n+' '+x.c+' '+x.w).split(' ').filter(Boolean),s=0;
    for(var t=0;t<terms.length;t++){var w=terms[t],best=0;for(var h=0;h<hay.length;h++){var y=hay[h];
      if(y===w)best=Math.max(best,3);else if(y.indexOf(w)===0)best=Math.max(best,2);else if(w.length>3&&lev(w,y)<=(w.length>6?2:1))best=Math.max(best,1);}
      if(!best)return 0;s+=best;}if(norm(x.n).indexOf(terms.join(' '))>-1)s+=3;return s;}
  function run(){var v=norm(q.value).trim();if(!v){rs.innerHTML='';return;}var terms=v.split(/\s+/);
    load(function(d){var r=d.map(function(x){return [score(x,terms),x];}).filter(function(a){return a[0]>0;}).sort(function(a,b){return b[0]-a[0];}).slice(0,8);
      rs.innerHTML=r.length?r.map(function(a){return '<li><a href="'+a[1].u+'"><span>'+esc(a[1].n)+'</span><small>'+esc(a[1].c)+'</small></a></li>';}).join(''):'<li class="srch-none">No machine found. <a href="https://wa.me/919360289903?text='+encodeURIComponent('Hi, I found your website. Do you have: '+q.value)+'">Ask us on WhatsApp</a></li>';});}
  function openS(){if(!dlg)return;load(function(){});if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');q.focus();}
  document.querySelectorAll('[data-search]').forEach(function(b){b.addEventListener('click',openS);});
  document.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openS();}});
  if(q){q.addEventListener('input',run);dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});}
  /* needle picker (guide: ACI 309 head sizes, matched to the needles we sell) */
  var pk=document.getElementById('pk');
  if(pk){var out=document.getElementById('pk-out'),wa=document.getElementById('pk-wa'),SZ=['25 mm','40 mm','60 mm','75 mm'];
    var upd=function(){var el=pk.querySelector('[name=el]:checked').value,th=+pk.querySelector('[name=th]:checked').value,mm=SZ[th];
      out.querySelector('.pk-mm').textContent=mm;
      wa.href='https://wa.me/919360289903?text='+encodeURIComponent('Hi, I found your website. I need a needle vibrator for a '+el+', '+pk.querySelector('[name=th]:checked').nextElementSibling.textContent.toLowerCase()+' thick. Suggested needle: '+mm+'. Please share the price.');
      if(!reduce){out.classList.remove('bump');void out.offsetWidth;out.classList.add('bump');}};
    pk.addEventListener('change',upd);upd();
    var add=document.getElementById('pk-add');add.addEventListener('click',function(e){e.preventDefault();var it=get(),f=it.filter(function(x){return x.k==='needle-vibrator-set';})[0];if(f)f.q++;else it.push({k:'needle-vibrator-set',q:1});put(it);add.textContent='Added to list';});}
  /* exploded drawing: parts come together as it scrolls into view */
  var xp=document.getElementById('xp');
  if(xp){if(reduce){xp.style.setProperty('--p',1);}else{var tick=0,f=function(){tick=0;var r=xp.getBoundingClientRect(),h=innerHeight,p=(h-r.top)/(h*0.6);p=Math.max(0,Math.min(1,p));xp.style.setProperty('--p',p.toFixed(3));};
    addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(f);},{passive:true});f();}}
})();

/* v22: light / dark switch (choice kept in localStorage; dark is the default) */
(function(){
  var b=document.querySelector('[data-theme-toggle]');if(!b)return;
  function cur(){return document.documentElement.getAttribute('data-theme')==='light'?'light':'dark';}
  function paint(){var l=cur()==='light';b.setAttribute('aria-pressed',l?'true':'false');b.setAttribute('aria-label',l?'Switch to dark mode':'Switch to light mode');
    var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',l?'#F4F4F2':'#121212');}
  b.addEventListener('click',function(){var n=cur()==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',n);try{localStorage.setItem('majTheme',n);}catch(e){}paint();});
  paint();
})();

(function(){var k=document.querySelector('.nav-s kbd');if(k&&/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent))k.textContent='\u2318K';if(k&&matchMedia('(pointer:coarse)').matches)k.hidden=true;})();

/* v25: count WhatsApp and call taps as Google Ads enquiries */
(function(){
  var WA='AW-18645785407/HcWZCOPXkNIdEL-2gLtF',CALL='AW-18645785407/y_3JCObXkNIdEL-2gLtF';
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');if(!a||typeof gtag!=='function'||a.getAttribute('aria-disabled')==='true')return;
    var h=a.getAttribute('href');
    if(h.indexOf('tel:')===0)gtag('event','conversion',{send_to:CALL,value:1,currency:'INR'});
    else if(h.indexOf('https://wa.me/')===0)gtag('event','conversion',{send_to:WA,value:1,currency:'INR'});
  },true);
})();

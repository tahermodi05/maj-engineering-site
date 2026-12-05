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
  function badge(n){var b=document.querySelector('.nav-list');if(!b)return;b.hidden=!n;b.querySelector('b').textContent=n;}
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
    badge(it.reduce(function(a,x){return a+x.q;},0));b.textContent='Added to list';b.classList.add('done');
    var li=b.closest('.pc');if(li&&!reduce){li.classList.remove('shake');void li.offsetWidth;li.classList.add('shake');}
  });});
  /* v11: live shop status, Chennai time (Mon to Sat, 10 am to 8 pm) */
  var st=document.querySelector('[data-status]');
  if(st){try{var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',weekday:'short',hour:'numeric',hour12:false}).formatToParts(new Date());
    var wd=parts.filter(function(x){return x.type==='weekday';})[0].value,h=+parts.filter(function(x){return x.type==='hour';})[0].value%24;
    var open=wd!=='Sun'&&h>=10&&h<20;
    st.textContent=open?'Open now · closes 8 pm':(wd==='Sun'||(wd==='Sat'&&h>=20)?'Closed now · opens Monday 10 am':(h<10?'Closed now · opens 10 am':'Closed now · opens 10 am tomorrow'));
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

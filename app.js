const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF = {bg:'#f6f0df',card:'#ffffff',tx:'#2b2415',ac:'#2b7574',r:16,p:2,fs:18};
const THEMES = [
  ['فاتح','#f6f0df','#ffffff','#2b2415','#2b7574'],
  ['ليلي','#0b0b0b','#1e1b15','#f3ecd9','#8a6d1f'],
  ['زمردي','#07251c','#134034','#f5f0e0','#0d7a4f'],
  ['بحري','#06131d','#143243','#eaf6ff','#1479c9'],
  ['عنابي','#664b4b','#755858','#faf7f2','#2b7574'],
  ['رملي','#d7d0c4','#e9e4da','#212a37','#0b6440']
];
let C = {...DEF};
try { C = {...DEF, ...JSON.parse(localStorage.getItem('look'))}; } catch(e) {}

function look() {
  const s = document.documentElement.style;
  for (const k of ['bg','card','tx','ac']) s.setProperty('--'+k, C[k]);
  s.setProperty('--r', C.r+'px');
  s.setProperty('--fs', C.fs+'px');
  document.body.className = 'p'+C.p;
  try { localStorage.setItem('look', JSON.stringify(C)); } catch(e) {}
}

// التنقل: زر الرجوع بالهاتف يشتغل
const path = () => location.hash.slice(1).split('/').filter(Boolean);
const go = h => { $('#modal').innerHTML = ''; location.hash = h; };
function node(ids) {
  let n = {title:APP_NAME, items:BOOKS};
  for (const i of ids) n = n && n.items && n.items[+i];
  return n;
}

const row = (title, to, icon) => `<button class="card" onclick="go('${to}')">${icon||'📁'} ${esc(title)}</button>`;
const head = title => `<header><div class="top"><button onclick="history.back()" aria-label="رجوع">➜</button><b>${esc(title)}</b></div></header>`;
const bar = () => `<nav>
  <button onclick="font()" aria-label="حجم الخط">أ</button>
  <button class="add" onclick="go('')">⌂ الرئيسية</button>
  <button onclick="go('colors')" aria-label="الألوان">⚙</button></nav>`;

function home() {
  return `<header><div class="top"><button onclick="menu()" aria-label="القائمة">☰</button><b>${APP_NAME}</b>
    <input placeholder="بحث ..." oninput="search(this.value)"></div>
    <div class="clock" id="clock"></div><div class="date" id="date"></div></header>
    <main><div id="res"></div><div id="home">
    <div class="card center">مكان الحديث أو الآية</div>
    <button class="btn main" onclick="alert('مكان زر أسأل')">❓ أسأل</button>
    <div class="grid">${BOOKS.slice(0,3).map((b,i)=>`<button class="btn" onclick="go('b/${i}')">${b.icon}<br>${esc(b.title)}</button>`).join('')}</div>
    ${BOOKS.slice(3).map((b,i)=>row(b.title,'b/'+(i+3),b.icon)).join('')}
    <button class="card" onclick="go('qibla')">🕋 اتجاه القبلة</button>
    </div></main>`;
}

function search(q) {
  const out = [];
  (function walk(list, p) {
    list.forEach((n,i) => {
      const to = p+'/'+i;
      if ((n.title+' '+(n.text||'')).includes(q.trim())) out.push(row(n.title, to, n.items?'📁':'📄'));
      if (n.items) walk(n.items, to);
    });
  })(BOOKS, 'b');
  const on = q.trim() !== '';
  $('#home').hidden = on;
  $('#res').innerHTML = on ? out.slice(0,50).join('') || '<p class="center">لا توجد نتائج</p>' : '';
}

function page(ids) {
  const n = node(ids);
  if (!n) return head('غير موجود');
  const body = n.items
    ? n.items.map((c,i)=>row(c.title, 'b/'+[...ids,i].join('/'), c.items?'📁':'📄')).join('') || '<p class="center">لا توجد كتب هنا بعد</p>'
    : `<div class="card text">${esc(n.text||'')}</div>`;
  return head(n.title)+`<main>${body}</main>`;
}

function colors() {
  const opt = (k, names) => `<div class="sw">${names.map(([t,v])=>`<button class="${C[k]===v?'on':''}" onclick="set({${k}:${v}})">${t}</button>`).join('')}</div>`;
  return head('مظهر التطبيق')+`<main>
    <p>الأنماط</p><div class="grid">${THEMES.map((t,i)=>`<button class="btn" style="background:${t[4]};color:#fff" onclick="theme(${i})">${t[0]}</button>`).join('')}</div>
    <p>شكل الحواف</p>${opt('r',[['دائري',16],['مربع',2],['بيضوي',30]])}
    <p>نقشة الخلفية</p>${opt('p',[['نقاط',0],['دوائر',1],['سادة',2]])}
    <p>ألواني</p><div class="grid">${[['bg','الخلفية'],['card','البطاقات'],['ac','الأزرار'],['tx','الخط']].map(([k,t])=>`<label class="center">${t}<input type="color" value="${C[k]}" onchange="set({${k}:this.value})"></label>`).join('')}</div>
    <button class="btn main" onclick="set({...DEF})">الألوان الأصلية</button></main>`;
}
const set = v => { Object.assign(C, v); look(); render(); };
const theme = i => { const [,bg,card,tx,ac] = THEMES[i]; set({bg,card,tx,ac}); };
const font = () => { C.fs = C.fs >= 26 ? 16 : C.fs+2; look(); };

function menu() {
  $('#modal').innerHTML = `<div class="ov" onclick="if(event.target===this)this.remove()"><div class="drawer">
    <div class="sw"><button onclick="theme(1);menu()">🌙</button><button onclick="theme(0);menu()">☀️</button></div>
    <p>الأقسام</p>${BOOKS.map((b,i)=>row(b.title,'b/'+i,b.icon)).join('')}
    <p>الأدوات</p>${row('اتجاه القبلة','qibla','🕋')}${row('الألوان','colors','🎨')}</div></div>`;
}

// القبلة
let qDir = null;
function qibla() {
  return head('اتجاه القبلة')+`<main class="center">
    <button class="btn main" onclick="startQibla()">تحديد موقعي وتشغيل البوصلة</button>
    <div class="dial"><div class="arrow" id="arrow">🕋<br>⬆</div></div>
    <p id="info">ضع الهاتف مستوياً وبعيداً عن الحديد والمغناطيس</p></main>`;
}
function bearing(lat, lon) {
  const r = Math.PI/180, a = lat*r, b = 21.4225*r, d = (39.8262-lon)*r;
  return (Math.atan2(Math.sin(d), Math.cos(a)*Math.tan(b)-Math.sin(a)*Math.cos(d))/r+360)%360;
}
function compass(e) {
  let h = e.webkitCompassHeading;
  if (h == null && e.absolute && e.alpha != null) h = 360-e.alpha;
  if (h == null || qDir == null || !$('#arrow')) return;
  $('#arrow').style.transform = `rotate(${qDir-h}deg)`;
}
async function startQibla() {
  const O = window.DeviceOrientationEvent;
  if (O && O.requestPermission) { try { await O.requestPermission(); } catch(e) {} }
  addEventListener('deviceorientationabsolute', compass);
  addEventListener('deviceorientation', compass);
  if (!navigator.geolocation) return $('#info').textContent = 'الهاتف لا يدعم تحديد الموقع';
  navigator.geolocation.getCurrentPosition(p => {
    qDir = bearing(p.coords.latitude, p.coords.longitude);
    $('#arrow').style.transform = `rotate(${qDir}deg)`;
    $('#info').textContent = `القبلة ${Math.round(qDir)}° من الشمال`;
  }, () => $('#info').textContent = 'تعذر تحديد الموقع، اسمح للتطبيق بالوصول إليه');
}

function tick() {
  if (!$('#clock')) return;
  const d = new Date();
  $('#clock').textContent = d.toLocaleTimeString('en-US',{hour12:true}).replace(/ ?[AP]M/,'');
  $('#date').innerHTML = d.toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'<br>'+
    d.toLocaleDateString('ar-IQ-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'});
}
function render() {
  const p = path();
  $('#app').innerHTML = (p[0]==='b' ? page(p.slice(1)) : p[0]==='colors' ? colors() : p[0]==='qibla' ? qibla() : home()) + bar();
  tick();
}
addEventListener('hashchange', () => { $('#modal').innerHTML = ''; render(); scrollTo(0,0); });
look(); render(); setInterval(tick, 1000);

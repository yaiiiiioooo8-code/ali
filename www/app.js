// ===== المتغيرات الأساسية =====
const REPO = 'yaiiiioooo8-code/ali';
const DATA_FILE = 'ali-data.json';
const OWNER_PIN = '229987';

let subjects = JSON.parse(localStorage.getItem('subjects') || '[]');
let lecs = JSON.parse(localStorage.getItem('lectures') || '[]');
let qas = JSON.parse(localStorage.getItem('qas') || '[]');
let qs = JSON.parse(localStorage.getItem('questionsFiles') || '[]');
let exams = JSON.parse(localStorage.getItem('exams') || '[]');
let imgs = JSON.parse(localStorage.getItem('taskheetImgs') || '[]');
let finalSubs = JSON.parse(localStorage.getItem('finalSubs') || '[]');
let quotes = JSON.parse(localStorage.getItem('quotes') || '[]');
let secSubjects = JSON.parse(localStorage.getItem('secSubjects') || 'null') || {lectures:[],questions:[],exams:[],taskheet:[]};
let cur = {lectures:'عام', questions:'عام', exams:'عام', taskheet:'عام'};
let qi = 0;

// ===== أدوات مساعدة =====
const $ = id => document.getElementById(id);
function toast(msg){
  let t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = 'position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:12px 24px;border-radius:16px;z-index:10000;font-weight:bold;';
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2000);
}
function store(k, v){
  try {
    localStorage.setItem(k, JSON.stringify(v));
    localStorage.setItem('localUpdated', Date.now());
    pushData();
  } catch(e) {
    alert('الملف كبير جداً، استخدم Google Drive');
  }
}

// ===== شاشة الدخول =====
function initSplash(){
  const splash = $('splash');
  const snow = $('splashSnow');
  const audio = $('rainAudio');
  
  // ثلج
  for (let i = 0; i < 40; i++) {
    let f = document.createElement('i');
    f.textContent = '❄';
    f.style.left = Math.random() * 100 + '%';
    f.style.animationDuration = (5 + Math.random() * 10) + 's';
    f.style.animationDelay = (-Math.random() * 10) + 's';
    f.style.fontSize = (10 + Math.random() * 20) + 'px';
    snow.appendChild(f);
  }
  
  // صوت المطر (يشتغل عند أول تفاعل)
  audio.volume = 0.4;
  const tryPlay = () => {
    audio.play().catch(() => {});
  };
  document.addEventListener('click', tryPlay, {once: true});
  document.addEventListener('touchstart', tryPlay, {once: true});
  tryPlay();
  
  // بعد 5 ثواني يفتح التطبيق
  setTimeout(() => {
    splash.classList.add('hide');
    setTimeout(() => {
      splash.remove();
      $('app').classList.remove('hidden');
      audio.pause();
    }, 800);
  }, 5000);
}

// ===== نظام المالك =====
let ownerClicks = 0;
document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('isOwner')) {
    document.body.classList.add('owner');
  }
  const dot = $('ownerDot');
  if (dot) {
    dot.onclick = () => {
      if (document.body.classList.contains('owner')) {
        if (confirm('تخرج من وضع المالك؟')) {
          document.body.classList.remove('owner');
          localStorage.removeItem('isOwner');
        }
        return;
      }
      ownerClicks++;
      if (ownerClicks >= 5) {
        ownerClicks = 0;
        let pin = prompt('رمز المالك:');
        if (pin === OWNER_PIN) {
          document.body.classList.add('owner');
          localStorage.setItem('isOwner', '1');
          alert('✅ أنت بوضع المالك');
          renderAll();
        } else {
          alert('❌ الرمز غلط');
        }
      }
    };
  }
});

// ===== الثيمات =====
const THEMES = [
  {bg:'#070b1d', card:'#24103f', card2:'#3b1d63', accent:'#b7f34a', nav:'#1c0b33', txt:'#fff'},
  {bg:'#0a1428', card:'#12233f', card2:'#1b3358', accent:'#ffd166', nav:'#0d1b33', txt:'#fff'},
  {bg:'#1d0a18', card:'#38142c', card2:'#55203f', accent:'#ff9ecb', nav:'#2a0f22', txt:'#fff'},
  {bg:'#06180f', card:'#0d2b1a', card2:'#16402a', accent:'#7CFC9A', nav:'#092114', txt:'#fff'},
  {bg:'#000000', card:'#161616', card2:'#262626', accent:'#ffffff', nav:'#0d0d0d', txt:'#fff'},
  {bg:'#ffffff', card:'#f2f2f7', card2:'#e3e3ec', accent:'#7c3aed', nav:'#ffffff', txt:'#14141c'},
  {bg:'#f6efe2', card:'#efe2cb', card2:'#e0cda6', accent:'#a8741a', nav:'#efe2cb', txt:'#3b2d1a'},
  {bg:'#0d0d1a', card:'#1a1a33', card2:'#25254a', accent:'#00d4ff', nav:'#0a0a15', txt:'#fff'},
  {bg:'#1a0a0a', card:'#3d1515', card2:'#5c1f1f', accent:'#ff6b6b', nav:'#2a0808', txt:'#fff'},
  {bg:'#0a1a0a', card:'#1a3d1a', card2:'#1f5c1f', accent:'#4dff88', nav:'#081a08', txt:'#fff'},
  {bg:'#1a0a1a', card:'#3d153d', card2:'#5c1f5c', accent:'#ff7bff', nav:'#2a082a', txt:'#fff'},
  {bg:'#1a1a0a', card:'#3d3d15', card2:'#5c5c1f', accent:'#ffff4d', nav:'#2a2a08', txt:'#fff'}
];
function applyTheme(i){
  let t = THEMES[i];
  document.documentElement.style.setProperty('--bg', t.bg);
  document.documentElement.style.setProperty('--card', t.card);
  document.documentElement.style.setProperty('--card2', t.card2);
  document.documentElement.style.setProperty('--accent', t.accent);
  document.documentElement.style.setProperty('--nav', t.nav);
  document.documentElement.style.setProperty('--txt', t.txt);
  localStorage.setItem('myTheme', i);
  let grid = $('themesGrid');
  if (grid) {
    grid.innerHTML = THEMES.map((t, j) =>
      `<button class="${j==i?'on':''}" style="background:linear-gradient(135deg,${t.card2} 50%,${t.accent} 50%)" onclick="applyTheme(${j})"></button>`
    ).join('');
  }
}

// ===== الصفحات =====
function showPage(id, el){
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('on', p.id === id));
  document.querySelectorAll('nav div').forEach(d => d.classList.remove('on'));
  if (el) el.classList.add('on');
  window.scrollTo(0, 0);
  drawFolders();
}

// ===== العداد =====
function tick(){
  let n = new Date();
  if ($('clock')) $('clock').textContent = n.toLocaleTimeString('en-GB');
  if ($('dateLine')) $('dateLine').textContent = n.toLocaleDateString('ar-IQ', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
}

// ===== المذاكرة =====
let studySec = +(localStorage.getItem('studySec') || 0);
let studyRun = null;
function drawStudy(){
  let h = String(Math.floor(studySec/3600)).padStart(2,'0');
  let m = String(Math.floor(studySec%3600/60)).padStart(2,'0');
  let x = String(studySec%60).padStart(2,'0');
  if ($('studyT')) $('studyT').textContent = h + ':' + m + ':' + x;
}
function studyToggle(){
  if (studyRun) {
    clearInterval(studyRun);
    studyRun = null;
    $('studyBtn').textContent = '▶️ أكمل المذاكرة';
  } else {
    studyRun = setInterval(() => {
      studySec++;
      localStorage.setItem('studySec', studySec);
      drawStudy();
    }, 1000);
    $('studyBtn').textContent = '⏸️ إيقاف';
  }
}
function studyReset(){
  studySec = 0;
  localStorage.setItem('studySec', 0);
  drawStudy();
}

// ===== الاقتباسات =====
const DEFQ = ['العلم في الصغر كالنقش على الحجر','من جدّ وجد، ومن زرع حصد','الوقت كالسيف إن لم تقطعه قطعك','اطلبوا العلم من المهد إلى اللحد'];
quotes = quotes.filter(x => !DEFQ.includes(x.q));
function drawQuote(){
  if (!quotes.length) {
    if ($('quoteTxt')) $('quoteTxt').textContent = 'بعد ما ضفت اقتباسات';
    if ($('quoteBy')) $('quoteBy').textContent = '';
    return;
  }
  qi = ((qi % quotes.length) + quotes.length) % quotes.length;
  if ($('quoteTxt')) $('quoteTxt').textContent = '«' + quotes[qi].q + '»';
  if ($('quoteBy')) $('quoteBy').textContent = quotes[qi].a ? '— ' + quotes[qi].a : '';
}
function nextQuote(){
  if (!quotes.length) return;
  qi = (qi + 1) % quotes.length;
  drawQuote();
}
function addQuote(){
  let q = prompt('اكتب الاقتباس');
  if (!q) return;
  let a = prompt('من قائله؟ (اختياري)') || '';
  quotes.push({q, a});
  qi = quotes.length - 1;
  store('quotes', quotes);
  drawQuote();
}
function delQuote(){
  if (!quotes.length) return;
  quotes.splice(qi, 1);
  store('quotes', quotes);
  drawQuote();
}// ===== الصفحات الرئيسية =====
function renderAll(){
  renderSubjects();
  drawLecs();
  drawQAs();
  drawQs();
  drawExams();
  drawImgs();
  drawFinal();
  drawFolders();
  drawQuote();
  drawStudy();
}

// ===== المواد =====
function renderSubjects(){
  let num = $('num');
  let list = $('list');
  if (!num || !list) return;
  num.textContent = subjects.length + ' مواد';
  list.innerHTML = subjects.length ? subjects.map((s, i) => `
    <div class="card">
      <h3>${s.ar}</h3>
      <small style="color:var(--accent)">${s.en || ''}</small>
      <div style="margin-top:10px">
        ${(s.pdfs || []).map((p, j) => `
          📄 ${p.name}
          <a class="dl" href="${p.data}" download="${p.name}">⬇ تحميل</a>
          <button class="dl" onclick="downloadFile('${p.data}','${p.name}','device')">📱 الجهاز</button>
          <button class="dl" onclick="downloadFile('${p.data}','${p.name}','inside')">💾 التطبيق</button>
          <button class="btn small del ownerOnly" onclick="delPdf(${i},${j})">🗑</button>
        `).join('<br>') || '<p style="opacity:.6">No PDF files yet</p>'}
      </div>
      <div style="margin-top:10px">
        <button class="btn small ownerOnly" onclick="renameS(${i})">✏️ تعديل</button>
        <button class="btn small del ownerOnly" onclick="delS(${i})">🗑 حذف</button>
        <label class="btn small ownerOnly" style="display:inline-block;cursor:pointer">
          📄 + رفع PDF
          <input type="file" accept="application/pdf" multiple hidden onchange="addPdf(${i},this)">
        </label>
        <button class="btn small ownerOnly" onclick="addDrivePdf(${i})">☁️ Drive</button>
      </div>
    </div>
  `).join('') : '<p style="text-align:center;opacity:.6">ماكو مواد بعد</p>';
}
function saveS(){ store('subjects', subjects); renderSubjects(); }
function addSubject(){
  let ar = prompt('اسم المادة بالعربي');
  if (!ar) return;
  subjects.push({ar, en: prompt('English name') || '', pdfs: []});
  saveS();
}
function delS(i){
  if (!confirm('حذف المادة وكل ملفاتها؟')) return;
  subjects.splice(i, 1);
  saveS();
}
function renameS(i){
  let ar = prompt('اسم المادة', subjects[i].ar);
  if (ar) subjects[i].ar = ar;
  let en = prompt('English name', subjects[i].en || '');
  if (en !== null) subjects[i].en = en;
  saveS();
}
function delPdf(i, j){
  if (!confirm('حذف الملف؟')) return;
  subjects[i].pdfs.splice(j, 1);
  saveS();
}
function addPdf(i, input){
  let files = [...input.files];
  input.value = '';
  files.forEach(f => {
    if (f.size > 5000000) {
      alert('الملف كبير، استخدم Google Drive');
      return;
    }
    let r = new FileReader();
    r.onload = e => {
      (subjects[i].pdfs = subjects[i].pdfs || []).push({
        name: f.name,
        data: e.target.result
      });
      saveS();
    };
    r.readAsDataURL(f);
  });
}
function addDrivePdf(i){
  let u = prompt('رابط Google Drive');
  if (!u) return;
  let m = u.match(/\/d\/([\w-]+)/) || u.match(/[?&]id=([\w-]+)/);
  if (!m) return alert('رابط غلط');
  let name = prompt('اسم الملف') || 'ملف PDF';
  (subjects[i].pdfs = subjects[i].pdfs || []).push({
    name,
    data: 'https://drive.google.com/uc?export=download&id=' + m[1]
  });
  saveS();
}

// ===== المحاضرات =====
function drawLecs(){
  let el = $('lecList');
  if (!el) return;
  let filtered = lecs.filter(l => (l.subj || 'عام') === cur.lectures);
  el.innerHTML = filtered.map((l, idx) => {
    let i = lecs.indexOf(l);
    return `
      <div class="card">
        <h3>${l.title}</h3>
        ${l.yt 
          ? `<iframe src="https://www.youtube.com/embed/${l.yt}" allowfullscreen></iframe>
             <a class="dl" href="https://youtu.be/${l.yt}" target="_blank">▶️ يوتيوب</a>`
          : `<video src="${l.data}" controls></video>
             <button class="dl" onclick="downloadFile('${l.data}','${l.title}.mp4','inside')">💾 داخل التطبيق</button>
             <button class="dl" onclick="downloadFile('${l.data}','${l.title}.mp4','device')">📱 على الجهاز</button>`
        }
        <button class="btn small del ownerOnly" onclick="delLec(${i})">🗑 حذف</button>
      </div>
    `;
  }).join('') || '<p style="text-align:center;opacity:.6">ماكو محاضرات بعد</p>';
}
function saveLecs(){ store('lectures', lecs); drawLecs(); }
function delLec(i){
  if (!confirm('حذف المحاضرة؟')) return;
  lecs.splice(i, 1);
  saveLecs();
}
function addYoutube(){
  let u = prompt('رابط اليوتيوب');
  if (!u) return;
  let m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?[^ ]*v=|shorts\/|embed\/|live\/|v\/))([\w-]{6,})/);
  if (!m) return alert('رابط غلط');
  lecs.push({subj: cur.lectures, title: prompt('عنوان المحاضرة') || 'محاضرة', yt: m[1]});
  saveLecs();
}
function uploadVids(input){
  let files = [...input.files];
  input.value = '';
  files.forEach(f => {
    if (f.size > 6000000) {
      alert('الفيديو كبير، استخدم Google Drive');
      return;
    }
    let r = new FileReader();
    r.onload = e => {
      lecs.push({subj: cur.lectures, title: f.name, data: e.target.result});
      saveLecs();
    };
    r.readAsDataURL(f);
  });
}
function addLecDrive(){
  let u = prompt('رابط فيديو Google Drive');
  if (!u) return;
  let m = u.match(/\/d\/([\w-]+)/) || u.match(/[?&]id=([\w-]+)/);
  if (!m) return alert('رابط غلط');
  lecs.push({
    subj: cur.lectures,
    title: prompt('العنوان') || 'محاضرة',
    data: 'https://drive.google.com/uc?export=download&id=' + m[1]
  });
  saveLecs();
}

// ===== الأسئلة =====
function drawQAs(){
  let el = $('qaList');
  if (!el) return;
  let filtered = qas.filter(q => (q.subj || 'عام') === cur.questions);
  el.innerHTML = filtered.map(q => {
    let i = qas.indexOf(q);
    return `
      <div class="card">
        <h3>❓ ${q.q}</h3>
        <button class="btn small" onclick="this.nextElementSibling.style.display='block'">👀 الجواب</button>
        <p style="display:none;color:var(--accent)">✅ ${q.a}</p>
        <button class="btn small del ownerOnly" onclick="delQA(${i})">🗑</button>
      </div>
    `;
  }).join('') || '<p style="text-align:center;opacity:.6">ماكو أسئلة</p>';
}
function delQA(i){ qas.splice(i, 1); store('qas', qas); drawQAs(); }
function addQA(){
  let q = prompt('السؤال');
  if (!q) return;
  let a = prompt('الجواب');
  if (!a) return;
  qas.push({subj: cur.questions, q, a});
  store('qas', qas);
  drawQAs();
}
function drawQs(){
  let el = $('qaList');
  if (!el) return;
  let filtered = qs.filter(q => (q.subj || 'عام') === cur.questions);
  el.innerHTML = filtered.map(q => {
    let i = qs.indexOf(q);
    if (q.type && q.type.startsWith('image')) {
      return `<figure style="margin:12px 0"><img src="${q.data}" style="width:100%;border-radius:14px" onclick="viewerImg.src=this.src;viewerDl.href=this.src;viewer.style.display='flex'"><button class="dl" onclick="downloadFile('${q.data}','${q.name}','device')">📱 الجهاز</button></figure>`;
    }
    return `<div style="margin:10px 0">📄 ${q.name} <a class="dl" href="${q.data}" download>⬇</a></div>`;
  }).join('');
}

// ===== الاختبارات =====
function drawExams(){
  let el = $('examList');
  if (!el) return;
  let filtered = exams.filter(e => (e.subj || 'عام') === cur.exams);
  el.innerHTML = filtered.map(e => {
    let i = exams.indexOf(e);
    return `
      <div class="card">
        <h3>${e.q}</h3>
        ${e.opts.map((o, j) => `<button class="opt" onclick="answerExam(this,${i},${j})">${o}</button>`).join('')}
        <button class="btn small del ownerOnly" onclick="delExam(${i})">🗑</button>
      </div>
    `;
  }).join('') || '<p style="text-align:center;opacity:.6">ماكو اختبارات</p>';
}
function answerExam(btn, i, j){
  [...btn.parentElement.querySelectorAll('.opt')].forEach((b, k) => {
    b.classList.remove('correct', 'wrong');
    if (k === exams[i].correct) b.classList.add('correct');
  });
  if (j !== exams[i].correct) btn.classList.add('wrong');
}
function delExam(i){ exams.splice(i, 1); store('exams', exams); drawExams(); }
function addExam(){
  let q = prompt('السؤال');
  if (!q) return;
  let opts = [prompt('خيار 1'), prompt('خيار 2'), prompt('خيار 3')];
  if (opts.some(o => !o)) return;
  let c = +prompt('رقم الصح (1-3)') - 1;
  if (c < 0 || c > 2) return alert('اكتب 1 أو 2 أو 3');
  exams.push({subj: cur.exams, q, opts, correct: c});
  store('exams', exams);
  drawExams();
}

// ===== تسخيت =====
function drawImgs(){
  let el = $('gallery');
  if (!el) return;
  let filtered = imgs.filter(x => String((x.subj || 'عام')).trim() === String(cur.taskheet).trim());
  el.innerHTML = filtered.map((x, idx) => {
    let i = imgs.indexOf(x);
    let src = typeof x === 'string' ? x : x.src;
    return `
      <figure>
        <img src="${src}" onclick="viewerImg.src=this.src;viewerDl.href=this.src;viewer.style.display='flex'">
        <button class="dl" onclick="downloadFile('${src}','image-${i}.jpg','device')">📱 الجهاز</button>
        <button class="btn small del ownerOnly" onclick="delImg(${i})">🗑</button>
      </figure>
    `;
  }).join('') || '<p style="text-align:center;opacity:.6">ماكو صور</p>';
}
function delImg(i){ imgs.splice(i, 1); store('taskheetImgs', imgs); drawImgs(); }
function uploadImgs(input){
  let files = [...input.files];
  input.value = '';
  files.forEach(f => {
    let r = new FileReader();
    r.onload = e => {
      imgs.push({src: e.target.result, subj: cur.taskheet});
      store('taskheetImgs', imgs);
      drawImgs();
    };
    r.readAsDataURL(f);
  });
}

// ===== يوم الفاينل =====
function drawFinal(){
  let el = $('finalList');
  if (!el) return;
  el.innerHTML = finalSubs.length ? finalSubs.map((s, i) => `
    <div class="card">
      <h3>📚 ${s.ar}</h3>
      <div>${(s.items || []).map((x, j) => {
        if (x.type === 'yt') {
          return `<div style="margin:14px 0"><h3>${x.name}</h3><iframe src="https://www.youtube.com/embed/${x.yt}" allowfullscreen></iframe></div>`;
        }
        if (x.type === 'video') {
          return `<div style="margin:14px 0"><h3>🎬 ${x.name}</h3><video src="${x.data}" controls></video><button class="dl" onclick="downloadFile('${x.data}','${x.name}.mp4','device')">📱 الجهاز</button></div>`;
        }
        return `<div style="margin:10px 0">📄 ${x.name} <a class="dl" href="${x.data}" download>⬇</a></div>`;
      }).join('')}</div>
      <div style="margin-top:10px">
        <button class="btn small del ownerOnly" onclick="delFinalSub(${i})">🗑</button>
      </div>
    </div>
  `).join('') : '<p style="text-align:center;opacity:.6">ماكو مواد</p>';
}
function saveFinal(){ store('finalSubs', finalSubs); drawFinal(); }
function addFinalSub(){
  let ar = prompt('اسم المادة');
  if (!ar) return;
  finalSubs.push({ar, items: []});
  saveFinal();
}
function delFinalSub(i){
  if (!confirm('حذف المادة؟')) return;
  finalSubs.splice(i, 1);
  saveFinal();
}

// ===== المجلدات =====
function drawFolders(){
  ['lectures', 'questions', 'exams', 'taskheet'].forEach(sec => {
    let el = $('fold-' + sec);
    if (!el) return;
    let folders = ['عام', ...(secSubjects[sec] || [])];
    if (!folders.includes(cur[sec])) cur[sec] = 'عام';
    el.innerHTML = folders.map(n => `
      <button class="btn small" style="${cur[sec]==n?'background:var(--accent);color:#111':''}" onclick="pickSub('${sec}','${n}')">${n}</button>
    `).join(' ') + `<p style="opacity:.7;font-size:12px;margin-top:10px">داخل: <b>${cur[sec]}</b></p>`;
  });
}
function pickSub(sec, n){
  cur[sec] = n;
  drawFolders();
  drawLecs(); drawQAs(); drawQs(); drawExams(); drawImgs();
}

// ===== التحميل (Capacitor) =====
async function downloadFile(url, filename, mode){
  try {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      const {Filesystem, Directory} = window.Capacitor.Plugins;
      let blob;
      if (url.startsWith('data:')) {
        blob = await (await fetch(url)).blob();
      } else {
        blob = await (await fetch(url)).blob();
      }
      let base64 = await new Promise((res, rej) => {
        let r = new FileReader();
        r.onload = () => res(r.result.split(',')[1]);
        r.onerror = rej;
        r.readAsDataURL(blob);
      });
      let dir = mode === 'inside' ? Directory.Data : Directory.Documents;
      await Filesystem.writeFile({
        path: 'downloads/' + filename,
        data: base64,
        directory: dir,
        recursive: true
      });
      alert('✅ تم التحميل: ' + filename);
    } else {
      // متصفح عادي
      let a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
    }
  } catch(e) {
    alert('❌ فشل: ' + e.message);
  }
}

// ===== GitHub Sync =====
function linkGithub(){
  let t = prompt('الصق توكن GitHub:');
  if (t) {
    localStorage.setItem('ghToken', t.trim());
    alert('✅ تم الربط');
    pushData();
  }
}
let pushTimer;
function pushData(){
  let token = localStorage.getItem('ghToken');
  if (!token || !document.body.classList.contains('owner')) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    try {
      let data = {
        updated: Date.now(),
        subjects, lecs, qas, qs, exams, imgs, finalSubs, quotes
      };
      let content = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
      let headers = {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json'
      };
      let sha;
      let r = await fetch(`https://api.github.com/repos/${REPO}/contents/${DATA_FILE}`, {headers});
      if (r.ok) sha = (await r.json()).sha;
      await fetch(`https://api.github.com/repos/${REPO}/contents/${DATA_FILE}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({message: 'تحديث البيانات', content, sha})
      });
      console.log('✅ تم الرفع لـ GitHub');
    } catch(e) {
      console.error('فشل الرفع:', e);
    }
  }, 1000);
}
async function pullData(){
  try {
    let r = await fetch(`https://raw.githubusercontent.com/${REPO}/main/${DATA_FILE}?t=${Date.now()}`, {cache: 'no-store'});
    if (!r.ok) return;
    let d = await r.json();
    if (d.subjects) subjects = d.subjects;
    if (d.lecs) lecs = d.lecs;
    if (d.qas) qas = d.qas;
    if (d.qs) qs = d.qs;
    if (d.exams) exams = d.exams;
    if (d.imgs) imgs = d.imgs;
    if (d.finalSubs) finalSubs = d.finalSubs;
    if (d.quotes) quotes = d.quotes;
    localStorage.setItem('subjects', JSON.stringify(subjects));
    localStorage.setItem('lectures', JSON.stringify(lecs));
    localStorage.setItem('qas', JSON.stringify(qas));
    localStorage.setItem('exams', JSON.stringify(exams));
    localStorage.setItem('taskheetImgs', JSON.stringify(imgs));
    localStorage.setItem('finalSubs', JSON.stringify(finalSubs));
    localStorage.setItem('quotes', JSON.stringify(quotes));
    renderAll();
  } catch(e) {
    console.log('لا يوجد اتصال');
  }
}

// ===== التشغيل =====
document.addEventListener('DOMContentLoaded', () => {
  initSplash();
  applyTheme(+localStorage.getItem('myTheme') || 0);
  tick();
  setInterval(tick, 1000);
  drawStudy();
  drawQuote();
  setInterval(nextQuote, 30000);
  pullData();
  renderAll();
  setTimeout(() => pushData(), 3000);
});

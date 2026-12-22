// ===== APP.JS — الذكاء الاصطناعي كروب B =====
'use strict';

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
let downloads = JSON.parse(localStorage.getItem('downloads') || '[]');
let cur = {lectures:'عام', questions:'عام', exams:'عام', taskheet:'عام'};
let qi = 0;

const $ = id => document.getElementById(id);

function store(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    localStorage.setItem('localUpdated', Date.now());
    pushData();
  } catch(e) { alert('الذاكرة ممتلئة'); }
}

function isDrive(url){ return url && url.includes('drive.google.com'); }
function isYoutube(url){ return url && (url.includes('youtube.com') || url.includes('youtu.be')); }
function isVideo(url){ return url && (url.match(/\.(mp4|webm|ogg|mov|m4v)(\?|$)/i) || url.includes('releases/download')); }
function driveId(url){ let m = String(url).match(/[?&]id=([\w-]+)/) || String(url).match(/\/d\/([\w-]+)/); return m ? m[1] : null; }
function driveView(url){ let id = driveId(url); return id ? 'https://drive.google.com/uc?export=download&id=' + id : url; }
function driveEmbed(url){ let id = driveId(url); return id ? 'https://drive.google.com/file/d/' + id + '/preview' : url; }
function youtubeId(url){ let m = String(url).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?[^ ]*v=|shorts\/|embed\/|live\/|v\/))([\w-]{6,})/); return m ? m[1] : null; }

function initSplash() {
  const splash = $('splash'); if (!splash) return;
  setTimeout(() => {
    splash.classList.add('hide');
    setTimeout(() => {
      if (splash && splash.parentNode) splash.remove();
      const app = $('app'); if (app) app.classList.remove('hidden');
    }, 800);
  }, 3000);
}

let ownerClicks = 0;
function initOwner() {
  if (localStorage.getItem('isOwner')) document.body.classList.add('owner');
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
        } else alert('❌ الرمز غلط');
      }
    };
  }
}

function showPage(id, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('on', p.id === id));
  document.querySelectorAll('nav div').forEach(d => d.classList.remove('on'));
  if (el) el.classList.add('on');
  window.scrollTo(0, 0);
  drawFolders();
  if (id === 'downloads') drawDownloads();
}

function tick() {
  let n = new Date();
  if ($('clock')) $('clock').textContent = n.toLocaleTimeString('en-GB');
  if ($('dateLine')) $('dateLine').textContent = n.toLocaleDateString('ar-IQ', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
}

let studySec = +(localStorage.getItem('studySec') || 0);
let studyRun = null;
function drawStudy() {
  let h = String(Math.floor(studySec/3600)).padStart(2,'0');
  let m = String(Math.floor(studySec%3600/60)).padStart(2,'0');
  let x = String(studySec%60).padStart(2,'0');
  if ($('studyT')) $('studyT').textContent = h + ':' + m + ':' + x;
}
function studyToggle() {
  if (studyRun) { clearInterval(studyRun); studyRun = null; $('studyBtn').textContent = '▶️ أكمل المذاكرة'; }
  else { studyRun = setInterval(() => { studySec++; localStorage.setItem('studySec', studySec); drawStudy(); }, 1000); $('studyBtn').textContent = '⏸️ إيقاف'; }
}
function studyReset() { studySec = 0; localStorage.setItem('studySec', 0); drawStudy(); }

const DEFQ = ['العلم في الصغر كالنقش على الحجر','من جدّ وجد، ومن زرع حصد','الوقت كالسيف إن لم تقطعه قطعك','اطلبوا العلم من المهد إلى اللحد'];
quotes = quotes.filter(x => !DEFQ.includes(x.q));
function drawQuote() {
  if (!quotes.length) {
    if ($('quoteTxt')) $('quoteTxt').textContent = 'بعد ما ضفت اقتباسات';
    if ($('quoteBy')) $('quoteBy').textContent = '';
    return;
  }
  qi = ((qi % quotes.length) + quotes.length) % quotes.length;
  if ($('quoteTxt')) $('quoteTxt').textContent = '«' + quotes[qi].q + '»';
  if ($('quoteBy')) $('quoteBy').textContent = quotes[qi].a ? '— ' + quotes[qi].a : '';
}
function nextQuote() { if (!quotes.length) return; qi = (qi + 1) % quotes.length; drawQuote(); }
function addQuote() { let q = prompt('اكتب الاقتباس'); if (!q) return; let a = prompt('من قائله؟ (اختياري)') || ''; quotes.push({q, a}); qi = quotes.length - 1; store('quotes', quotes); drawQuote(); }
function delQuote() { if (!quotes.length) return; quotes.splice(qi, 1); store('quotes', quotes); drawQuote(); }

// ===== التحميلات =====
function addToDownloads(localPath, name, type, size, realPath) {
  if (downloads.some(d => d.localPath === localPath)) return;
  downloads.unshift({
    localPath: localPath,
    realPath: realPath || '',
    name: name,
    type: type || 'file',
    size: size || 0,
    date: Date.now()
  });
  localStorage.setItem('downloads', JSON.stringify(downloads));
  drawDownloads();
}

function drawDownloads() {
  let el = $('downloadsList'); if (!el) return;
  downloads = JSON.parse(localStorage.getItem('downloads') || '[]');
  let totalSize = downloads.reduce((sum, d) => sum + (d.size || 0), 0);
  let sizeText = totalSize > 0 ? (totalSize / 1048576).toFixed(1) + ' MB' : '0 MB';

  let header = `
    <div class="card" style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div style="font-size:14px;opacity:.7">المساحة المستخدمة</div>
          <div style="font-size:24px;font-weight:900;color:var(--accent)">${sizeText}</div>
        </div>
        <div style="font-size:30px">📊</div>
      </div>
      <div style="margin-top:10px;font-size:12px;opacity:.6">${downloads.length} ملف محفوظ</div>
    </div>
  `;

  if (!downloads.length) {
    el.innerHTML = header + '<p style="text-align:center;opacity:.6;padding:30px">ماكو تحميلات بعد<br><small>اضغط 💾 داخل التطبيق على أي فيديو أو PDF</small></p>';
    return;
  }

  el.innerHTML = header + downloads.map((d, i) => `
    <div class="card" style="padding:14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <div style="flex:1">
          <div style="font-weight:800;font-size:14px">${d.type === 'video' ? '🎬' : d.type === 'pdf' ? '📄' : '📎'} ${d.name}</div>
          <div style="font-size:11px;opacity:.5;margin-top:2px">${new Date(d.date).toLocaleDateString('ar-IQ')} • بدون نت ✅</div>
        </div>
        <button onclick="removeDownload(${i})" style="background:#e53935;color:#fff;border:none;width:36px;height:36px;border-radius:50%;font-size:16px;cursor:pointer">🗑</button>
      </div>
      ${d.type === 'video'
        ? `<video src="${d.localPath}" controls style="width:100%;border-radius:14px"></video>`
        : `<a class="dl" href="${d.localPath}" target="_blank" style="display:block;text-align:center;padding:12px;background:var(--accent);color:#111;border-radius:12px;text-decoration:none;font-weight:800">📄 فتح الملف</a>`
      }
    </div>
  `).join('');
}

function removeDownload(i) {
  if (!confirm('حذف الملف؟')) return;
  let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
  let d = dl[i];
  if (d && d.realPath && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
    try { window.Capacitor.Plugins.Filesystem.deleteFile({ path: d.realPath }).catch(() => {}); } catch(e) {}
  }
  dl.splice(i, 1);
  localStorage.setItem('downloads', JSON.stringify(dl));
  downloads = dl;
  drawDownloads();
}

function clearDownloads() {
  let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
  if (!dl.length) return;
  if (!confirm('حذف كل التحميلات؟')) return;
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
    dl.forEach(d => {
      if (d.realPath) {
        try { window.Capacitor.Plugins.Filesystem.deleteFile({ path: d.realPath }).catch(() => {}); } catch(e) {}
      }
    });
  }
  localStorage.setItem('downloads', '[]');
  downloads = [];
  drawDownloads();
}

async function downloadFile(url, filename, mode){
  try {
    if (mode === 'device') {
      let a = document.createElement('a');
      a.href = url; a.download = filename; a.click();
      alert('✅ جاي ينزل على الجهاز: ' + filename + '\n📂 شوفه في مجلد Downloads');
      return;
    }

    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      const Filesystem = window.Capacitor.Plugins.Filesystem;
      let blob = await (await fetch(url)).blob();
      let base64 = await new Promise((res, rej) => {
        let r = new FileReader();
        r.onload = () => res(r.result.split(',')[1]);
        r.onerror = rej;
        r.readAsDataURL(blob);
      });
      let dir = 'DATA';
      let path = 'downloads/' + filename.replace(/[^\w.\-]+/g, '_');
      let result = await Filesystem.writeFile({
        path: path, data: base64, directory: dir, recursive: true
      });
      let fileUrl = result.uri;
      if (window.Capacitor.convertFileSrc) fileUrl = window.Capacitor.convertFileSrc(result.uri);
      let type = filename.match(/\.(mp4|webm|mov|m4v)$/i) ? 'video' : filename.match(/\.pdf$/i) ? 'pdf' : 'file';
      addToDownloads(fileUrl, filename, type, blob.size, path);
      alert('✅ تم التحميل داخل التطبيق: ' + filename + '\n📱 يشتغل بدون نت');
    } else {
      let a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    }
  } catch(e) { alert('❌ فشل: ' + e.message); }
}// ===== المواد =====
function renderSubjects() {
  let num = $('num'), list = $('list');
  if (!num || !list) return;
  num.textContent = subjects.length + ' مواد';
  list.innerHTML = subjects.length ? subjects.map((s, i) => `
    <div class="card">
      <h3>${s.ar}</h3>
      <small style="color:var(--accent)">${s.en || ''}</small>
      <div style="margin-top:10px">
        ${(s.pdfs || []).map((p, j) => `
          📄 ${p.name}
          <a class="dl" href="${driveView(p.data)}" download="${p.name}">⬇ تحميل</a>
          <button class="dl" onclick="downloadFile('${driveView(p.data)}','${p.name}','device')">📱 الجهاز</button>
          <button class="dl" onclick="downloadFile('${driveView(p.data)}','${p.name}','inside')">💾 التطبيق</button>
          <button class="btn small del ownerOnly" onclick="delPdf(${i},${j})">🗑</button>
        `).join('<br>') || '<p style="opacity:.6">No PDF files yet</p>'}
      </div>
      <div style="margin-top:10px">
        <button class="btn small ownerOnly" onclick="renameS(${i})">✏️ تعديل</button>
        <button class="btn small del ownerOnly" onclick="delS(${i})">🗑 حذف</button>
        <button class="btn small ownerOnly" onclick="addPdfByUrl(${i})">🔗 إضافة PDF برابط</button>
        <label class="btn small ownerOnly" style="display:inline-block;cursor:pointer">
          📄 + رفع PDF
          <input type="file" accept="application/pdf" multiple hidden onchange="addPdf(${i},this)">
        </label>
      </div>
    </div>
  `).join('') : '<p style="text-align:center;opacity:.6">ماكو مواد بعد</p>';
}
function saveS(){ store('subjects', subjects); renderSubjects(); }
function addSubject(){ let ar = prompt('اسم المادة بالعربي'); if (!ar) return; subjects.push({ar, en: prompt('English name') || '', pdfs: []}); saveS(); }
function delS(i){ if (!confirm('حذف المادة؟')) return; subjects.splice(i, 1); saveS(); }
function renameS(i){ let ar = prompt('اسم المادة', subjects[i].ar); if (ar) subjects[i].ar = ar; let en = prompt('English name', subjects[i].en || ''); if (en !== null) subjects[i].en = en; saveS(); }
function delPdf(i, j){ if (!confirm('حذف الملف؟')) return; subjects[i].pdfs.splice(j, 1); saveS(); }
function addPdfByUrl(i){ let u = prompt('الصق رابط PDF'); if (!u) return; let name = prompt('اسم الملف') || 'ملف PDF'; (subjects[i].pdfs = subjects[i].pdfs || []).push({ name, data: u.trim() }); saveS(); alert('✅ انضاف'); }
async function addPdf(i, input){
  let files = [...input.files]; input.value = ''; if (!files.length) return;
  if (!localStorage.getItem('ghToken')) { alert('اربط GitHub أول'); return; }
  for (let f of files) {
    if (f.size > 2000000) { if (confirm('الملف كبير. ترفعه على Drive؟')) { let u = prompt('رابط PDF'); if (u) { (subjects[i].pdfs = subjects[i].pdfs || []).push({ name: f.name, data: u.trim() }); saveS(); } } continue; }
    let url = await uploadToGithub(f, 'files');
    if (url) { (subjects[i].pdfs = subjects[i].pdfs || []).push({ name: f.name, data: url }); saveS(); alert('✅ انرفع'); }
  }
}

// ===== المحاضرات =====
function drawLecs(){
  let el = $('lecList'); if (!el) return;
  let filtered = lecs.filter(l => (l.subj || 'عام') === cur.lectures);
  el.innerHTML = filtered.map(l => {
    let i = lecs.indexOf(l);
    return `
      <div class="card">
        <h3>${l.title}</h3>
        ${l.yt 
          ? `<iframe src="https://www.youtube.com/embed/${l.yt}" allowfullscreen></iframe>
             <a class="dl" href="https://youtu.be/${l.yt}" target="_blank">▶️ يوتيوب</a>`
          : isDrive(l.data)
            ? `<iframe src="${driveEmbed(l.data)}" allow="autoplay" allowfullscreen style="width:100%;aspect-ratio:16/9;border:none;border-radius:14px"></iframe>
               <a class="dl" href="${driveView(l.data)}" target="_blank">⬇ فتح من Drive</a>`
            : isYoutube(l.data)
              ? `<iframe src="https://www.youtube.com/embed/${youtubeId(l.data)}" allowfullscreen></iframe>
                 <a class="dl" href="${l.data}" target="_blank">▶️ يوتيوب</a>`
              : `<video src="${l.data}" controls preload="metadata" style="width:100%;border-radius:14px"></video>
                 <button class="dl" onclick="downloadFile('${l.data}','${l.title}.mp4','inside')">💾 داخل التطبيق</button>
                 <button class="dl" onclick="downloadFile('${l.data}','${l.title}.mp4','device')">📱 على الجهاز</button>`
        }
        <button class="btn small del ownerOnly" onclick="delLec(${i})">🗑 حذف</button>
      </div>
    `;
  }).join('') || '<p style="text-align:center;opacity:.6">ماكو محاضرات بعد</p>';
}
function saveLecs(){ store('lectures', lecs); drawLecs(); }
function delLec(i){ if (!confirm('حذف المحاضرة؟')) return; lecs.splice(i, 1); saveLecs(); }
function addYoutube(){ let u = prompt('رابط اليوتيوب'); if (!u) return; let m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?[^ ]*v=|shorts\/|embed\/|live\/|v\/))([\w-]{6,})/); if (!m) return alert('رابط غلط'); lecs.push({subj: cur.lectures, title: prompt('العنوان') || 'محاضرة', yt: m[1]}); saveLecs(); }
async function uploadVids(input){
  let files = [...input.files]; input.value = ''; if (!files.length) return;
  if (!localStorage.getItem('ghToken')) { alert('اربط GitHub أول'); return; }
  for (let f of files) {
    if (f.size > 2000000) { if (confirm('الفيديو كبير. ترفعه على Drive؟')) { let u = prompt('رابط الفيديو'); if (u) { lecs.push({subj: cur.lectures, title: f.name, data: u.trim()}); saveLecs(); } } continue; }
    let url = await uploadToGithub(f, 'videos');
    if (url) { lecs.push({subj: cur.lectures, title: f.name, data: url}); saveLecs(); alert('✅ انرفع'); }
  }
}
function addLecDrive(){ let u = prompt('الصق رابط الفيديو'); if (!u) return; lecs.push({subj: cur.lectures, title: prompt('العنوان') || 'محاضرة', data: u.trim()}); saveLecs(); alert('✅ انضافت'); }

// ===== الأسئلة =====
function drawQAs(){
  let el = $('qaList'); if (!el) return;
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
function addQA(){ let q = prompt('السؤال'); if (!q) return; let a = prompt('الجواب'); if (!a) return; qas.push({subj: cur.questions, q, a}); store('qas', qas); drawQAs(); }
function drawQs(){
  let el = $('qaList'); if (!el) return;
  let filtered = qs.filter(q => (q.subj || 'عام') === cur.questions);
  el.innerHTML = filtered.map(q => {
    if (q.type && q.type.startsWith('image')) {
      return `<figure style="margin:12px 0"><img src="${q.data}" style="width:100%;border-radius:14px" onclick="viewerImg.src=this.src;viewerDl.href=this.src;viewer.style.display='flex'"><button class="dl" onclick="downloadFile('${q.data}','${q.name}','device')">📱 الجهاز</button></figure>`;
    }
    return `<div style="margin:10px 0">📄 ${q.name} <a class="dl" href="${q.data}" download>⬇</a></div>`;
  }).join('');
}

// ===== الاختبارات =====
function drawExams(){
  let el = $('examList'); if (!el) return;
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
function addExam(){ let q = prompt('السؤال'); if (!q) return; let opts = [prompt('خيار 1'), prompt('خيار 2'), prompt('خيار 3')]; if (opts.some(o => !o)) return; let c = +prompt('رقم الصح (1-3)') - 1; if (c < 0 || c > 2) return alert('اكتب 1-3'); exams.push({subj: cur.exams, q, opts, correct: c}); store('exams', exams); drawExams(); }

// ===== تسخيت =====
function drawImgs(){
  let el = $('gallery'); if (!el) return;
  let filtered = imgs.filter(x => String((x.subj || 'عام')).trim() === String(cur.taskheet).trim());
  el.innerHTML = filtered.map(x => {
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
async function uploadImgs(input){
  let files = [...input.files]; input.value = ''; if (!files.length) return;
  if (!localStorage.getItem('ghToken')) { alert('اربط GitHub أول'); return; }
  for (let f of files) {
    if (f.size > 2000000) { alert('الصورة كبيرة'); continue; }
    let url = await uploadToGithub(f, 'images');
    if (url) { imgs.push({src: url, subj: cur.taskheet}); store('taskheetImgs', imgs); drawImgs(); }
  }
}

// ===== يوم الفاينل =====
function drawFinal(){
  let el = $('finalList'); if (!el) return;
  el.innerHTML = finalSubs.length ? finalSubs.map((s, i) => `
    <div class="card">
      <h3>📚 ${s.ar}</h3>
      <div>${(s.items || []).map((x, j) => {
        if (x.type === 'yt') return `<div style="margin:14px 0"><h3>${x.name}</h3><iframe src="https://www.youtube.com/embed/${x.yt}" allowfullscreen></iframe></div>`;
        if (x.type === 'video') {
          if (isDrive(x.data)) return `<div style="margin:14px 0"><h3>🎬 ${x.name}</h3><iframe src="${driveEmbed(x.data)}" allow="autoplay" allowfullscreen style="width:100%;aspect-ratio:16/9;border:none;border-radius:14px"></iframe><a class="dl" href="${driveView(x.data)}" target="_blank">⬇ فتح من Drive</a></div>`;
          return `<div style="margin:14px 0"><h3>🎬 ${x.name}</h3><video src="${x.data}" controls style="width:100%;border-radius:14px"></video><button class="dl" onclick="downloadFile('${x.data}','${x.name}.mp4','device')">📱 الجهاز</button></div>`;
        }
        return `<div style="margin:10px 0">📄 ${x.name} <a class="dl" href="${driveView(x.data)}" download>⬇</a></div>`;
      }).join('')}</div>
      <div style="margin-top:10px">
        <button class="btn small del ownerOnly" onclick="delFinalSub(${i})">🗑</button>
      </div>
    </div>
  `).join('') : '<p style="text-align:center;opacity:.6">ماكو مواد</p>';
}
function saveFinal(){ store('finalSubs', finalSubs); drawFinal(); }
function addFinalSub(){ let ar = prompt('اسم المادة'); if (!ar) return; finalSubs.push({ar, items: []}); saveFinal(); }
function delFinalSub(i){ if (!confirm('حذف المادة؟')) return; finalSubs.splice(i, 1); saveFinal(); }

// ===== المجلدات =====
function drawFolders(){
  ['lectures', 'questions', 'exams', 'taskheet'].forEach(sec => {
    let el = $('fold-' + sec); if (!el) return;
    let folders = ['عام', ...(secSubjects[sec] || [])];
    if (!folders.includes(cur[sec])) cur[sec] = 'عام';
    el.innerHTML = folders.map(n => `
      <button class="btn small" style="${cur[sec]==n?'background:var(--accent);color:#111':''}" onclick="pickSub('${sec}','${n}')">${n}</button>
    `).join(' ')
      + (cur[sec] != 'عام' ? `<button class="btn small del ownerOnly" onclick="delSecSub('${sec}')">🗑 حذف ${cur[sec]}</button>` : '')
      + `<p style="opacity:.7;font-size:12px;margin-top:10px">داخل: <b>${cur[sec]}</b></p>`
      + `<button class="btn small ownerOnly" onclick="addSecSub('${sec}')">+ إضافة مادة</button>`;
  });
}
function pickSub(sec, n){ cur[sec] = n; drawFolders(); drawLecs(); drawQAs(); drawQs(); drawExams(); drawImgs(); }
function addSecSub(sec){
  let ar = prompt('اسم المادة الجديدة'); if (!ar) return;
  ar = ar.trim();
  secSubjects[sec] = secSubjects[sec] || [];
  if (!secSubjects[sec].includes(ar)) secSubjects[sec].push(ar);
  store('secSubjects', secSubjects);
  cur[sec] = ar;
  drawFolders();
  pickSub(sec, ar);
  alert('✅ انضافت: ' + ar);
}
function delSecSub(sec){
  let n = cur[sec]; if (n == 'عام') return;
  if (!confirm('حذف مادة ' + n + '؟')) return;
  secSubjects[sec] = (secSubjects[sec] || []).filter(x => x != n);
  if (sec == 'lectures') { lecs = lecs.filter(x => (x.subj || 'عام') != n); store('lectures', lecs); drawLecs(); }
  if (sec == 'questions') { qas = qas.filter(x => (x.subj || 'عام') != n); store('qas', qas); drawQAs(); }
  if (sec == 'exams') { exams = exams.filter(x => (x.subj || 'عام') != n); store('exams', exams); drawExams(); }
  if (sec == 'taskheet') { imgs = imgs.filter(x => ((typeof x == 'string' ? 'عام' : x.subj) || 'عام') != n); store('taskheetImgs', imgs); drawImgs(); }
  cur[sec] = 'عام';
  store('secSubjects', secSubjects);
  drawFolders();
  pickSub(sec, 'عام');
}

// ===== رفع GitHub =====
async function uploadToGithub(file, prefix) {
  let token = localStorage.getItem('ghToken');
  if (!token) { alert('اربط GitHub أول'); return null; }
  return new Promise((resolve) => {
    let reader = new FileReader();
    reader.onload = async () => {
      try {
        let base64 = reader.result.split(',')[1];
        let cleanName = file.name.replace(/[^\w.\-]+/g, '_');
        let path = prefix + '/' + Date.now() + '-' + cleanName;
        let res = await fetch('https://api.github.com/repos/' + REPO + '/contents/' + path, {
          method: 'PUT',
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
          body: JSON.stringify({ message: 'رفع ' + file.name, content: base64 })
        });
        if (!res.ok) { alert('فشل الرفع: ' + res.status); resolve(null); return; }
        resolve('https://raw.githubusercontent.com/' + REPO + '/main/' + path);
      } catch(e) { alert('خطأ: ' + e.message); resolve(null); }
    };
    reader.readAsDataURL(file);
  });
}// ===== GitHub Sync =====
function linkGithub(){ let t = prompt('الصق توكن GitHub:'); if (t) { localStorage.setItem('ghToken', t.trim()); alert('✅ تم الربط'); pushData(); } }
let pushTimer;
function pushData(){
  let token = localStorage.getItem('ghToken');
  if (!token || !document.body.classList.contains('owner')) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    try {
      let data = { updated: Date.now(), subjects, lecs, qas, qs, exams, imgs, finalSubs, quotes, secSubjects };
      let content = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
      let headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
      let sha;
      let r = await fetch(`https://api.github.com/repos/${REPO}/contents/${DATA_FILE}`, {headers});
      if (r.ok) sha = (await r.json()).sha;
      await fetch(`https://api.github.com/repos/${REPO}/contents/${DATA_FILE}`, {
        method: 'PUT', headers,
        body: JSON.stringify({message: 'تحديث البيانات', content, sha})
      });
    } catch(e) {}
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
    if (d.secSubjects) secSubjects = d.secSubjects;
    localStorage.setItem('subjects', JSON.stringify(subjects));
    localStorage.setItem('lectures', JSON.stringify(lecs));
    localStorage.setItem('qas', JSON.stringify(qas));
    localStorage.setItem('exams', JSON.stringify(exams));
    localStorage.setItem('taskheetImgs', JSON.stringify(imgs));
    localStorage.setItem('finalSubs', JSON.stringify(finalSubs));
    localStorage.setItem('quotes', JSON.stringify(quotes));
    localStorage.setItem('secSubjects', JSON.stringify(secSubjects));
    renderAll();
  } catch(e) {}
}

// ===== التشغيل =====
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
  drawDownloads();
}

document.addEventListener('DOMContentLoaded', () => {
  initSplash();
  initOwner();
  tick();
  setInterval(tick, 1000);
  drawStudy();
  drawQuote();
  drawDownloads();
  setInterval(nextQuote, 30000);
  pullData();
  renderAll();
  setTimeout(() => { if (window.restoreWinterState) window.restoreWinterState(); }, 500);
  setTimeout(() => pushData(), 3000);
});

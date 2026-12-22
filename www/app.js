function byId(id){return document.getElementById(id);}
var ADMIN_PIN='2026';
var DB_NAME='edison_db';
var STORE_NAME='downloads';
var PDF_STORE='pdfs';

var isAdmin=false;
try{isAdmin=localStorage.getItem('drAliAdmin')==='1';}catch(e){}
var githubToken='';
try{githubToken=localStorage.getItem('drAliGHToken')||'';}catch(e){}

var defaultTeachers=[
  {id:'t1',name:'حسين محمد 2026',subject:'مدرس مادة الفيزياء',avatar:'👨‍🏫',batch:'2026'},
  {id:'t2',name:'حيدر عبدالأئمة 2026',subject:'مدرس مادة الرياضيات',avatar:'👨‍🏫',batch:'2026'},
  {id:'t3',name:'سجاد العبيدي 2026',subject:'مدرس مادة اللغة الإنكليزية',avatar:'👨‍🏫',batch:'2026'},
  {id:'t4',name:'هاشم الغرباوي 2026',subject:'مدرس مادة الكيمياء',avatar:'👨‍🏫',batch:'2026'},
  {id:'t5',name:'علي السوداني 2026',subject:'مدرس مادة الفيزياء',avatar:'👨‍🏫',batch:'2026'},
  {id:'t6',name:'رفل الزبيدي 2026',subject:'مدرسة مادة اللغة العربية',avatar:'👩‍🏫',batch:'2026'}
];
var teachers=defaultTeachers.slice();
var cloudLectures=[];
var currentBatch='2026';
var currentTeacherId=null;
var currentPlayingLecture=null;
var editingLectureId=null;

// ---------- العداد والمذاكرة ----------
var studySeconds=0;
var studyInterval=null;
function updateClock(){
  var d=new Date();
  if(byId('clockDisplay'))byId('clockDisplay').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0');
  if(byId('dateDisplay')){
    var days=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    var months=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
    byId('dateDisplay').textContent=days[d.getDay()]+'، '+d.getDate()+' '+months[d.getMonth()]+' '+d.getFullYear();
  }
}
setInterval(updateClock,1000);
function updateStudyDisplay(){
  var h=String(Math.floor(studySeconds/3600)).padStart(2,'0');
  var m=String(Math.floor((studySeconds%3600)/60)).padStart(2,'0');
  var s=String(studySeconds%60).padStart(2,'0');
  if(byId('studyTimerDisplay'))byId('studyTimerDisplay').textContent=h+':'+m+':'+s;
}
function startStudy(){
  if(studyInterval)return;
  studyInterval=setInterval(function(){studySeconds++;updateStudyDisplay();},1000);
}
function resetStudy(){
  if(studyInterval){clearInterval(studyInterval);studyInterval=null;}
  studySeconds=0;updateStudyDisplay();
}
window.startStudy=startStudy;
window.resetStudy=resetStudy;

var quotes=[
  '«وأسأل نفسك مع شروق الشمس متى ستشرق أنت؟»',
  '«النجاح ليس صدفة، بل نتيجة جهد مستمر.»',
  '«لا تؤجل عمل اليوم إلى الغد، فالوقت يمضي.»',
  '«المذاكرة الصحيحة خير من السهر الطويل بلا فائدة.»',
  '«اعمل بصمت ودع نجاحك يتكلم.»'
];
function newQuote(){if(byId('quoteText'))byId('quoteText').textContent=quotes[Math.floor(Math.random()*quotes.length)];}
window.newQuote=newQuote;

// ---------- IndexedDB ----------
function openDB(){return new Promise(function(resolve,reject){var req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=function(e){var db=e.target.result;if(!db.objectStoreNames.contains(STORE_NAME))db.createObjectStore(STORE_NAME,{keyPath:'id'});if(!db.objectStoreNames.contains(PDF_STORE))db.createObjectStore(PDF_STORE,{keyPath:'id'});};req.onsuccess=function(e){resolve(e.target.result);};req.onerror=function(e){reject(e);};});}
async function saveRecord(store,rec){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(store,'readwrite');tx.objectStore(store).put(rec);tx.oncomplete=resolve;tx.onerror=reject;});}
async function getRecord(store,id){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(store,'readonly');var req=tx.objectStore(store).get(id);req.onsuccess=function(){resolve(req.result||null);};req.onerror=reject;});}
async function getAllRecords(store){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(store,'readonly');var req=tx.objectStore(store).getAll();req.onsuccess=function(){resolve(req.result||[]);};req.onerror=reject;});}
async function deleteRecord(store,id){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=resolve;tx.onerror=reject;});}

// ---------- التنقل ----------
function goTab(name){
  var tabs=['home','lectures','account','downloads','pdfs'];
  for(var i=0;i<tabs.length;i++){
    var sec=byId('tab-'+tabs[i]);
    if(sec){if(tabs[i]===name)sec.classList.remove('hide');else sec.classList.add('hide');}
    var nb=byId('nav-'+tabs[i]);
    if(nb){if(tabs[i]===name)nb.classList.add('active');else nb.classList.remove('active');}
  }
  if(name==='downloads')renderDownloads('saved');
  if(name==='account')updateStorageText();
  if(name==='pdfs')renderPdfLibrary();
  window.scrollTo(0,0);
}
window.goTab=goTab;

// ---------- المسؤول ----------
function updateAdminUI(){
  if(byId('adminBadge'))byId('adminBadge').classList.toggle('hide',!isAdmin);
  if(byId('adminPanel'))byId('adminPanel').classList.toggle('hide',!isAdmin);
  if(byId('enterAdminBox'))byId('enterAdminBox').classList.toggle('hide',isAdmin);
  if(byId('addLectureBtn'))byId('addLectureBtn').classList.toggle('hide',!isAdmin);
  if(byId('addLectureForTeacherBtn'))byId('addLectureForTeacherBtn').classList.toggle('hide',!isAdmin);
  if(byId('accountModeBadge'))byId('accountModeBadge').textContent=isAdmin?'وضع المسؤول (الأستاذ)':'حساب مستخدم';
  if(byId('githubTokenInput'))byId('githubTokenInput').value=githubToken;
}
function enterAdmin(){
  var pin=prompt('أدخل رمز المسؤول:');
  if(pin===ADMIN_PIN){isAdmin=true;try{localStorage.setItem('drAliAdmin','1');}catch(e){}updateAdminUI();}
  else if(pin!==null)alert('الرمز غير صحيح.');
}
window.enterAdmin=enterAdmin;
function exitAdmin(){isAdmin=false;try{localStorage.setItem('drAliAdmin','0');}catch(e){}updateAdminUI();alert('تم الخروج من وضع المسؤول.');}
window.exitAdmin=exitAdmin;
function saveToken(){githubToken=byId('githubTokenInput').value.trim();try{localStorage.setItem('drAliGHToken',githubToken);}catch(e){}byId('syncStatus').textContent='تم حفظ التوكن.';}
window.saveToken=saveToken;

// ---------- عرض المدرسين ----------
function renderTeachers(filterText){
  var grid=byId('teachersGrid');if(!grid)return;grid.innerHTML='';
  var q=(filterText||'').trim().toLowerCase();
  for(var i=0;i<teachers.length;i++){
    var t=teachers[i];
    if(q&&t.name.toLowerCase().indexOf(q)===-1&&t.subject.toLowerCase().indexOf(q)===-1)continue;
    var div=document.createElement('div');div.className='teacherCard';
    div.innerHTML='<div class="teacherTop"><div class="teacherAvatar">'+t.avatar+'</div><div><h4>'+t.name+'</h4><span class="subjectTag">'+t.subject+'</span></div></div><div class="lectCount">'+cloudLectures.filter(function(l){return l.teacherId===t.id;}).length+' محاضرة</div>';
    (function(id){div.onclick=function(){openTeacher(id);};})(t.id);
    grid.appendChild(div);
  }
  if(byId('teachersCount'))byId('teachersCount').textContent=teachers.length+' مدرس';
}
function searchTeachers(){renderTeachers(byId('searchInput').value);}
window.searchTeachers=searchTeachers;

function openTeacher(id){
  var t=null;for(var i=0;i<teachers.length;i++)if(teachers[i].id===id)t=teachers[i];
  if(!t)return;currentTeacherId=id;
  byId('sheetTeacherName').textContent=t.name;byId('sheetSubject').textContent=t.subject;byId('sheetAvatar').textContent=t.avatar;
  renderTeacherLectures(t);byId('teacherSheet').classList.add('on');
}
window.openTeacher=openTeacher;
function closeSheet(){byId('teacherSheet').classList.remove('on');}
window.closeSheet=closeSheet;

function renderTeacherLectures(t){
  var list=byId('teacherLecturesList');list.innerHTML='';
  var lecs=cloudLectures.filter(function(l){return l.teacherId===t.id;});
  if(!lecs.length){list.innerHTML='<div class="card" style="text-align:center;color:var(--muted)">لا توجد محاضرات بعد.</div>';return;}
  lecs.forEach(function(lec){
    var item=document.createElement('div');item.className='lecItem';
    item.innerHTML='<div style="flex:1"><b>'+lec.title+'</b><small>'+lec.url.slice(0,40)+'...</small></div><div class="lecBtns"><button class="miniBtn gold" data-play>▶ تشغيل</button><button class="miniBtn blue" data-dl>⬇️ تنزيل</button></div>';
    item.querySelector('[data-play]').onclick=function(){playLecture(lec);};
    item.querySelector('[data-dl]').onclick=function(){downloadLecture(lec);};
    list.appendChild(item);
  });
}

// ---------- إضافة محاضرة ----------
function openAddModal(lec){
  if(!isAdmin){alert('للمسؤول فقط.');return;}
  editingLectureId=lec?lec.id:null;
  var sel=byId('lecTeacherSelect');sel.innerHTML='';
  teachers.forEach(function(t){var o=document.createElement('option');o.value=t.id;o.textContent=t.name;sel.appendChild(o);});
  byId('lecTitleInput').value=lec?lec.title:'';
  byId('lecUrlInput').value=lec?lec.url:'';
  byId('addModal').classList.add('on');
}
window.openAddModal=openAddModal;
function closeAddModal(){byId('addModal').classList.remove('on');}
window.closeAddModal=closeAddModal;

function saveLecture(){
  var title=byId('lecTitleInput').value.trim();
  var url=byId('lecUrlInput').value.trim();
  var teacherId=byId('lecTeacherSelect').value;
  if(!title||!url){alert('اكتب العنوان والرابط');return;}
  var t=null;teachers.forEach(function(x){if(x.id===teacherId)t=x;});
  var lec={id:editingLectureId||('l'+Date.now()),title:title,url:url,teacherId:teacherId,teacherName:t?t.name:'',batch:currentBatch};
  if(editingLectureId){for(var i=0;i<cloudLectures.length;i++)if(cloudLectures[i].id===editingLectureId){cloudLectures[i]=lec;break;}}
  else cloudLectures.push(lec);
  byId('addModal').classList.remove('on');
  renderTeachers(byId('searchInput').value);
  alert('تمت الإضافة!');
}
window.saveLecture=saveLecture;

// ---------- التشغيل ----------
function getYouTubeEmbed(url){
  var m=url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return m?'https://www.youtube.com/embed/'+m[1]:null;
}
async function playLecture(lec){
  currentPlayingLecture=lec;byId('playerTitle').textContent=lec.title;
  var videoEl=byId('videoEl');var ytFrame=byId('ytFrame');
  var yt=getYouTubeEmbed(lec.url);
  if(yt){
    videoEl.classList.add('hide');ytFrame.classList.remove('hide');
    ytFrame.src=yt+'?autoplay=1';
    byId('playerOverlay').classList.add('on');return;
  }
  videoEl.classList.remove('hide');ytFrame.classList.add('hide');ytFrame.src='';
  var playUrl=lec.url;
  try{var rec=await getRecord(STORE_NAME,lec.id);if(rec&&rec.blob)playUrl=URL.createObjectURL(rec.blob);}catch(e){}
  videoEl.src=playUrl;byId('playerOverlay').classList.add('on');videoEl.play().catch(function(){});
}
window.playLecture=playLecture;
function closePlayer(){try{byId('videoEl').pause();}catch(e){}byId('ytFrame').src='';byId('playerOverlay').classList.remove('on');}
window.closePlayer=closePlayer;
function setSpeed(sp){byId('videoEl').playbackRate=sp;}
window.setSpeed=setSpeed;

// ---------- التنزيل ----------
async function downloadLecture(lec){
  if(!lec||!lec.url)return alert('لا يوجد رابط');
  if(getYouTubeEmbed(lec.url))return alert('فيديو اليوتيوب لا يُنزّل مباشرة، شغّله داخل التطبيق.');
  if(await getRecord(STORE_NAME,lec.id))return alert('محمّلة مسبقاً ✅');
  alert('بدأ التنزيل...');
  try{
    var res=await fetch(lec.url);if(!res.ok)throw new Error('فشل الاتصال');
    var blob=await res.blob();
    await saveRecord(STORE_NAME,{id:lec.id,title:lec.title,url:lec.url,size:blob.size,date:new Date().toISOString(),blob:blob});
    alert('✅ تم الحفظ داخل التطبيق!');
  }catch(e){alert('فشل: '+e.message);}
}
window.downloadLecture=downloadLecture;

// ---------- التحميلات ----------
async function renderDownloads(tab){
  var list=byId('downloadsList');if(!list)return;list.innerHTML='';
  var recs=await getAllRecords(STORE_NAME);
  byId('savedCount').textContent=recs.length;
  byId('progressCount').textContent=0;
  var total=0;recs.forEach(function(r){total+=r.size||0;});
  byId('totalStorageLabel').textContent=(total/1024/1024).toFixed(1)+' MB';
  if(!recs.length){list.innerHTML='<div class="card" style="text-align:center;color:var(--muted)">لا توجد ملفات.</div>';return;}
  recs.forEach(function(r){
    var div=document.createElement('div');div.className='lecItem';
    div.innerHTML='<div style="flex:1"><b>'+r.title+'</b><small>'+(r.size/1024/1024).toFixed(1)+' MB</small></div><div class="lecBtns"><button class="miniBtn gold" data-play>▶</button><button class="miniBtn red" data-del>🗑️</button></div>';
    div.querySelector('[data-play]').onclick=function(){
      byId('playerTitle').textContent=r.title;
      var videoEl=byId('videoEl');videoEl.classList.remove('hide');
      byId('ytFrame').classList.add('hide');
      videoEl.src=URL.createObjectURL(r.blob);
      byId('playerOverlay').classList.add('on');videoEl.play().catch(function(){});
    };
    div.querySelector('[data-del]').onclick=async function(){await deleteRecord(STORE_NAME,r.id);renderDownloads('saved');updateStorageText();};
    list.appendChild(div);
  });
}
window.renderDownloads=renderDownloads;
async function deleteAllDownloads(){
  if(!confirm('حذف الكل؟'))return;
  var recs=await getAllRecords(STORE_NAME);
  for(var i=0;i<recs.length;i++)await deleteRecord(STORE_NAME,recs[i].id);
  renderDownloads('saved');updateStorageText();
}
window.deleteAllDownloads=deleteAllDownloads;
async function updateStorageText(){
  var recs=await getAllRecords(STORE_NAME);var total=0;recs.forEach(function(r){total+=r.size||0;});
  if(byId('storageUsedText'))byId('storageUsedText').textContent=(total/1024/1024).toFixed(1)+' MB';
}

// ---------- PDF ----------
function openPdfPicker(){if(byId('pdfUploadInput'))byId('pdfUploadInput').click();}
window.openPdfPicker=openPdfPicker;
async function onPdfUpload(e){
  var f=e.target.files[0];if(!f)return;
  await saveRecord(PDF_STORE,{id:'pdf_'+Date.now(),name:f.name,size:f.size,date:new Date().toISOString(),blob:f});
  alert('تم حفظ الملزمة!');renderPdfLibrary();
}
window.onPdfUpload=onPdfUpload;
function uploadPdfToLibrary(){goTab('pdfs');setTimeout(function(){if(byId('pdfUploadInput'))byId('pdfUploadInput').click();},300);}
window.uploadPdfToLibrary=uploadPdfToLibrary;
async function renderPdfLibrary(){
  var list=byId('pdfLibraryList');if(!list)return;list.innerHTML='';
  var recs=await getAllRecords(PDF_STORE);
  if(!recs.length){list.innerHTML='<div class="card" style="text-align:center;color:var(--muted)">لا توجد ملازم بعد.</div>';return;}
  recs.forEach(function(r){
    var div=document.createElement('div');div.className='lecItem';
    div.innerHTML='<div style="flex:1"><b>'+r.name+'</b><small>'+(r.size/1024/1024).toFixed(1)+' MB</small></div><div class="lecBtns"><button class="miniBtn gold" data-open>📄 فتح</button><button class="miniBtn red" data-del>🗑️</button></div>';
    div.querySelector('[data-open]').onclick=function(){
      var url=URL.createObjectURL(r.blob);
      byId('pdfTitle').textContent=r.name;byId('pdfFrame').src=url;
      byId('pdfOverlay').classList.add('on');
    };
    div.querySelector('[data-del]').onclick=async function(){await deleteRecord(PDF_STORE,r.id);renderPdfLibrary();};
    list.appendChild(div);
  });
}
window.renderPdfLibrary=renderPdfLibrary;
function closePdf(){byId('pdfOverlay').classList.remove('on');}
window.closePdf=closePdf;

// ---------- فيديو من الجهاز ----------
function pickDeviceVideo(){if(byId('deviceVideoInput'))byId('deviceVideoInput').click();}
window.pickDeviceVideo=pickDeviceVideo;
async function onDeviceVideoPicked(e){
  var f=e.target.files[0];if(!f)return;
  await saveRecord(STORE_NAME,{id:'dev_'+Date.now(),title:f.name,url:'',size:f.size,date:new Date().toISOString(),blob:f});
  alert('✅ تم حفظ الفيديو من الجهاز! ستجده في التحميلات.');
  updateStorageText();
}
window.onDeviceVideoPicked=onDeviceVideoPicked;

// ---------- يوتيوب ----------
function addYouTube(){
  var url=byId('youtubeUrlInput').value.trim();
  if(!getYouTubeEmbed(url))return alert('رابط يوتيوب غير صالح');
  playLecture({id:'yt_'+Date.now(),title:'فيديو يوتيوب',url:url});
  byId('youtubeUrlInput').value='';
}
window.addYouTube=addYouTube;

// ---------- البداية ----------
function initApp(){
  updateClock();updateStudyDisplay();newQuote();updateAdminUI();
  renderTeachers('');updateStorageText();renderPdfLibrary();
}
document.addEventListener('DOMContentLoaded',initApp);

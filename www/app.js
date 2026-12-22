function byId(id){return document.getElementById(id);}
var GITHUB_OWNER='yaiiiiioooo8-code';
var GITHUB_REPO='ali';
var GITHUB_BRANCH='main';
var RAW_JSON_URL='https://raw.githubusercontent.com/'+GITHUB_OWNER+'/'+GITHUB_REPO+'/'+GITHUB_BRANCH+'/lectures.json';
var ADMIN_PIN='2026';
var DB_NAME='edison_db';
var STORE_NAME='downloads';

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
  {id:'t6',name:'رفل الزبيدي 2026',subject:'مدرسة مادة اللغة العربية',avatar:'👩‍🏫',batch:'2026'},
  {id:'t7',name:'أحمد كريم 2025',subject:'مدرس مادة الأحياء',avatar:'👨‍🏫',batch:'2025'},
  {id:'t8',name:'زينب حسن 2025',subject:'مدرسة مادة الكيمياء',avatar:'👩‍🏫',batch:'2025'}
];
var teachers=defaultTeachers.slice();
var cloudLectures=[];
var currentBatch='2026';
var currentTeacherId=null;
var currentPlayingLecture=null;
var editingLectureId=null;

// ---------- عداد الوقت والمذاكرة ----------
var studySeconds=0;
var studyInterval=null;
function updateClock(){
  var d=new Date();
  var hh=String(d.getHours()).padStart(2,'0');
  var mm=String(d.getMinutes()).padStart(2,'0');
  var ss=String(d.getSeconds()).padStart(2,'0');
  if(byId('clockDisplay'))byId('clockDisplay').textContent=hh+':'+mm+':'+ss;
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
  alert('بدأ وقت المذاكرة! ركز وانتبه 📚');
}
function resetStudy(){
  if(studyInterval){clearInterval(studyInterval);studyInterval=null;}
  studySeconds=0;updateStudyDisplay();
  alert('تم تصفير عداد المذاكرة.');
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
function newQuote(){
  var q=quotes[Math.floor(Math.random()*quotes.length)];
  if(byId('quoteText'))byId('quoteText').textContent=q;
}
window.newQuote=newQuote;

// ---------- IndexedDB ----------
function openDB(){return new Promise(function(resolve,reject){var req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=function(e){var db=e.target.result;if(!db.objectStoreNames.contains(STORE_NAME))db.createObjectStore(STORE_NAME,{keyPath:'id'});};req.onsuccess=function(e){resolve(e.target.result);};req.onerror=function(e){reject(e);};});}
async function saveDownloadRecord(rec){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(STORE_NAME,'readwrite');tx.objectStore(STORE_NAME).put(rec);tx.oncomplete=resolve;tx.onerror=reject;});}
async function getDownloadRecord(id){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(STORE_NAME,'readonly');var req=tx.objectStore(STORE_NAME).get(id);req.onsuccess=function(){resolve(req.result||null);};req.onerror=reject;});}
async function getAllDownloadRecords(){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(STORE_NAME,'readonly');var req=tx.objectStore(STORE_NAME).getAll();req.onsuccess=function(){resolve(req.result||[]);};req.onerror=reject;});}
async function deleteDownloadRecord(id){var db=await openDB();return new Promise(function(resolve,reject){var tx=db.transaction(STORE_NAME,'readwrite');tx.objectStore(STORE_NAME).delete(id);tx.oncomplete=resolve;tx.onerror=reject;});}

function getSafeFileName(lec){
  var id=(lec.id||'video').replace(/[^a-zA-Z0-9_-]/g,'_');
  return 'lec_'+id+'.mp4';
}

// ---------- التنقل ----------
function goTab(name){var tabs=['home','lectures','account','downloads'];for(var i=0;i<tabs.length;i++){var sec=byId('tab-'+tabs[i]);if(sec){if(tabs[i]===name)sec.classList.remove('hide');else sec.classList.add('hide');}var nb=byId('nav-'+tabs[i]);if(nb){if(tabs[i]===name)nb.classList.add('active');else nb.classList.remove('active');}}if(name==='downloads')renderDownloads('saved');if(name==='account')updateStorageText();window.scrollTo(0,0);}
window.goTab=goTab;

// ---------- المسؤول ----------
function updateAdminUI(){if(byId('adminBadge'))byId('adminBadge').classList.toggle('hide',!isAdmin);if(byId('adminPanel'))byId('adminPanel').classList.toggle('hide',!isAdmin);if(byId('enterAdminBox'))byId('enterAdminBox').classList.toggle('hide',isAdmin);if(byId('addLectureBtn'))byId('addLectureBtn').classList.toggle('hide',!isAdmin);if(byId('addLectureForTeacherBtn'))byId('addLectureForTeacherBtn').classList.toggle('hide',!isAdmin);if(byId('accountModeBadge'))byId('accountModeBadge').textContent=isAdmin?'وضع المسؤول (الأستاذ)':'حساب مستخدم';if(byId('githubTokenInput'))byId('githubTokenInput').value=githubToken;}
function enterAdmin(){var pin=prompt('أدخل رمز المسؤول:');if(pin===ADMIN_PIN){isAdmin=true;try{localStorage.setItem('drAliAdmin','1');}catch(e){}updateAdminUI();renderTeachers(byId('searchInput').value);}else if(pin!==null){alert('الرمز غير صحيح.');}}
window.enterAdmin=enterAdmin;
function exitAdmin(){isAdmin=false;try{localStorage.setItem('drAliAdmin','0');}catch(e){}updateAdminUI();renderTeachers(byId('searchInput').value);alert('تم الخروج من وضع المسؤول.');}
window.exitAdmin=exitAdmin;
function saveToken(){githubToken=byId('githubTokenInput').value.trim();try{localStorage.setItem('drAliGHToken',githubToken);}catch(e){}byId('syncStatus').textContent=githubToken?'تم حفظ التوكن.':'تم مسح التوكن.';}
window.saveToken=saveToken;

function loadCloudLectures(showAlert){var url=RAW_JSON_URL+'?t='+Date.now();fetch(url).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(function(data){cloudLectures=(data&&data.lectures)?data.lectures:[];renderTeachers(byId('searchInput').value);if(currentTeacherId){var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);}if(byId('syncStatus'))byId('syncStatus').textContent='تم تحميل '+cloudLectures.length+' محاضرة.';if(showAlert)alert('تم التحديث: '+cloudLectures.length+' محاضرة.');}).catch(function(){if(byId('syncStatus'))byId('syncStatus').textContent='لا توجد محاضرات منشورة بعد.';});}
window.loadCloudLectures=loadCloudLectures;

function saveCloudLectures(){if(!githubToken){alert('الصق GitHub Token من حسابي ← لوحة المسؤول أولاً.');return Promise.reject(new Error('no token'));}var apiUrl='https://api.github.com/repos/'+GITHUB_OWNER+'/'+GITHUB_REPO+'/contents/lectures.json';var headers={'Authorization':'token '+githubToken,'Accept':'application/vnd.github.v3+json','Content-Type':'application/json'};if(byId('syncStatus'))byId('syncStatus').textContent='جارٍ النشر...';return fetch(apiUrl+'?ref='+GITHUB_BRANCH,{headers:headers}).then(function(r){return r.ok?r.json():null;}).then(function(existing){var content=JSON.stringify({version:1,updatedAt:new Date().toISOString(),lectures:cloudLectures},null,2);var b64=btoa(unescape(encodeURIComponent(content)));var body={message:'Update lectures list',content:b64,branch:GITHUB_BRANCH};if(existing&&existing.sha)body.sha=existing.sha;return fetch(apiUrl,{method:'PUT',headers:headers,body:JSON.stringify(body)});}).then(function(r){if(!r.ok)return r.text().then(function(t){throw new Error('GitHub '+r.status+': '+t);});if(byId('syncStatus'))byId('syncStatus').textContent='تم النشر بنجاح.';});}

function findTeacher(id){for(var i=0;i<teachers.length;i++)if(teachers[i].id===id)return teachers[i];return null;}
function getLecturesForTeacher(teacherId){var out=[];for(var i=0;i<cloudLectures.length;i++)if(cloudLectures[i].teacherId===teacherId)out.push(cloudLectures[i]);return out;}

function renderTeachers(filterText){var grid=byId('teachersGrid');if(!grid)return;grid.innerHTML='';var q=(filterText||'').trim().toLowerCase();var count=0;for(var i=0;i<teachers.length;i++){var t=teachers[i];if(t.b

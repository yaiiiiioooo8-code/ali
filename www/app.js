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

// ---------- IndexedDB (للبيانات فقط) ----------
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

function renderTeachers(filterText){var grid=byId('teachersGrid');if(!grid)return;grid.innerHTML='';var q=(filterText||'').trim().toLowerCase();var count=0;for(var i=0;i<teachers.length;i++){var t=teachers[i];if(t.batch!==currentBatch)continue;if(q&&t.name.toLowerCase().indexOf(q)===-1&&t.subject.toLowerCase().indexOf(q)===-1)continue;count++;var lecs=getLecturesForTeacher(t.id);var div=document.createElement('div');div.className='teacherCard';div.innerHTML='<div class="teacherTop"><div class="teacherAvatar">'+t.avatar+'</div><div><h4>'+t.name+'</h4><span class="subjectTag">'+t.subject+'</span></div></div><div class="lectCount">'+lecs.length+' محاضرة</div>';(function(id){div.onclick=function(){openTeacher(id);};})(t.id);grid.appendChild(div);}if(byId('teachersCount'))byId('teachersCount').textContent=count+' مدرس';}

function setBatch(b){currentBatch=b;var all=document.querySelectorAll('.batchBtn');for(var k=0;k<all.length;k++){if(all[k].getAttribute('data-batch')===b)all[k].classList.add('active');else all[k].classList.remove('active');}renderTeachers(byId('searchInput').value);}
window.setBatch=setBatch;

function openTeacher(id){var t=findTeacher(id);if(!t)return;currentTeacherId=id;byId('sheetTeacherName').textContent=t.name;byId('sheetSubject').textContent=t.subject;byId('sheetAvatar').textContent=t.avatar;renderTeacherLectures(t);byId('teacherSheet').classList.add('on');}
window.openTeacher=openTeacher;

async function renderTeacherLectures(t){var list=byId('teacherLecturesList');list.innerHTML='';var lecs=getLecturesForTeacher(t.id);if(!lecs.length){list.innerHTML='<div class="card" style="text-align:center;color:var(--muted)">لا توجد محاضرات لهذا المدرس بعد.</div>';return;}for(var i=0;i<lecs.length;i++){var lec=lecs[i];var downloaded=await getDownloadRecord(lec.id);var isLocal=!!downloaded;var item=document.createElement('div');item.className='lecItem';var adminBtns='';if(isAdmin)adminBtns='<button class="miniBtn" data-act="edit">✏️ تعديل</button><button class="miniBtn red" data-act="del">🗑️ حذف</button>';var dlText=isLocal?'✅ محمّلة (بدون نت)':'⬇️ تنزيل';item.innerHTML='<div style="flex:1;min-width:160px"><b>'+lec.title+'</b><small>دفعة '+lec.batch+(isLocal?' • ✅ تعمل بدون إنترنت':'')+'</small></div><div class="lecBtns"><button class="miniBtn gold" data-act="play">▶ تشغيل</button><button class="miniBtn blue" data-act="download">'+dlText+'</button>'+adminBtns+'</div>';(function(lecture){item.querySelector('[data-act="play"]').onclick=function(){playLecture(lecture);};item.querySelector('[data-act="download"]').onclick=function(){downloadLecture(lecture);};var eb=item.querySelector('[data-act="edit"]');if(eb)eb.onclick=function(){openAddModal(lecture);};var db=item.querySelector('[data-act="del"]');if(db)db.onclick=function(){deleteLecture(lecture);};})(lec);list.appendChild(item);}}

function fillTeacherSelect(){var sel=byId('lecTeacherSelect');if(!sel)return;sel.innerHTML='';for(var i=0;i<teachers.length;i++){var o=document.createElement('option');o.value=teachers[i].id;o.textContent=teachers[i].name+' - '+teachers[i].subject;sel.appendChild(o);}if(currentTeacherId)sel.value=currentTeacherId;}

function openAddModal(lecture){if(!isAdmin){alert('هذا الخيار للمسؤول فقط.');return;}editingLectureId=lecture?lecture.id:null;fillTeacherSelect();byId('modalTitle').textContent=lecture?'تعديل المحاضرة':'إضافة محاضرة جديدة';byId('lecTitleInput').value=lecture?lecture.title:'';byId('lecBatchSelect').value=lecture?lecture.batch:currentBatch;byId('lecUrlInput').value=lecture&&lecture.url?lecture.url:'';byId('addModal').classList.add('on');}
window.openAddModal=openAddModal;

function saveLecture(){if(!isAdmin)return;var title=byId('lecTitleInput').value.trim();var teacherId=byId('lecTeacherSelect').value;var batch=byId('lecBatchSelect').value;var urlInput=byId('lecUrlInput').value.trim();if(!title){alert('اكتب اسم المحاضرة.');return;}if(!urlInput){alert('الصق رابط الفيديو المباشر.');return;}var teacher=findTeacher(teacherId);var lecture={id:editingLectureId||('l'+Date.now()),teacherId:teacherId,teacherName:teacher?teacher.name:'مدرس',subject:teacher?teacher.subject:'',batch:batch,title:title,url:urlInput,updatedAt:new Date().toISOString()};if(editingLectureId){for(var i=0;i<cloudLectures.length;i++)if(cloudLectures[i].id===editingLectureId){cloudLectures[i]=lecture;break;}}else cloudLectures.push(lecture);saveCloudLectures().then(function(){byId('addModal').classList.remove('on');renderTeachers(byId('searchInput').value);var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);alert('تم النشر لجميع المستخدمين!');}).catch(function(err){alert('فشل النشر: '+err.message);});}
window.saveLecture=saveLecture;

function deleteLecture(lecture){if(!isAdmin)return;if(!confirm('حذف "'+lecture.title+'" لجميع المستخدمين؟'))return;for(var i=0;i<cloudLectures.length;i++)if(cloudLectures[i].id===lecture.id){cloudLectures.splice(i,1);break;}saveCloudLectures().then(function(){var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);renderTeachers(byId('searchInput').value);alert('تم الحذف.');}).catch(function(err){alert('فشل الحذف: '+err.message);});}

// ---------- التنزيل عبر Capacitor Filesystem (للأحجام الكبيرة) ----------
async function downloadLecture(lec){
  if(!lec||!lec.url){alert('لا يوجد رابط');return;}
  var existing=await getDownloadRecord(lec.id);
  if(existing){alert('هذه المحاضرة محمّلة مسبقاً ✅');return;}

  alert('بدأ التنزيل داخل التطبيق... قد يستغرق بعض الوقت.');
  try{
    // التحقق من توفر Capacitor Filesystem
    if(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem){
      const { Filesystem, Directory } = Capacitor.Plugins;
      const fileName = getSafeFileName(lec);
      
      const response = await fetch(lec.url);
      if(!response.ok) throw new Error('فشل الاتصال');
      const blob = await response.blob();
      
      // تحويل Blob إلى Base64
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        try{
          const base64 = reader.result.split(',')[1];
          await Filesystem.writeFile({
            path: 'lectures/' + fileName,
            data: base64,
            directory: Directory.Data,
            recursive: true
          });
          // حفظ السجل في IndexedDB
          var record={id:lec.id,title:lec.title,url:lec.url,teacherId:lec.teacherId,teacherName:lec.teacherName,size:blob.size,date:new Date().toISOString(),filePath:'lectures/'+fileName};
          await saveDownloadRecord(record);
          alert('✅ تم حفظ المحاضرة في ذاكرة التطبيق وستعمل بدون إنترنت!');
          updateStorageText();
          var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);
        }catch(err){
          alert('فشل الحفظ: '+err.message);
        }
      };
    } else {
      // في حالة عدم توفر Filesystem (متصفح عادي) - حفظ في IndexedDB
      const response = await fetch(lec.url);
      if(!response.ok) throw new Error('فشل الاتصال');
      const blob = await response.blob();
      var record={id:lec.id,title:lec.title,url:lec.url,teacherId:lec.teacherId,teacherName:lec.teacherName,size:blob.size,date:new Date().toISOString(),blob:blob};
      await saveDownloadRecord(record);
      alert('✅ تم حفظ المحاضرة داخل التطبيق وستعمل بدون إنترنت!');
      updateStorageText();
      var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);
    }
  }catch(e){
    alert('فشل التنزيل: '+e.message);
  }
}
window.downloadLecture=downloadLecture;

async function playLecture(lec){
  currentPlayingLecture=lec;
  byId('playerTitle').textContent=lec.title;
  var videoEl=byId('videoEl');
  var playUrl=lec.url;

  try{
    var record=await getDownloadRecord(lec.id);
    if(record){
      if(record.filePath && window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem){
        const { Filesystem, Directory } = Capacitor.Plugins;
        const file = await Filesystem.readFile({
          path: record.filePath,
          directory: Directory.Data
        });
        playUrl = 'data:video/mp4;base64,' + file.data;
      } else if(record.blob){
        playUrl = URL.createObjectURL(record.blob);
      }
    }
  }catch(e){}

  videoEl.src=playUrl;
  byId('playerOverlay').classList.add('on');
  videoEl.play().catch(function(){});
}
window.playLecture=playLecture;

function closePlayer(){try{byId('videoEl').pause();}catch(e){}byId('playerOverlay').classList.remove('on');}
window.closePlayer=closePlayer;

// ---------- قسم التحميلات ----------
async function renderDownloads(tab){
  var list=byId('downloadsList');if(!list)return;
  list.innerHTML='';
  var records=await getAllDownloadRecords();
  if(byId('savedCount'))byId('savedCount').textContent=records.length;
  if(byId('progressCount'))byId('progressCount').textContent=0;
  if(byId('dlTabSaved'))byId('dlTabSaved').classList.toggle('active',tab==='saved');
  if(byId('dlTabProgress'))byId('dlTabProgress').classList.toggle('active',tab==='progress');
  var total=0;records.forEach(function(r){total+=r.size||0;});
  var mb=(total/1024/1024).toFixed(1);
  if(byId('totalStorageLabel'))byId('totalStorageLabel').textContent=mb+' MB';
  if(!records.length){list.innerHTML='<div class="card" style="text-align:center;color:var(--muted)">لا توجد ملفات محفوظة بعد.</div>';return;}
  records.forEach(function(r){
    var div=document.createElement('div');
    div.className='lecItem';
    div.innerHTML='<div style="flex:1"><b>'+r.title+'</b><small>'+r.date.slice(0,10)+' • '+(r.size/1024/1024).toFixed(1)+' MB</small></div><div class="lecBtns"><button class="miniBtn gold" data-play>▶</button><button class="miniBtn red" data-del>🗑️</button></div>';
    div.querySelector('[data-play]').onclick=async function(){
      byId('playerTitle').textContent=r.title;
      var videoEl=byId('videoEl');
      var playUrl=r.url;
      if(r.filePath && window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem){
        const { Filesystem, Directory } = Capacitor.Plugins;
        const file = await Filesystem.readFile({path:r.filePath,directory:Directory.Data});
        playUrl='data:video/mp4;base64,'+file.data;
      } else if(r.blob){
        playUrl=URL.createObjectURL(r.blob);
      }
      videoEl.src=playUrl;
      byId('playerOverlay').classList.add('on');
      videoEl.play().catch(function(){});
    };
    div.querySelector('[data-del]').onclick=async function(){
      if(r.filePath && window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem){
        try{const { Filesystem, Directory } = Capacitor.Plugins;await Filesystem.deleteFile({path:r.filePath,directory:Directory.Data});}catch(e){}
      }
      await deleteDownloadRecord(r.id);
      updateStorageText();
      renderDownloads('saved');
    };
    list.appendChild(div);
  });
}
window.renderDownloads=renderDownloads;

async function deleteAllDownloads(){
  if(!confirm('حذف جميع الملفات المحفوظة؟'))return;
  var records=await getAllDownloadRecords();
  for(var i=0;i<records.length;i++){
    if(records[i].filePath && window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem){
      try{const { Filesystem, Directory } = Capacitor.Plugins;await Filesystem.deleteFile({path:records[i].filePath,directory:Directory.Data});}catch(e){}
    }
    await deleteDownloadRecord(records[i].id);
  }
  updateStorageText();
  renderDownloads('saved');
}
window.deleteAllDownloads=deleteAllDownloads;

async function updateStorageText(){
  var records=await getAllDownloadRecords();
  var total=0;records.forEach(function(r){total+=r.size||0;});
  var mb=(total/1024/1024).toFixed(1)+' MB';
  if(byId('storageUsedText'))byId('storageUsedText').textContent=mb;
}

function setSpeed(sp){byId('videoEl').playbackRate=sp;var all=document.querySelectorAll('.playerControls button');for(var x=0;x<all.length;x++){if(Number(all[x].getAttribute('data-speed'))===sp)all[x].classList.add('active');else all[x].classList.remove('active');}}
window.setSpeed=setSpeed;
function searchTeachers(){renderTeachers(byId('searchInput').value);}
window.searchTeachers=searchTeachers;
function closeSheet(){byId('teacherSheet').classList.remove('on');}
window.closeSheet=closeSheet;
function closeAddModal(){byId('addModal').classList.remove('on');}
window.closeAddModal=closeAddModal;
function refreshLectures(){loadCloudLectures(true);}
window.refreshLectures=refreshLectures;
function continuePlay(){if(cloudLectures.length)playLecture(cloudLectures[0]);else alert('لا توجد محاضرات منشورة بعد.');}
window.continuePlay=continuePlay;

function initApp(){updateAdminUI();renderTeachers('');loadCloudLectures(false);updateStorageText();var jsTest=byId('jsTest');if(jsTest){jsTest.textContent='✅ التطبيق شغال';jsTest.style.color='#2ecc71';}}
document.addEventListener('DOMContentLoaded',initApp);

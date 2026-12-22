function byId(id){return document.getElementById(id);}
var GITHUB_OWNER='yaiiiiioooo8-code';
var GITHUB_REPO='ali';
var GITHUB_BRANCH='main';
var RAW_JSON_URL='https://raw.githubusercontent.com/'+GITHUB_OWNER+'/'+GITHUB_REPO+'/'+GITHUB_BRANCH+'/lectures.json';
var ADMIN_PIN='2026';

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
var teachers=JSON.parse(JSON.stringify(defaultTeachers));
var cloudLectures=[];
var currentBatch='2026';
var currentTeacherId=null;
var currentPlayingLecture=null;
var editingLectureId=null;
var selectedLocalFile=null;

function goTab(name){
  var tabs=['home','lectures','account'];
  for(var i=0;i<tabs.length;i++){
    var sec=byId('tab-'+tabs[i]);
    if(sec){
      if(tabs[i]===name)sec.classList.remove('hide');
      else sec.classList.add('hide');
    }
    var nb=byId('nav-'+tabs[i]);
    if(nb){
      if(tabs[i]===name)nb.classList.add('active');
      else nb.classList.remove('active');
    }
  }
  window.scrollTo(0,0);
}
window.goTab=goTab;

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
  if(pin===ADMIN_PIN){
    isAdmin=true;
    try{localStorage.setItem('drAliAdmin','1');}catch(e){}
    updateAdminUI();renderTeachers(byId('searchInput').value);
  }else if(pin!==null){alert('الرمز غير صحيح.');}
}
function exitAdmin(){
  isAdmin=false;
  try{localStorage.setItem('drAliAdmin','0');}catch(e){}
  updateAdminUI();renderTeachers(byId('searchInput').value);
  alert('تم الخروج من وضع المسؤول.');
}
function saveToken(){
  githubToken=byId('githubTokenInput').value.trim();
  try{localStorage.setItem('drAliGHToken',githubToken);}catch(e){}
  byId('syncStatus').textContent=githubToken?'تم حفظ التوكن.':'تم مسح التوكن.';
}
function loadCloudLectures(showAlert){
  var url=RAW_JSON_URL+'?t='+Date.now();
  fetch(url).then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status);
    return r.json();
  }).then(function(data){
    cloudLectures=(data&&data.lectures)?data.lectures:[];
    renderTeachers(byId('searchInput').value);
    if(currentTeacherId){var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);}
    if(byId('syncStatus'))byId('syncStatus').textContent='تم تحميل '+cloudLectures.length+' محاضرة.';
    if(showAlert)alert('تم التحديث: '+cloudLectures.length+' محاضرة.');
  }).catch(function(){
    if(byId('syncStatus'))byId('syncStatus').textContent='لا توجد محاضرات منشورة بعد.';
  });
}
function saveCloudLectures(){
  if(!githubToken){
    alert('الصق GitHub Token من حسابي ← لوحة المسؤول أولاً.');
    return Promise.reject(new Error('no token'));
  }
  var apiUrl='https://api.github.com/repos/'+GITHUB_OWNER+'/'+GITHUB_REPO+'/contents/lectures.json';
  var headers={'Authorization':'token '+githubToken,'Accept':'application/vnd.github.v3+json','Content-Type':'application/json'};
  if(byId('syncStatus'))byId('syncStatus').textContent='جارٍ النشر لجميع المستخدمين...';
  return fetch(apiUrl+'?ref='+GITHUB_BRANCH,{headers:headers})
    .then(function(r){return r.ok?r.json():null;})
    .then(function(existing){
      var content=JSON.stringify({version:1,updatedAt:new Date().toISOString(),lectures:cloudLectures},null,2);
      var b64=btoa(unescape(encodeURIComponent(content)));
      var body={message:'Update lectures list',content:b64,branch:GITHUB_BRANCH};
      if(existing&&existing.sha)body.sha=existing.sha;
      return fetch(apiUrl,{method:'PUT',headers:headers,body:JSON.stringify(body)});
    }).then(function(r){
      if(!r.ok)return r.text().then(function(t){throw new Error('GitHub '+r.status+': '+t);});
      if(byId('syncStatus'))byId('syncStatus').textContent='تم النشر بنجاح.';
    });
}
function findTeacher(id){
  for(var i=0;i<teachers.length;i++)if(teachers[i].id===id)return teachers[i];
  return null;
}
function getLecturesForTeacher(teacherId){
  var out=[];
  for(var i=0;i<cloudLectures.length;i++)if(cloudLectures[i].teacherId===teacherId)out.push(cloudLectures[i]);
  return out;
}
function renderTeachers(filterText){
  var grid=byId('teachersGrid');if(!grid)return;
  grid.innerHTML='';
  var q=(filterText||'').trim().toLowerCase();
  var count=0;
  for(var i=0;i<teachers.length;i++){
    var t=teachers[i];
    if(t.batch!==currentBatch)continue;
    if(q&&t.name.toLowerCase().indexOf(q)===-1&&t.subject.toLowerCase().indexOf(q)===-1)continue;
    count++;
    var lecs=getLecturesForTeacher(t.id);
    var div=document.createElement('div');
    div.className='teacherCard';
    div.innerHTML='<div class="teacherTop"><div class="teacherAvatar">'+t.avatar+'</div><div><h4>'+t.name+'</h4><span class="subjectTag">'+t.subject+'</span></div></div><div class="lectCount">'+lecs.length+' محاضرة</div>';
    (function(id){div.onclick=function(){openTeacher(id);};})(t.id);
    grid.appendChild(div);
  }
  if(byId('teachersCount'))byId('teachersCount').textContent=count+' مدرس';
}
function setBatch(b){
  currentBatch=b;
  var all=document.querySelectorAll('.batchBtn');
  for(var k=0;k<all.length;k++){
    if(all[k].getAttribute('data-batch')===b)all[k].classList.add('active');
    else all[k].classList.remove('active');
  }
  renderTeachers(byId('searchInput').value);
}
function openTeacher(id){
  var t=findTeacher(id);if(!t)return;
  currentTeacherId=id;
  byId('sheetTeacherName').textContent=t.name;
  byId('sheetSubject').textContent=t.subject;
  byId('sheetAvatar').textContent=t.avatar;
  renderTeacherLectures(t);
  byId('teacherSheet').classList.add('on');
}
function renderTeacherLectures(t){
  var list=byId('teacherLecturesList');list.innerHTML='';
  var lecs=getLecturesForTeacher(t.id);
  if(!lecs.length){list.innerHTML='<div class="card" style="text-align:center;color:var(--muted)">لا توجد محاضرات لهذا المدرس بعد.</div>';return;}
  for(var i=0;i<lecs.length;i++){
    var lec=lecs[i];
    var item=document.createElement('div');
    item.className='lecItem';
    var adminBtns='';
    if(isAdmin)adminBtns='<button class="miniBtn" data-act="edit">✏️ تعديل</button><button class="miniBtn red" data-act="del">🗑️ حذف</button>';
    item.innerHTML='<div style="flex:1;min-width:160px"><b>'+lec.title+'</b><small>دفعة '+lec.batch+'</small></div><div class="lecBtns"><button class="miniBtn gold" data-act="play">▶ تشغيل</button><button class="miniBtn blue" data-act="download">⬇️ تنزيل</button>'+adminBtns+'</div>';
    (function(lecture){
      item.querySelector('[data-act="play"]').onclick=function(){playLecture(lecture);};
      item.querySelector('[data-act="download"]').onclick=function(){downloadLecture(lecture);};
      var eb=item.querySelector('[data-act="edit"]');if(eb)eb.onclick=function(){openAddModal(lecture);};
      var db=item.querySelector('[data-act="del"]');if(db)db.onclick=function(){deleteLecture(lecture);};
    })(lec);
    list.appendChild(item);
  }
}
function fillTeacherSelect(){
  var sel=byId('lecTeacherSelect');sel.innerHTML='';
  for(var i=0;i<teachers.length;i++){
    var o=document.createElement('option');o.value=teachers[i].id;o.textContent=teachers[i].name+' - '+teachers[i].subject;
    sel.appendChild(o);
  }
  if(currentTeacherId)sel.value=currentTeacherId;
}
function openAddModal(lecture){
  if(!isAdmin){alert('هذا الخيار للمسؤول فقط.');return;}
  editingLectureId=lecture?lecture.id:null;
  fillTeacherSelect();
  byId('modalTitle').textContent=lecture?'تعديل المحاضرة':'إضافة محاضرة جديدة';
  byId('lecTitleInput').value=lecture?lecture.title:'';
  byId('lecBatchSelect').value=lecture?lecture.batch:currentBatch;
  byId('lecUrlInput').value=lecture&&lecture.url?lecture.url:'';
  byId('uploadStatus').textContent='';
  byId('uploadProgressBox').classList.add('hide');
  byId('addModal').classList.add('on');
}

/* رفع الفيديو إلى GitHub Releases (يدعم حتى 2GB ويتجاوز CORS) */
async function uploadToGitHubRelease(file, onProgress){
  if(!githubToken) throw new Error('أدخل GitHub Token أولاً من حسابي ← لوحة المسؤول');
  const headers = { 'Authorization': 'token ' + githubToken, 'Accept': 'application/vnd.github.v3+json' };
  const relRes = await fetch('https://api.github.com/repos/' + GITHUB_OWNER + '/' + GITHUB_REPO + '/releases', { headers: headers });
  if(!relRes.ok) throw new Error('تعذر جلب الإصدارات: ' + relRes.status);
  const releases = await relRes.json();
  if(!releases.length) throw new Error('ماكو Release منشور. سوِّ Release جديد بالتاغ v1.0.0 من GitHub.');
  const releaseId = releases[0].id;
  const fileName = Date.now() + '_' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uploadUrl = 'https://uploads.github.com/repos/' + GITHUB_OWNER + '/' + GITHUB_REPO + '/releases/' + releaseId + '/assets?name=' + encodeURIComponent(fileName);
  return new Promise(function(resolve, reject){
    var xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl, true);
    xhr.setRequestHeader('Authorization', 'token ' + githubToken);
    xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');
    xhr.upload.onprogress = function(e){
      if(e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = function(){
      if(xhr.status >= 200 && xhr.status < 300){
        try{
          var data = JSON.parse(xhr.responseText);
          resolve(data.browser_download_url);
        }catch(err){ reject(new Error('رد غير مفهوم من GitHub')); }
      }else{
        reject(new Error('فشل الرفع: ' + xhr.status + ' ' + xhr.responseText));
      }
    };
    xhr.onerror = function(){ reject(new Error('خطأ شبكة أثناء الرفع')); };
    xhr.send(file);
  });
}

function pickLocalVideo(){byId('localVideoInput').click();}
function onLocalVideoChange(e){
  var f=e.target.files[0];if(!f)return;
  if(f.size>2*1024*1024*1024){alert('الحد 2GB.');selectedLocalFile=null;return;}
  selectedLocalFile=f;
  byId('uploadStatus').textContent='تم اختيار: '+f.name+' ('+Math.round(f.size/1024/1024)+'MB)';
}
function saveLecture(){
  if(!isAdmin)return;
  var title=byId('lecTitleInput').value.trim();
  var teacherId=byId('lecTeacherSelect').value;
  var batch=byId('lecBatchSelect').value;
  var urlInput=byId('lecUrlInput').value.trim();
  if(!title){alert('اكتب اسم المحاضرة.');return;}
  var doSave=function(videoUrl){
    var teacher=findTeacher(teacherId);
    var lecture={id:editingLectureId||('l'+Date.now()),teacherId:teacherId,teacherName:teacher?teacher.name:'مدرس',subject:teacher?teacher.subject:'',batch:batch,title:title,url:videoUrl,updatedAt:new Date().toISOString()};
    if(editingLectureId){
      for(var i=0;i<cloudLectures.length;i++)if(cloudLectures[i].id===editingLectureId){cloudLectures[i]=lecture;break;}
    }else cloudLectures.push(lecture);
    return saveCloudLectures().then(function(){
      byId('addModal').classList.remove('on');
      selectedLocalFile=null;
      renderTeachers(byId('searchInput').value);
      var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);
      alert('تم النشر لجميع المستخدمين!');
    }).catch(function(err){alert('فشل النشر: '+err.message);});
  };
  if(selectedLocalFile){
    if(!githubToken){alert('لازم GitHub Token من حسابي ← لوحة المسؤول حتى ينرفع الفيديو.');return;}
    byId('uploadProgressBox').classList.remove('hide');
    byId('uploadStatus').textContent='جارٍ الرفع... 0%';
    uploadToGitHubRelease(selectedLocalFile,function(pct){
      byId('uploadProgressFill').style.width=pct+'%';
      byId('uploadStatus').textContent='جارٍ الرفع... '+pct+'%';
    }).then(function(url){
      byId('uploadStatus').textContent='تم الرفع. جارٍ النشر...';
      return doSave(url);
    }).catch(function(err){
      byId('uploadStatus').textContent='';
      alert('فشل الرفع: '+err.message);
    });
  }else if(urlInput){doSave(urlInput);}
  else alert('اختر فيديو أو الصق رابط.');
}
function deleteLecture(lecture){
  if(!isAdmin)return;
  if(!confirm('حذف "'+lecture.title+'" لجميع المستخدمين؟'))return;
  for(var i=0;i<cloudLectures.length;i++)if(cloudLectures[i].id===lecture.id){cloudLectures.splice(i,1);break;}
  saveCloudLectures().then(function(){
    var t=findTeacher(currentTeacherId);if(t)renderTeacherLectures(t);
    renderTeachers(byId('searchInput').value);
    alert('تم الحذف.');
  }).catch(function(err){alert('فشل الحذف: '+err.message);});
}
function playLecture(lec){
  currentPlayingLecture=lec;
  byId('playerTitle').textContent=lec.title;
  var videoEl=byId('videoEl');
  videoEl.src=lec.url;
  byId('playerOverlay').classList.add('on');
  byId('continueTitle').textContent=lec.title;
  var saved=0;
  try{saved=Number(localStorage.getItem('drAliPos_'+lec.id)||'0');}catch(e){}
  videoEl.onloadedmetadata=function(){if(saved>5&&saved<videoEl.duration-5)videoEl.currentTime=saved;};
  videoEl.play().catch(function(){});
  videoEl.ontimeupdate=function(){
    if(currentPlayingLecture&&Math.floor(videoEl.currentTime)%5===0){
      try{localStorage.setItem('drAliPos_'+currentPlayingLecture.id,String(Math.floor(videoEl.currentTime)));}catch(e){}
    }
  };
}
function closePlayer(){try{byId('videoEl').pause();}catch(e){}byId('playerOverlay').classList.remove('on');}
function downloadLecture(lec){
  try{var a=document.createElement('a');a.href=lec.url;a.download=lec.title+'.mp4';a.target='_blank';document.body.appendChild(a);a.click();document.body.removeChild(a);}catch(e){}
  try{window.open(lec.url,'_system');}catch(e){}
}
function setSpeed(sp){
  byId('videoEl').playbackRate=sp;
  var all=document.querySelectorAll('.playerControls button');
  for(var x=0;x<all.length;x++){
    if(Number(all[x].getAttribute('data-speed'))===sp)all[x].classList.add('active');
    else all[x].classList.remove('active');
  }
}
function searchTeachers(){renderTeachers(byId('searchInput').value);}
function closeSheet(){byId('teacherSheet').classList.remove('on');}
function closeAddModal(){byId('addModal').classList.remove('on');}
function refreshLectures(){loadCloudLectures(true);}
function continuePlay(){
  if(cloudLectures.length)playLecture(cloudLectures[0]);
  else alert('لا توجد محاضرات منشورة بعد.');
}

function initApp(){
  updateAdminUI();
  renderTeachers('');
  loadCloudLectures(false);
  var jsTest=byId('jsTest');
  if(jsTest){jsTest.textContent='✅ التطبيق شغال';jsTest.style.color='#2ecc71';}
}
document.addEventListener('DOMContentLoaded',initApp);
setTimeout(function(){if(!byId('jsTest')||byId('jsTest').textContent.indexOf('✅')===-1)initApp();},800);

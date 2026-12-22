const initial=[
 {id:1,ar:"رياضيات",en:"Mathematics",icon:"＋"},
 {id:2,ar:"الرسم الهندسي",en:"Engineering Drawing",icon:"⌖"},
 {id:3,ar:"مبادئ الهندسة الكهربائية",en:"Principles of Electrical Engineering",icon:"ϟ"},
 {id:4,ar:"أساسيات الحاسوب",en:"Computer Fundamentals",icon:"▣"},
 {id:5,ar:"مقدمة الذكاء الاصطناعي",en:"Introduction to Artificial Intelligence",icon:"✧"}
];
const KEY="ai-student-winter-v1";let subjects=load(),editing=false,active=null,mode="subjects",editId=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||initial}catch{return initial}}
function persist(){localStorage.setItem(KEY,JSON.stringify(subjects));}
const $=id=>document.getElementById(id);
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800)}
function render(){ $("subjectCount").textContent=subjects.length+" مواد";$("subjectList").innerHTML=subjects.map((s,i)=>`<article class="subject" style="animation-delay:${Math.min(i,8)*45}ms"><div class="subjectIcon">${s.icon||"✦"}</div><div><h3>${esc(s.ar)}</h3><p>${esc(s.en)}</p></div><div class="pdfCount"><b>${(s.pdfs||[]).length}</b>${(s.pdfs||[]).length?"PDF files":"No PDF files yet"}</div>${editing?`<div class="subjectActions"><button class="mini" data-act="open" data-id="${s.id}">ملفات PDF</button><button class="mini" data-act="rename" data-id="${s.id}">إعادة تسمية</button><button class="mini" data-act="up" data-id="${s.id}">↑</button><button class="mini" data-act="down" data-id="${s.id}">↓</button><button class="mini" data-act="delete" data-id="${s.id}">حذف</button></div>`:""}${active===s.id?`<div class="pdfArea"><div class="empty">${(s.pdfs||[]).length?"":"No PDF files yet"} · ${ (s.pdfs||[]).length } PDF files</div>${(s.pdfs||[]).map(p=>`<div class="pdfRow"><span>▤ ${esc(p.title)}</span><span><button class="mini" data-act="pdfedit" data-id="${s.id}" data-pdf="${p.id}">تعديل</button> <button class="mini" data-act="pdfdel" data-id="${s.id}" data-pdf="${p.id}">حذف</button></span></div>`).join("")}<button class="mini" data-act="pdfadd" data-id="${s.id}">＋ إضافة عنوان PDF</button></div>`:""}</article>`).join("");$("editActions").hidden=!editing}
function esc(x){return String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("editToggle").onclick=()=>{editing=!editing;$("editToggle").textContent=editing?"✓ تم":"✎ تعديل";render()};
$("subjectList").onclick=e=>{let b=e.target.closest("button[data-act]");if(!b){let card=e.target.closest(".subject");if(card){let id=+card.querySelector("[data-id]")?.dataset.id||subjects.find((s,i)=>card=== $("subjectList").children[i])?.id;active=active===id?null:id;render()}return}let s=subjects.find(x=>x.id===+b.dataset.id),a=b.dataset.act;
if(a==="open"){active=active===s.id?null:s.id;render()}
if(a==="rename")openModal("تعديل المادة",s);
if(a==="delete"&&confirm("هل تريد حذف هذه المادة وكل عناوين PDF التابعة لها؟")){subjects=subjects.filter(x=>x.id!==s.id);persist();render()}
if(a==="up"||a==="down"){let i=subjects.indexOf(s),j=i+(a==="up"?-1:1);if(j>=0&&j<subjects.length){[subjects[i],subjects[j]]=[subjects[j],subjects[i]];persist();render()}}
if(a==="pdfadd"){let title=prompt("اكتب عنوان ملف PDF:");if(title?.trim()){s.pdfs=s.pdfs||[];s.pdfs.push({id:Date.now(),title:title.trim()});persist();render()}}
if(a==="pdfedit"){let p=s.pdfs.find(x=>x.id===+b.dataset.pdf),t=prompt("تعديل عنوان PDF:",p.title);if(t?.trim()){p.title=t.trim();persist();render()}}
if(a==="pdfdel"&&confirm("حذف عنوان PDF؟")){s.pdfs=s.pdfs.filter(x=>x.id!==+b.dataset.pdf);persist();render()}
};
$("addSubject").onclick=()=>openModal("إضافة مادة جديدة");
function openModal(title,s=null){editId=s?.id||null;$("modalTitle").textContent=title;$("arName").value=s?.ar||"";$("enName").value=s?.en||"";$("modal").hidden=false;$("arName").focus()}
function close(){ $("modal").hidden=true}
$("closeModal").onclick=$("cancelModal").onclick=close;
$("saveModal").onclick=()=>{let ar=$("arName").value.trim(),en=$("enName").value.trim();if(!ar||!en){toast("يرجى إدخال الاسمين");return}if(editId){let s=subjects.find(x=>x.id===editId);s.ar=ar;s.en=en}else subjects.push({id:Date.now(),ar,en,icon:"✦",pdfs:[]});persist();close();render();toast("تم حفظ التعديل")};
$("shareApp").onclick=async()=>{let data={title:"AI Student",text:"تطبيق تقنيات الذكاء الاصطناعي",url:location.href};try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(location.href);toast("تم نسخ رابط التطبيق")}}catch{}};
document.querySelectorAll(".bottom button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bottom button").forEach(x=>x.classList.remove("active"));b.classList.add("active");mode=b.dataset.tab;$("accountPanel").hidden=mode!=="account";$("subjectList").hidden=mode==="account";$("editActions").hidden=mode!=="subjects"||!editing;$("pageTitle").textContent=mode==="account"?"حسابي":mode==="home"?"الرئيسية":"المواد الدراسية"});
for(let i=0;i<34;i++){let f=document.createElement("i");f.className="flake";f.style.left=Math.random()*100+"%";f.style.animationDuration=(9+Math.random()*13)+"s";f.style.animationDelay=(-Math.random()*20)+"s";f.style.opacity=.25+Math.random()*.65;$("snow").appendChild(f)}
render();

if("serviceWorker" in navigator && location.protocol==="https:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}

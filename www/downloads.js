// ===== DOWNLOADS.JS — نظام تحميل مع تقدّم وسرعة =====
(function() {
  'use strict';

  let activeDownloads = JSON.parse(localStorage.getItem('activeDownloads') || '[]');
  let downloadedFiles = JSON.parse(localStorage.getItem('downloads') || '[]');
  let currentTab = 'active';
  let updateInterval = null;

  // بدء التحديث التلقائي
  function startUpdateLoop() {
    if (updateInterval) clearInterval(updateInterval);
    updateInterval = setInterval(() => {
      let dlPage = document.getElementById('downloads');
      if (dlPage && dlPage.classList.contains('on')) {
        renderDownloads();
      }
    }, 500);
  }

  // استبدال downloadFile
  window.downloadFile = async function(url, filename, mode) {
    if (activeDownloads.some(d => d.name === filename)) {
      alert('هذا الملف قيد التحميل بالفعل');
      return;
    }

    let dl = {
      id: Date.now(),
      name: filename,
      url: url,
      mode: mode || 'inside',
      progress: 0,
      size: 0,
      downloaded: 0,
      speed: 0,
      startTime: Date.now(),
      status: 'downloading'
    };

    activeDownloads.unshift(dl);
    saveActive();
    renderDownloads();

    let xhr = new XMLHttpRequest();
    dl.xhr = xhr;
    xhr.open('GET', url, true);
    xhr.responseType = 'blob';

    xhr.onprogress = function(e) {
      if (e.lengthComputable) {
        dl.size = e.total;
        dl.downloaded = e.loaded;
        dl.progress = Math.round((e.loaded / e.total) * 100);
        let elapsed = (Date.now() - dl.startTime) / 1000;
        dl.speed = elapsed > 0 ? e.loaded / elapsed : 0;
      }
    };

    xhr.onload = async function() {
      if (xhr.status === 200) {
        dl.status = 'done';
        dl.progress = 100;
        await saveDownloadedFile(dl, xhr.response);
        activeDownloads = activeDownloads.filter(d => d.id !== dl.id);
        saveActive();
        downloadedFiles = JSON.parse(localStorage.getItem('downloads') || '[]');
        renderDownloads();
      } else {
        dl.status = 'error';
        activeDownloads = activeDownloads.filter(d => d.id !== dl.id);
        saveActive();
        renderDownloads();
      }
    };

    xhr.onerror = function() {
      dl.status = 'error';
      activeDownloads = activeDownloads.filter(d => d.id !== dl.id);
      saveActive();
      renderDownloads();
      alert('❌ فشل تحميل: ' + dl.name);
    };

    xhr.onabort = function() {
      dl.status = 'paused';
      saveActive();
      renderDownloads();
    };

    xhr.send();
  };

  // حفظ الملف
  async function saveDownloadedFile(dl, blob) {
    try {
      if (dl.mode === 'inside' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
        const Filesystem = window.Capacitor.Plugins.Filesystem;
        let base64 = await new Promise((res, rej) => {
          let r = new FileReader();
          r.onload = () => res(r.result.split(',')[1]);
          r.onerror = rej;
          r.readAsDataURL(blob);
        });
        let path = 'downloads/' + dl.name.replace(/[^\w.\-]+/g, '_');
        let result = await Filesystem.writeFile({
          path: path, data: base64, directory: 'DATA', recursive: true
        });
        let fileUrl = result.uri;
        if (window.Capacitor.convertFileSrc) fileUrl = window.Capacitor.convertFileSrc(result.uri);
        let type = dl.name.match(/\.(mp4|webm|mov|m4v)$/i) ? 'video' : dl.name.match(/\.pdf$/i) ? 'pdf' : 'file';
        let dlList = JSON.parse(localStorage.getItem('downloads') || '[]');
        dlList.unshift({
          localPath: fileUrl, realPath: path, name: dl.name, type: type,
          size: blob.size || 0, date: Date.now()
        });
        localStorage.setItem('downloads', JSON.stringify(dlList));
      } else {
        let a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = dl.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
        let type = dl.name.match(/\.(mp4|webm|mov|m4v)$/i) ? 'video' : dl.name.match(/\.pdf$/i) ? 'pdf' : 'file';
        let dlList = JSON.parse(localStorage.getItem('downloads') || '[]');
        dlList.unshift({
          localPath: '', realPath: '', name: dl.name, type: type,
          size: blob.size || 0, date: Date.now(), inDevice: true
        });
        localStorage.setItem('downloads', JSON.stringify(dlList));
      }
    } catch(e) {
      console.error('خطأ:', e);
    }
  }

  function saveActive() {
    localStorage.setItem('activeDownloads', JSON.stringify(activeDownloads.map(d => ({
      id: d.id, name: d.name, url: d.url, mode: d.mode, progress: d.progress,
      size: d.size, downloaded: d.downloaded, speed: d.speed,
      startTime: d.startTime, status: d.status
    }))));
  }

  // رسم صفحة التحميلات
  function renderDownloads() {
    let el = document.getElementById('downloadsList');
    if (!el) return;

    let activeCount = activeDownloads.filter(d => d.status === 'downloading').length;
    let pausedCount = activeDownloads.filter(d => d.status === 'paused').length;
    let doneCount = downloadedFiles.length;

    let tabs = `
      <div style="display:flex;gap:8px;margin-bottom:12px">
        <button onclick="switchTab('done')" style="flex:1;padding:10px;border-radius:10px;border:none;background:${currentTab==='done'?'var(--accent)':'var(--card2)'};color:${currentTab==='done'?'#111':'#fff'};font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">
          المحفوظة (${doneCount})
        </button>
        <button onclick="switchTab('active')" style="flex:1;padding:10px;border-radius:10px;border:none;background:${currentTab==='active'?'var(--accent)':'var(--card2)'};color:${currentTab==='active'?'#111':'#fff'};font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">
          قيد التحميل (${activeCount + pausedCount})
        </button>
      </div>
    `;

    let totalSpeed = activeDownloads.reduce((sum, d) => sum + d.speed, 0);
    let speedText = totalSpeed > 0 ? (totalSpeed / 1048576).toFixed(1) + ' MB/s' : '0 MB/s';

    let stats = `
      <div class="card" style="padding:12px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div style="font-size:13px;opacity:.7">السرعة الحالية</div>
          <div style="font-size:20px;font-weight:900;color:var(--accent)">${speedText}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span style="padding:4px 10px;background:var(--card2);border-radius:8px;font-size:12px">⚡ نشط ${activeCount}</span>
          <span style="padding:4px 10px;background:var(--card2);border-radius:8px;font-size:12px">⏸️ بالانتظار ${pausedCount}</span>
        </div>
        ${activeCount > 0 ? `<button onclick="pauseAll()" style="margin-top:10px;width:100%;padding:10px;background:#e53935;color:#fff;border:none;border-radius:10px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">⏸️ إيقاف الكل</button>` : ''}
      </div>
    `;

    let list = '';

    if (currentTab === 'active') {
      if (!activeDownloads.length) {
        list = '<p style="text-align:center;opacity:.6;padding:30px">ماكو تحميلات قيد التقدم</p>';
      } else {
        list = activeDownloads.map(d => {
          let speedText = d.speed > 0 ? (d.speed / 1048576).toFixed(1) + ' MB/s' : '---';
          let sizeText = d.size > 0 ? (d.downloaded / 1048576).toFixed(1) + ' / ' + (d.size / 1048576).toFixed(1) + ' MB' : '---';
          let remaining = '---';
          if (d.speed > 0 && d.size > 0) {
            let secs = Math.round((d.size - d.downloaded) / d.speed);
            remaining = secs > 60 ? Math.floor(secs/60) + 'د ' + (secs%60) + 'ث' : secs + 'ث';
          }
          return `
            <div class="card" style="padding:12px;margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px">
                <div style="flex:1">
                  <div style="font-weight:800;font-size:13px">${d.name}</div>
                  <div style="font-size:11px;opacity:.6;margin-top:2px">${speedText} • متبقي ${remaining}</div>
                </div>
                <div style="display:flex;gap:6px">
                  <button onclick="pauseOne(${d.id})" style="width:32px;height:32px;border-radius:50%;background:var(--card2);color:#fff;border:none;font-size:14px;cursor:pointer">${d.status==='paused'?'▶':'⏸'}</button>
                  <button onclick="cancelOne(${d.id})" style="width:32px;height:32px;border-radius:50%;background:#e53935;color:#fff;border:none;font-size:14px;cursor:pointer">✕</button>
                </div>
              </div>
              <div style="background:rgba(255,255,255,.1);height:6px;border-radius:3px;overflow:hidden">
                <div style="background:var(--accent);height:100%;width:${d.progress}%;transition:width .3s"></div>
              </div>
              <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:11px">
                <span style="color:var(--accent);font-weight:800">${d.progress}%</span>
                <span style="opacity:.6">${sizeText}</span>
              </div>
            </div>
          `;
        }).join('');
      }
    } else {
      if (!downloadedFiles.length) {
        list = '<p style="text-align:center;opacity:.6;padding:30px">ماكو ملفات محفوظة</p>';
      } else {
        let totalSize = downloadedFiles.reduce((sum, d) => sum + (d.size || 0), 0);
        list = `
          <div class="card" style="padding:12px;margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-size:13px;opacity:.7">المساحة المستخدمة</div>
                <div style="font-size:22px;font-weight:900;color:var(--accent)">${(totalSize/1048576).toFixed(1)} MB</div>
              </div>
              <div style="font-size:30px">📊</div>
            </div>
            <div style="font-size:11px;opacity:.6;margin-top:4px">${downloadedFiles.length} ملف محفوظ</div>
          </div>
        ` + downloadedFiles.map((d, i) => `
          <div class="card" style="padding:12px;margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <div style="flex:1">
                <div style="font-weight:800;font-size:13px">${d.type === 'video' ? '🎬' : d.type === 'pdf' ? '📄' : '📎'} ${d.name}</div>
                <div style="font-size:11px;opacity:.5;margin-top:2px">${new Date(d.date).toLocaleDateString('ar-IQ')} • بدون نت ✅</div>
              </div>
              <button onclick="deleteOne(${i})" style="background:#e53935;color:#fff;border:none;width:36px;height:36px;border-radius:50%;font-size:16px;cursor:pointer">🗑</button>
            </div>
            ${d.type === 'video'
              ? `<video src="${d.localPath}" controls style="width:100%;border-radius:14px"></video>`
              : `<a class="dl" href="${d.localPath}" target="_blank" style="display:block;text-align:center;padding:10px;background:var(--accent);color:#111;border-radius:10px;text-decoration:none;font-weight:800">📄 فتح الملف</a>`
            }
          </div>
        `).join('');
      }
    }

    el.innerHTML = tabs + stats + list;
  }

  // أزرار
  window.switchTab = function(tab) {
    currentTab = tab;
    renderDownloads();
  };

  window.pauseOne = function(id) {
    let dl = activeDownloads.find(d => d.id === id);
    if (dl && dl.xhr && dl.status === 'downloading') {
      dl.xhr.abort();
      dl.status = 'paused';
      saveActive();
      renderDownloads();
    }
  };

  window.cancelOne = function(id) {
    let dl = activeDownloads.find(d => d.id === id);
    if (dl && dl.xhr) dl.xhr.abort();
    activeDownloads = activeDownloads.filter(d => d.id !== id);
    saveActive();
    renderDownloads();
  };

  window.pauseAll = function() {
    activeDownloads.forEach(d => {
      if (d.xhr && d.status === 'downloading') {
        d.xhr.abort();
        d.status = 'paused';
      }
    });
    saveActive();
    renderDownloads();
  };

  window.deleteOne = function(i) {
    if (!confirm('حذف الملف؟')) return;
    let d = downloadedFiles[i];
    if (d && d.realPath && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      try { window.Capacitor.Plugins.Filesystem.deleteFile({ path: d.realPath }).catch(() => {}); } catch(e) {}
    }
    downloadedFiles.splice(i, 1);
    localStorage.setItem('downloads', JSON.stringify(downloadedFiles));
    renderDownloads();
  };

  window.clearDownloads = function() {
    if (!downloadedFiles.length) return;
    if (!confirm('حذف الكل؟')) return;
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
      downloadedFiles.forEach(d => {
        if (d.realPath) {
          try { window.Capacitor.Plugins.Filesystem.deleteFile({ path: d.realPath }).catch(() => {}); } catch(e) {}
        }
      });
    }
    localStorage.setItem('downloads', '[]');
    downloadedFiles = [];
    renderDownloads();
  };

  // دالة showPage معدلة
  const origShowPage = window.showPage;
  window.showPage = function(id, el) {
    origShowPage(id, el);
    if (id === 'downloads') renderDownloads();
  };

  // التشغيل
  function init() {
    startUpdateLoop();
    console.log('✅ downloads.js loaded');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

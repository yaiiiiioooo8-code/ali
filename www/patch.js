// ===== PATCH.JS — إصلاحات التحميلات =====
(function() {
  'use strict';

  // انتظر لما app.js يخلص تحميل
  function waitForApp() {
    if (typeof window.downloadFile === 'function' && typeof window.drawDownloads === 'function') {
      fixAll();
    } else {
      setTimeout(waitForApp, 200);
    }
  }

  function fixAll() {
    // 1. إصلاح downloadFile (بدون crash)
    window.downloadFile = async function(url, filename, mode) {
      try {
        if (!window.Capacitor || !window.Capacitor.Plugins || !window.Capacitor.Plugins.Filesystem) {
          let a = document.createElement('a'); a.href = url; a.download = filename; a.click();
          return;
        }
        const Filesystem = window.Capacitor.Plugins.Filesystem;
        let blob = await (await fetch(url)).blob();
        let base64 = await new Promise((res, rej) => {
          let r = new FileReader();
          r.onload = () => res(r.result.split(',')[1]);
          r.onerror = rej;
          r.readAsDataURL(blob);
        });
        
        let dir = mode === 'inside' ? 'DATA' : 'EXTERNAL';
        let path = 'downloads/' + filename.replace(/[^\w.\-]+/g, '_');
        
        let result = await Filesystem.writeFile({
          path: path,
          data: base64,
          directory: dir,
          recursive: true
        });
        
        // داخل التطبيق → سجل في التحميلات
        if (mode === 'inside') {
          let fileUrl = result.uri;
          if (window.Capacitor.convertFileSrc) fileUrl = window.Capacitor.convertFileSrc(result.uri);
          let type = filename.match(/\.(mp4|webm|mov|m4v)$/i) ? 'video' : filename.match(/\.pdf$/i) ? 'pdf' : 'file';
          let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
          if (!dl.some(d => d.localPath === fileUrl)) {
            dl.unshift({ localPath: fileUrl, realPath: path, name: filename, type, date: Date.now(), size: blob.size });
            localStorage.setItem('downloads', JSON.stringify(dl));
          }
          drawDownloads();
          alert('✅ تم التحميل داخل التطبيق: ' + filename + '\n📱 يشتغل بدون نت');
        } else {
          alert('✅ تم الحفظ على الجهاز: ' + filename + '\n📂 شوفه في مجلد Downloads');
        }
      } catch(e) { alert('❌ فشل: ' + e.message); }
    };

    // 2. إصلاح removeDownload (بدون crash)
    window.removeDownload = function(i) {
      if (!confirm('حذف الملف؟')) return;
      let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
      let d = dl[i];
      if (d && d.realPath && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
        try {
          window.Capacitor.Plugins.Filesystem.deleteFile({ path: d.realPath }).catch(() => {});
        } catch(e) {}
      }
      dl.splice(i, 1);
      localStorage.setItem('downloads', JSON.stringify(dl));
      drawDownloads();
    };

    // 3. إصلاح clearDownloads
    window.clearDownloads = function() {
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
      drawDownloads();
    };

    // 4. تحسين drawDownloads (تصميم مثل الصورة)
    window.drawDownloads = function() {
      let el = document.getElementById('downloadsList');
      if (!el) return;
      let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
      
      let totalSize = dl.reduce((sum, d) => sum + (d.size || 0), 0);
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
          <div style="margin-top:10px;font-size:12px;opacity:.6">${dl.length} ملف محفوظ</div>
        </div>
      `;
      
      if (!dl.length) {
        el.innerHTML = header + '<p style="text-align:center;opacity:.6;padding:30px">ماكو تحميلات بعد<br><small>اضغط 💾 داخل التطبيق على أي فيديو أو PDF</small></p>';
        return;
      }
      
      el.innerHTML = header + dl.map((d, i) => `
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
    };

    console.log('✅ PATCH.JS — fixAll applied');
  }

  waitForApp();
})();

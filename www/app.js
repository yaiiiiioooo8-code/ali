// app.js - الكود الكامل الجاهز للتنزيل داخل التطبيق
document.addEventListener('DOMContentLoaded', async () => {
    const lecturesContainer = document.getElementById('lectures-list') || document.querySelector('.lectures-container');
    if (!lecturesContainer) return;

    let lectures = [];
    
    // محاولة جلب البيانات من lectures.json
    try {
        const response = await fetch('lectures.json');
        lectures = await response.json();
    } catch (e) {
        console.error("فشل جلب lectures.json:", e);
        // بيانات احتياطية إذا لم يعمل الجلب
        lectures = [
            { title: "المتسعة - المحاضرة 1", subtitle: "دفعة 2026", url: "https://example.com/lecture1.pdf" },
            { title: "المتسعة - المحاضرة 2", subtitle: "دفعة 2026", url: "https://example.com/lecture2.pdf" },
            { title: "المتسعة - المحاضرة 3", subtitle: "دفعة 2026", url: "https://example.com/lecture3.pdf" }
        ];
    }

    // تفريغ الحاوية وإعادة بناء العناصر بشكل صحيح
    lecturesContainer.innerHTML = '';

    lectures.forEach((lecture, index) => {
        // إنشاء بطاقة المحاضرة
        const card = document.createElement('div');
        card.className = 'lecture-card';
        card.style.cssText = `
            background: #1e293b;
            border-radius: 16px;
            padding: 16px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: #fff;
            direction: rtl;
        `;

        // الجزء الأيمن (العنوان والوصف)
        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `
            <h4 style="margin: 0 0 6px 0; font-size: 18px; font-weight: bold;">${lecture.title || 'المتسعة'}</h4>
            <p style="margin: 0; color: #94a3b8; font-size: 14px;">${lecture.subtitle || 'دفعة 2026'}</p>
        `;

        // الجزء الأيسر (الأزرار)
        const actionsDiv = document.createElement('div');
        actionsDiv.style.cssText = 'display: flex; gap: 8px;';

        // زر تشغيل
        const playBtn = document.createElement('button');
        playBtn.innerText = '▶ تشغيل';
        playBtn.style.cssText = `
            background: #eab308; color: #000; border: none;
            padding: 8px 14px; border-radius: 10px; font-weight: bold;
            cursor: pointer;
        `;
        playBtn.onclick = () => {
            if (lecture.url) {
                window.open(lecture.url, '_blank');
            } else {
                alert('لا يوجد رابط للمحاضرة');
            }
        };

        // زر تنزيل
        const downloadBtn = document.createElement('button');
        downloadBtn.innerText = '⬇️ تنزيل';
        downloadBtn.style.cssText = `
            background: #3b82f6; color: #fff; border: none;
            padding: 8px 14px; border-radius: 10px; font-weight: bold;
            cursor: pointer;
        `;
        downloadBtn.onclick = () => downloadLecture(lecture.url, `${lecture.title || 'lecture'}.pdf`);

        actionsDiv.appendChild(playBtn);
        actionsDiv.appendChild(downloadBtn);

        card.appendChild(infoDiv);
        card.appendChild(actionsDiv);
        lecturesContainer.appendChild(card);
    });
});

// دالة التنزيل داخل التطبيق
async function downloadLecture(url, fileName) {
    if (!url) {
        alert('رابط التنزيل غير متوفر');
        return;
    }

    try {
        // إذا كان التطبيق يعمل على Capacitor (أندرويد)
        const { Filesystem, Directory } = Capacitor.Plugins;
        
        // جلب الملف كـ Blob
        const response = await fetch(url);
        if (!response.ok) throw new Error('فشل الاتصال بالخادم');
        const blob = await response.blob();

        // تحويل Blob إلى Base64
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
            const base64Data = reader.result.split(',')[1];
            
            // حفظ الملف في مجلد التنزيلات أو المستندات
            await Filesystem.writeFile({
                path: fileName,
                data: base64Data,
                directory: Directory.Documents,
                recursive: true
            });

            alert(`✅ تم تنزيل الملف بنجاح: ${fileName}`);
        };
    } catch (error) {
        console.error('خطأ في التنزيل:', error);
        // طريقة احتياطية إذا فشل Capacitor
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

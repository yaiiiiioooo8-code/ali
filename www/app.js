document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => {
        if (btn.innerText.includes('تنزيل')) {
            btn.onclick = () => {
                const url = btn.getAttribute('data-url') || 'https://example.com/file.pdf';
                const name = btn.getAttribute('data-name') || 'lecture.pdf';
                const a = document.createElement('a');
                a.href = url;
                a.download = name;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            };
        }
    });
});

export function showToast(message, type = 'success', duration = 5000) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    // إضافة كلاس التوست الأساسي بالإضافة إلى كلاس النوع (success, warning, error)
    toast.className = `custom-toast ${type}`;
    
    toast.innerHTML = `
        <span class="toast-text">${message}</span>
        <button class="toast-close-btn">&times;</button>
    `;

    container.appendChild(toast);

    const removeToast = () => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    };

    const closeBtn = toast.querySelector('.toast-close-btn');
    closeBtn.addEventListener('click', removeToast);

    if (duration > 0) {
        setTimeout(removeToast, duration);
    }
}
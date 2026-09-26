/**
 * Dristan's Portfolio Scripts - Frost & Ayaka Katana Edition
 * - Cryo / Ice Theme Toggle with localStorage
 * - Interactive 3D Ayaka Katana with physics drag, inertia & continuous float rotation
 */

// ==========================================
// 1. Theme Management (Frost Dark / Glacial Light)
// ==========================================
const themeToggle = document.getElementById('themeToggle');
const body = document.body;
const savedTheme = localStorage.getItem('dristan-frost-theme');

if (savedTheme === 'light') {
    body.removeAttribute('data-theme');
    themeToggle.checked = false;
} else {
    body.setAttribute('data-theme', 'dark');
    themeToggle.checked = true;
}

themeToggle.addEventListener('change', (e) => {
    const theme = e.target.checked ? 'dark' : 'light';

    if (theme === 'dark') {
        body.setAttribute('data-theme', 'dark');
    } else {
        body.removeAttribute('data-theme');
    }

    localStorage.setItem('dristan-frost-theme', theme);
});

// ==========================================
// 2. Interactive 3D Ayaka Katana
// ==========================================
const swordLogo = document.getElementById('swordLogo');
const katanaRig = document.getElementById('katanaRig');

let isDragging = false;
let lastX = 0;
let lastY = 0;

// Góc nghiêng ban đầu thanh kiếm katana
let rotateX = 15;
let rotateY = 40;
let velocityX = 0;
let velocityY = 0;

const dragSensitivity = 0.75;
const idleSpinSpeed = 0.22;
const friction = 0.94;
const stopThreshold = 0.012;

const updateSwordRotation = () => {
    // Duy trì độ nghiêng thanh kiếm -25deg cho đúng dáng Katana
    katanaRig.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(-25deg)`;
};

// Khôi phục góc xoay đã lưu
const savedRotation = localStorage.getItem('dristan-sword-rotation');
if (savedRotation) {
    try {
        const parsed = JSON.parse(savedRotation);
        if (typeof parsed.x === 'number') rotateX = parsed.x;
        if (typeof parsed.y === 'number') rotateY = parsed.y;
    } catch (_) {}
}

const saveSwordRotation = () => {
    localStorage.setItem('dristan-sword-rotation', JSON.stringify({ x: rotateX, y: rotateY }));
};

// Vòng lặp hoạt ảnh vật lý (Animation Loop)
const animateSword = () => {
    if (!isDragging) {
        const hasMomentum = Math.abs(velocityX) > stopThreshold || Math.abs(velocityY) > stopThreshold;

        if (hasMomentum) {
            rotateX += velocityX;
            rotateY += velocityY;

            // Giới hạn góc nhìn trên/dưới
            if (rotateX >= 75) {
                rotateX = 75;
                velocityX = 0;
            } else if (rotateX <= -75) {
                rotateX = -75;
                velocityX = 0;
            }

            velocityX *= friction;
            velocityY *= friction;
        } else {
            velocityX = 0;
            velocityY = 0;
            rotateY += idleSpinSpeed; // Tự động xoay nhẹ nhàng khi rảnh
        }

        updateSwordRotation();
    }

    requestAnimationFrame(animateSword);
};

// Sự kiện chạm / kéo chuột (Pointer Drag Events)
swordLogo.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;

    velocityX = 0;
    velocityY = 0;
    katanaRig.style.transition = 'none';
    swordLogo.setPointerCapture(e.pointerId);
});

swordLogo.addEventListener('pointermove', (e) => {
    if (!isDragging) return;

    const deltaX = e.clientX - lastX;
    const deltaY = e.clientY - lastY;

    const dragY = deltaX * dragSensitivity;
    const dragX = -deltaY * dragSensitivity;

    rotateY += dragY;
    rotateX += dragX;
    rotateX = Math.max(-75, Math.min(75, rotateX));

    velocityY = velocityY * 0.35 + dragY * 0.65;
    velocityX = velocityX * 0.35 + dragX * 0.65;

    lastX = e.clientX;
    lastY = e.clientY;
    updateSwordRotation();
});

const stopDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    katanaRig.style.transition = '';
    saveSwordRotation();

    if (e.pointerId !== undefined && swordLogo.hasPointerCapture(e.pointerId)) {
        swordLogo.releasePointerCapture(e.pointerId);
    }
};

swordLogo.addEventListener('pointerup', stopDrag);
swordLogo.addEventListener('pointercancel', stopDrag);

// Nhấp đúp chuột để reset kiếm về tư thế ban đầu
swordLogo.addEventListener('dblclick', () => {
    rotateX = 15;
    rotateY = 40;
    velocityX = 0;
    velocityY = 0;
    katanaRig.style.transition = 'transform 350ms cubic-bezier(.2,.8,.2,1)';
    updateSwordRotation();
    saveSwordRotation();
});

// Khởi chạy
updateSwordRotation();
animateSword();
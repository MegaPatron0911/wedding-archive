/* ============================================================
   BODA WEBSITE — main.js
   ============================================================ */

// ── FIREBASE ────────────────────────────────────────────────
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, getDocs }
    from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
    apiKey: "AIzaSyAlC1FLwlH25H9BmOQiLwO7Ntfukb8CHy4",
    authDomain: "bodis-de-v-y-j.firebaseapp.com",
    projectId: "bodis-de-v-y-j",
    storageBucket: "bodis-de-v-y-j.firebasestorage.app",
    messagingSenderId: "1082047106122",
    appId: "1:1082047106122:web:f282781fcf50d841a66ab3",
    measurementId: "G-N3GFKCR97K"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const wishesCol = collection(db, 'wishes');

// ── WEDDING DATE (edit this!) ──────────────────────────────
const WEDDING_DATE = new Date('2026-06-25T10:00:00-04:00');

// ── DEFAULT WISHES (seed si Firestore está vacío) ──────────
const defaultWishes = [
    { name: 'Valen', message: '¡Qué pareja tan hermosa! Que su amor crezca cada día más. 🌹' },
    { name: 'Luisa', message: 'Los conozco a los dos y sé que están hechos el uno para el otro. ¡Felicidades!' },
    { name: 'Coraline', message: 'Venezuela les dio vida y el amor les dio todo lo demás. ¡Siempre juntos! 💛💙❤️' },
];

// ── STATE ──────────────────────────────────────────────────
let fireworksActive = false;
let petalsCtx, fireworksCtx;
let petals = [];
let particles = [];
let animFramePetals, animFrameFireworks;

// ══════════════════════════════════════════════════════════
// 1. PRELOADER
// ══════════════════════════════════════════════════════════
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('preloader').classList.add('hidden');
        startPetals();
    }, 900);
});

// ══════════════════════════════════════════════════════════
// 2. PETALS CANVAS  (ambient background effect)
// ══════════════════════════════════════════════════════════
function startPetals() {
    const canvas = document.getElementById('petals-canvas');
    petalsCtx = canvas.getContext('2d');
    resizePetals();
    window.addEventListener('resize', resizePetals);

    for (let i = 0; i < 45; i++) spawnPetal(true);
    animatePetals();
}

function resizePetals() {
    const canvas = document.getElementById('petals-canvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function spawnPetal(scatter = false) {
    petals.push({
        x: Math.random() * window.innerWidth,
        y: scatter ? Math.random() * window.innerHeight * 2 - window.innerHeight : -20,
        size: Math.random() * 7 + 3,
        speed: Math.random() * 0.6 + 0.25,
        drift: Math.random() * 0.8 - 0.4,
        rot: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 0.03,
        alpha: Math.random() * 0.5 + 0.15,
        hue: Math.random() < 0.5 ? 'rose' : 'gold',
    });
}

function animatePetals() {
    petalsCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    petals.forEach((p, i) => {
        p.y += p.speed;
        p.x += p.drift;
        p.rot += p.rotV;

        petalsCtx.save();
        petalsCtx.translate(p.x, p.y);
        petalsCtx.rotate(p.rot);
        petalsCtx.globalAlpha = p.alpha;
        petalsCtx.fillStyle = p.hue === 'rose' ? '#C4426B' : '#E8C97B';
        petalsCtx.beginPath();
        petalsCtx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        petalsCtx.fill();
        petalsCtx.restore();

        if (p.y > window.innerHeight + 30) petals.splice(i, 1);
    });

    if (petals.length < 45) spawnPetal();
    animFramePetals = requestAnimationFrame(animatePetals);
}

// ══════════════════════════════════════════════════════════
// 3. SCROLL OBSERVER  (fade-in elements)
// ══════════════════════════════════════════════════════════
const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-in').forEach(el => io.observe(el));

// Finale section observer
const finaleIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            document.querySelectorAll('.finale-eyebrow, .finale-title, .finale-quote, .finale-from, .fireworks-btn')
                .forEach(el => el.classList.add('visible'));
        }
    });
}, { threshold: 0.2 });
finaleIO.observe(document.getElementById('finale'));

// ══════════════════════════════════════════════════════════
// 4. COUNTDOWN TIMER
// ══════════════════════════════════════════════════════════
function updateCountdown() {
    const now = Date.now();
    const diff = now - WEDDING_DATE.getTime();

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    setCount('count-days', days < 0 ? 0 : days);
    setCount('count-hours', hours < 0 ? 0 : hours);
    setCount('count-minutes', minutes < 0 ? 0 : minutes);
    setCount('count-seconds', seconds < 0 ? 0 : seconds);
}

let prevSec = -1;
function setCount(id, val) {
    const el = document.getElementById(id);
    const padded = String(val).padStart(2, '0');
    if (el.textContent !== padded) {
        el.textContent = padded;
        if (id === 'count-seconds') {
            el.classList.remove('tick');
            void el.offsetWidth; // reflow
            el.classList.add('tick');
        }
    }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ══════════════════════════════════════════════════════════
// 5. GUESTBOOK  (Firestore — tiempo real)
// ══════════════════════════════════════════════════════════

/** Agrega los deseos por defecto si la colección está vacía */
async function seedIfEmpty() {
    const snapshot = await getDocs(wishesCol);
    if (snapshot.empty) {
        for (const w of defaultWishes) {
            await addDoc(wishesCol, {
                name: w.name,
                message: w.message,
                createdAt: serverTimestamp(),
            });
        }
    }
}

/** Construye una wish-card a partir de los datos de Firestore */
function renderWish(data) {
    const card = document.createElement('div');
    card.className = 'wish-card';
    const date = data.createdAt?.toDate?.()
        ? data.createdAt.toDate().toLocaleDateString('es-VE', { year: 'numeric', month: 'short', day: 'numeric' })
        : new Date().toLocaleDateString('es-VE', { year: 'numeric', month: 'short', day: 'numeric' });
    card.innerHTML = `
      <div class="wish-author">${escapeHtml(data.name)}</div>
      <div class="wish-message">${escapeHtml(data.message)}</div>
      <div class="wish-time">${date}</div>
    `;
    return card;
}

/** Escucha cambios en Firestore y actualiza el muro en tiempo real */
function initGuestbook() {
    const wall = document.getElementById('wishes-wall');
    wall.innerHTML = '<p class="wishes-loading">Cargando deseos… 💌</p>';

    const q = query(wishesCol, orderBy('createdAt', 'desc'));
    onSnapshot(q, (snapshot) => {
        wall.innerHTML = '';
        if (snapshot.empty) {
            wall.innerHTML = '<p class="wishes-empty">Sé el primero en dejarles un deseo 💕</p>';
            return;
        }
        snapshot.forEach(doc => wall.appendChild(renderWish(doc.data())));
    }, (error) => {
        console.error('Firestore error:', error);
        wall.innerHTML = '<p class="wishes-error">No se pudieron cargar los deseos. Intenta recargar. 🙏</p>';
    });
}

/** Envía un nuevo deseo a Firestore */
window.submitWish = async function () {
    const nameEl = document.getElementById('wish-name');
    const textEl = document.getElementById('wish-text');
    const btn = document.getElementById('wish-submit');
    const nameSpan = btn.querySelector('span');
    const name = nameEl.value.trim();
    const msg = textEl.value.trim();

    if (!name || !msg) {
        shake(nameEl);
        shake(textEl);
        return;
    }

    btn.disabled = true;
    nameSpan.textContent = 'Enviando…';

    try {
        await addDoc(wishesCol, {
            name,
            message: msg,
            createdAt: serverTimestamp(),
        });
        nameEl.value = '';
        textEl.value = '';
        miniConfetti();
    } catch (err) {
        console.error('Error al guardar deseo:', err);
        alert('Hubo un error al enviar tu deseo. Por favor intenta de nuevo. 🙏');
    } finally {
        btn.disabled = false;
        nameSpan.textContent = 'Enviar deseo';
    }
};

function shake(el) {
    el.style.borderColor = '#C4426B';
    el.style.animation = 'none';
    setTimeout(() => { el.style.animation = ''; el.style.borderColor = ''; }, 600);
}

function escapeHtml(str) {
    return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function miniConfetti() {
    const btn = document.getElementById('wish-submit');
    const rect = btn.getBoundingClientRect();
    const colors = ['#E8C97B', '#C4426B', '#F5F0E8', '#E8638A'];
    for (let i = 0; i < 22; i++) {
        const dot = document.createElement('div');
        dot.style.cssText = `
      position:fixed;
      left:${rect.left + rect.width / 2}px;
      top:${rect.top + rect.height / 2}px;
      width:7px; height:7px;
      border-radius:50%;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      pointer-events:none;
      z-index:9998;
      transform:translate(-50%,-50%);
    `;
        document.body.appendChild(dot);
        const angle = (Math.random() * 360) * (Math.PI / 180);
        const dist = Math.random() * 100 + 50;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist;
        dot.animate([
            { transform: `translate(-50%,-50%) translate(0,0) scale(1)`, opacity: 1 },
            { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`, opacity: 0 }
        ], { duration: 700, easing: 'cubic-bezier(0,0.9,0.57,1)', fill: 'forwards', delay: Math.random() * 100 })
            .onfinish = () => dot.remove();
    }
}

seedIfEmpty();
initGuestbook();

// ══════════════════════════════════════════════════════════
// 6. FIREWORKS ENGINE
// ══════════════════════════════════════════════════════════
class FireParticle {
    constructor(x, y, color) {
        this.x = x; this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 1.5;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.012;
        this.size = Math.random() * 3 + 1;
        this.color = color;
        this.gravity = 0.12;
        this.trail = [];
    }
    update() {
        this.trail.push({ x: this.x, y: this.y, alpha: this.alpha });
        if (this.trail.length > 5) this.trail.shift();
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.alpha -= this.decay;
    }
    draw(ctx) {
        this.trail.forEach((t, i) => {
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.size * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = t.alpha * (i / this.trail.length) * 0.4;
            ctx.fill();
        });
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.fill();
    }
}

class Firework {
    constructor(canvas) {
        this.x = Math.random() * canvas.width * 0.7 + canvas.width * 0.15;
        this.y = Math.random() * canvas.height * 0.55 + 30;
        const fireworkPalettes = [
            ['#E8C97B', '#F5D98A', '#FFE9A0'],
            ['#C4426B', '#E8638A', '#FF85A5'],
            ['#F5F0E8', '#E8E0D0', '#FFFFFF'],
            ['#9B7AE8', '#B89AF5', '#D4BEFC'],
            ['#7AE8C4', '#A0F5DA', '#C4FCF0'],
        ];
        const pal = fireworkPalettes[Math.floor(Math.random() * fireworkPalettes.length)];
        this.particles = [];
        const count = Math.floor(Math.random() * 60) + 80;
        for (let i = 0; i < count; i++) {
            this.particles.push(new FireParticle(this.x, this.y, pal[Math.floor(Math.random() * pal.length)]));
        }
    }
    update() { this.particles.forEach(p => p.update()); }
    draw(ctx) { this.particles.forEach(p => p.draw(ctx)); }
    isDead() { return this.particles.every(p => p.alpha <= 0); }
}

let fireworks = [];
let fireworkTimer = null;

window.launchFireworks = function () {
    if (fireworksActive) return;
    fireworksActive = true;

    const canvas = document.getElementById('fireworks-canvas');
    fireworksCtx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Burst schedule
    const delays = [0, 300, 600, 900, 1200, 1700, 2100, 2600, 3100, 3500, 4000, 4600, 5000, 5500, 6000, 6500, 7000, 7400, 7800];
    delays.forEach(d => {
        setTimeout(() => {
            for (let i = 0; i < (d < 1000 ? 2 : 1); i++) {
                fireworks.push(new Firework(canvas));
            }
        }, d);
    });

    // Play hearts floating
    heartsBurst();

    animateFireworks(canvas);

    setTimeout(() => { fireworksActive = false; }, 10000);
};

function animateFireworks(canvas) {
    if (!fireworksActive && fireworks.length === 0) return;

    fireworksCtx.fillStyle = 'rgba(13,13,26,0.18)';
    fireworksCtx.fillRect(0, 0, canvas.width, canvas.height);

    fireworks.forEach((fw, i) => {
        fw.update();
        fw.draw(fireworksCtx);
        if (fw.isDead()) fireworks.splice(i, 1);
    });

    animFrameFireworks = requestAnimationFrame(() => animateFireworks(canvas));
}

// Hearts rain after fireworks
function heartsBurst() {
    const hearts = ['❤️', '💛', '🧡', '💖', '💕', '💞'];
    for (let i = 0; i < 18; i++) {
        setTimeout(() => {
            const el = document.createElement('span');
            el.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            el.style.cssText = `
        position:fixed;
        left:${Math.random() * 90 + 5}vw;
        top:-40px;
        font-size:${Math.random() * 1.5 + 1.2}rem;
        pointer-events:none;
        z-index:9997;
        filter:drop-shadow(0 0 6px rgba(232,201,123,0.5));
      `;
            document.body.appendChild(el);
            el.animate([
                { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
                { transform: `translateY(105vh) rotate(${Math.random() * 60 - 30}deg)`, opacity: 0 }
            ], { duration: Math.random() * 2500 + 3000, easing: 'ease-in', fill: 'forwards' })
                .onfinish = () => el.remove();
        }, Math.random() * 4000);
    }
}

// ══════════════════════════════════════════════════════════
// 7. NAV SCROLL EFFECT
// ══════════════════════════════════════════════════════════
const nav = document.getElementById('main-nav');
window.addEventListener('scroll', () => {
    nav.style.background = window.scrollY > 60
        ? 'rgba(13,13,26,0.97)'
        : 'linear-gradient(to bottom, rgba(13,13,26,0.95) 0%, transparent 100%)';
});

// ══════════════════════════════════════════════════════════
// 8. FLIP CARDS (tap on mobile)
// ══════════════════════════════════════════════════════════
document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
});

// ══════════════════════════════════════════════════════════
// 9. FOOTER YEAR
// ══════════════════════════════════════════════════════════
document.getElementById('footer-year').textContent = new Date().getFullYear();

// ══════════════════════════════════════════════════════════
// 10. INTERACTIVE MOUSE CURSOR (desktop only)
// ══════════════════════════════════════════════════════════
if (window.matchMedia('(hover: hover)').matches) {
    const cursor = document.createElement('div');
    cursor.style.cssText = `
    position:fixed; pointer-events:none; z-index:9999;
    width:10px; height:10px; border-radius:50%;
    background:rgba(232,201,123,0.8);
    transform:translate(-50%,-50%);
    transition: width 0.2s, height 0.2s, background 0.2s;
    mix-blend-mode: screen;
  `;
    document.body.appendChild(cursor);

    const cursorRing = document.createElement('div');
    cursorRing.style.cssText = `
    position:fixed; pointer-events:none; z-index:9998;
    width:32px; height:32px; border-radius:50%;
    border:1px solid rgba(232,201,123,0.3);
    transform:translate(-50%,-50%);
    transition: transform 0.12s ease-out, width 0.2s, height 0.2s;
  `;
    document.body.appendChild(cursorRing);

    let cx = -100, cy = -100;
    document.addEventListener('mousemove', e => {
        cx = e.clientX; cy = e.clientY;
        cursor.style.left = cx + 'px';
        cursor.style.top = cy + 'px';
        cursorRing.style.left = cx + 'px';
        cursorRing.style.top = cy + 'px';
    });

    document.querySelectorAll('a,button,.flip-card').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.width = '16px';
            cursor.style.height = '16px';
            cursor.style.background = 'rgba(196,66,107,0.9)';
            cursorRing.style.width = '48px';
            cursorRing.style.height = '48px';
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.width = '10px';
            cursor.style.height = '10px';
            cursor.style.background = 'rgba(232,201,123,0.8)';
            cursorRing.style.width = '32px';
            cursorRing.style.height = '32px';
        });
    });
}

// ══════════════════════════════════════════════════════════
// 11. EASTER EGG — escribir "amor" en cualquier lugar
// ══════════════════════════════════════════════════════════
let keyBuffer = '';
document.addEventListener('keypress', e => {
    keyBuffer += e.key.toLowerCase();
    if (keyBuffer.length > 4) keyBuffer = keyBuffer.slice(-4);
    if (keyBuffer === 'amor') {
        heartsBurst();
        keyBuffer = '';
    }
});

console.log('%c❤️ BODA DE VIRGINIA & JHEREMI', 'color:#E8C97B;font-size:18px;font-weight:bold;');
console.log('%cHecho con amor y código para dos corazones venezolanos.', 'color:#C4426B;font-size:12px;');
console.log('%cEaster egg: escribe "amor" en cualquier parte de la página ✨', 'color:#9A94AA;font-size:11px;');
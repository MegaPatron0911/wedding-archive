/* ============================================================
   BODA WEBSITE — main.js
   ============================================================ */

// ── FIREBASE ────────────────────────────────────────────────
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, getDocs, Timestamp }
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
let wishType = 'deseo';        // 'deseo' | 'capsula'
let petalsCtx;
let petals = [];
let particles = [];
let animFramePetals;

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
            document.querySelectorAll('.finale-eyebrow, .finale-title, .finale-quote, .finale-from')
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
    const now = new Date();

    // ── Cápsula sellada (fecha de apertura aún no ha llegado) ──
    if (data.isCapsule && data.unlockDate) {
        const unlockDate = data.unlockDate.toDate ? data.unlockDate.toDate() : new Date(data.unlockDate);
        if (unlockDate > now) {
            card.className = 'wish-card capsule-card locked';
            const daysLeft = Math.ceil((unlockDate - now) / 86_400_000);
            const unlockStr = unlockDate.toLocaleDateString('es-VE', { year: 'numeric', month: 'long', day: 'numeric' });
            card.innerHTML = `
              <span class="capsule-lock">🔒</span>
              <div class="wish-author">${escapeHtml(data.name)}</div>
              <div class="capsule-sealed-msg">Un mensaje guardado con amor…</div>
              <div class="wish-time">Se abre en ${daysLeft} día${daysLeft !== 1 ? 's' : ''} · ${unlockStr}</div>
            `;
            return card;
        }
    }

    // ── Deseo normal o cápsula desbloqueada ──
    card.className = `wish-card${data.isCapsule ? ' capsule-card unlocked' : ''}`;
    const date = data.createdAt?.toDate?.()
        ? data.createdAt.toDate().toLocaleDateString('es-VE', { year: 'numeric', month: 'short', day: 'numeric' })
        : new Date().toLocaleDateString('es-VE', { year: 'numeric', month: 'short', day: 'numeric' });
    card.innerHTML = `
      ${data.isCapsule ? '<div class="capsule-badge">💌 Cápsula del Tiempo</div>' : ''}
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

/** Cambia el modo del formulario entre deseo normal y cápsula del tiempo */
window.setWishType = function (type) {
    wishType = type;
    const opts     = document.getElementById('capsule-options');
    const btnD     = document.getElementById('btn-deseo');
    const btnC     = document.getElementById('btn-capsula');
    const btn      = document.getElementById('wish-submit');
    const nameSpan = btn.querySelector('span');
    const iconSpan = btn.querySelector('.btn-icon');
    const textarea = document.getElementById('wish-text');

    if (type === 'capsula') {
        opts.classList.add('visible');
        btnC.classList.add('active');
        btnD.classList.remove('active');
        nameSpan.textContent = 'Sellar cápsula';
        iconSpan.textContent = '⏳';
        textarea.placeholder = 'Escríbeles un mensaje que solo leerán en su aniversario…';
    } else {
        opts.classList.remove('visible');
        btnD.classList.add('active');
        btnC.classList.remove('active');
        nameSpan.textContent = 'Enviar deseo';
        iconSpan.textContent = '💌';
        textarea.placeholder = 'Escríbeles algo especial…';
    }
};

/** Envía un deseo normal o una cápsula del tiempo a Firestore */
window.submitWish = async function () {
    const nameEl  = document.getElementById('wish-name');
    const textEl  = document.getElementById('wish-text');
    const btn      = document.getElementById('wish-submit');
    const nameSpan = btn.querySelector('span');
    const name = nameEl.value.trim();
    const msg  = textEl.value.trim();

    if (!name || !msg) {
        shake(nameEl);
        shake(textEl);
        return;
    }

    const isCapsule = (wishType === 'capsula');
    let unlockDate = null;
    if (isCapsule) {
        const years = parseInt(document.querySelector('input[name="unlock-date"]:checked').value, 10);
        unlockDate = new Date(WEDDING_DATE);
        unlockDate.setFullYear(unlockDate.getFullYear() + years);
    }

    btn.disabled = true;
    nameSpan.textContent = isCapsule ? 'Sellando…' : 'Enviando…';

    try {
        const docData = {
            name,
            message: msg,
            createdAt: serverTimestamp(),
            isCapsule,
        };
        if (isCapsule && unlockDate) {
            docData.unlockDate = Timestamp.fromDate(unlockDate);
        }
        await addDoc(wishesCol, docData);
        nameEl.value = '';
        textEl.value = '';
        if (isCapsule) setWishType('deseo'); // resetear el formulario
        miniConfetti();
    } catch (err) {
        console.error('Error al guardar:', err);
        alert('Hubo un error. Por favor intenta de nuevo. 🙏');
    } finally {
        btn.disabled = false;
        nameSpan.textContent = isCapsule ? 'Sellar cápsula' : 'Enviar deseo';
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
        miniConfetti();
        keyBuffer = '';
    }
});

console.log('%c❤️ BODA DE VIRGINIA & JHEREMI', 'color:#E8C97B;font-size:18px;font-weight:bold;');
console.log('%cHecho con amor y código para dos corazones venezolanos.', 'color:#C4426B;font-size:12px;');
console.log('%cEaster egg: escribe "amor" en cualquier parte de la página ✨', 'color:#9A94AA;font-size:11px;');
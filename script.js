/* ============================================================
   TOMAS MOUSSA PORTFOLIO – script.js
   Particles + Typing Animation + Scroll Effects
   ============================================================ */

'use strict';

/* ---- NAVBAR scroll effect ---- */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveLink();
});

/* ---- Hamburger menu ---- */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');
hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
});
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('active');
    });
});

/* ---- Dark / Light theme toggle ---- */
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const body = document.body;

function applyTheme(isLight) {
    if (isLight) {
        body.classList.add('light');
        themeIcon.className = 'fas fa-moon';
    } else {
        body.classList.remove('light');
        themeIcon.className = 'fas fa-sun';
    }
}

// Restore saved preference
const savedTheme = localStorage.getItem('tm-theme');
applyTheme(savedTheme === 'light');

themeToggle.addEventListener('click', () => {
    const isNowLight = !body.classList.contains('light');
    applyTheme(isNowLight);
    localStorage.setItem('tm-theme', isNowLight ? 'light' : 'dark');
});

/* ---- Active nav link on scroll ---- */
function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 200) current = section.getAttribute('id');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
}

/* ---- Typing animation ---- */
const phrases = [
    'Accounting Student',
    'Future Financial Analyst',
    'Excel Enthusiast',
    'Detail-Oriented Professional'
];
let phraseIdx = 0, charIdx = 0, deleting = false;
const typingEl = document.getElementById('typing-text');

function typeLoop() {
    const current = phrases[phraseIdx];
    if (!deleting) {
        typingEl.textContent = current.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
            deleting = true;
            setTimeout(typeLoop, 1800);
            return;
        }
    } else {
        typingEl.textContent = current.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
            deleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
        }
    }
    setTimeout(typeLoop, deleting ? 60 : 100);
}
typeLoop();

/* ---- AOS-like fade-in observer ---- */
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // cascade children with delay
            entry.target.querySelectorAll('.skill-card, .contact-card, .about-card, .stat').forEach((el, i) => {
                el.style.transitionDelay = `${i * 0.08}s`;
                el.style.opacity = '0';
                el.style.transform = 'translateY(20px)';
                el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, 150 + i * 80);
            });
        }
    });
}, { threshold: 0.15 });
document.querySelectorAll('[data-aos]').forEach(el => observer.observe(el));

/* ---- PARTICLES ---- */
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let W, H, particles = [];

const PARTICLE_COUNT = 80;
const CONNECTION_DIST = 130;
const PARTICLE_SPEED = 0.35;

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', () => { resize(); initParticles(); });
resize();

class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
        this.x = Math.random() * W;
        this.y = initial ? Math.random() * H : (Math.random() < 0.5 ? -10 : H + 10);
        this.vx = (Math.random() - 0.5) * PARTICLE_SPEED;
        this.vy = (Math.random() - 0.5) * PARTICLE_SPEED;
        this.r = Math.random() * 1.8 + 0.6;
        this.alpha = Math.random() * 0.4 + 0.2;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < -20 || this.x > W + 20 || this.y < -20 || this.y > H + 20) this.reset();
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(26, 140, 255, ${this.alpha})`;
        ctx.fill();
    }
}

function initParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
}
initParticles();

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < CONNECTION_DIST) {
                const alpha = (1 - dist / CONNECTION_DIST) * 0.18;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(26, 140, 255, ${alpha})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animate);
}
animate();

/* ---- Mouse repel effect ---- */
let mouse = { x: -9999, y: -9999 };
window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

setInterval(() => {
    particles.forEach(p => {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
            const force = (100 - dist) / 100 * 0.8;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            // clamp speed
            const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
            if (speed > 2) { p.vx = (p.vx / speed) * 2; p.vy = (p.vy / speed) * 2; }
        } else {
            // slowly restore to original speed
            p.vx *= 0.99;
            p.vy *= 0.99;
            if (Math.abs(p.vx) < PARTICLE_SPEED * 0.5) p.vx += (Math.random() - 0.5) * 0.05;
            if (Math.abs(p.vy) < PARTICLE_SPEED * 0.5) p.vy += (Math.random() - 0.5) * 0.05;
        }
    });
}, 16);

/* ---- Contact Form handler ---- */
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');
const sendBtn = document.getElementById('send-btn');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Basic validation
        const name = document.getElementById('cf-name').value.trim();
        const email = document.getElementById('cf-email').value.trim();
        const message = document.getElementById('cf-message').value.trim();
        if (!name || !email || !message) {
            // Shake invalid fields
            [document.getElementById('cf-name'), document.getElementById('cf-email'), document.getElementById('cf-message')].forEach(el => {
                if (!el.value.trim()) {
                    el.style.borderColor = '#ef4444';
                    el.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.2)';
                    setTimeout(() => { el.style.borderColor = ''; el.style.boxShadow = ''; }, 2000);
                }
            });
            return;
        }
        // Simulate send (no backend)
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        setTimeout(() => {
            sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
            sendBtn.disabled = false;
            formSuccess.classList.add('show');
            contactForm.reset();
            setTimeout(() => formSuccess.classList.remove('show'), 4000);
        }, 1200);
    });
}

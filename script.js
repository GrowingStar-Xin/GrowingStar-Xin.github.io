/* ============================================
   NEURAL DRIFT — Interactivity
   ============================================ */

// ─── Particle Network ───────────────────────────────────
class ParticleNetwork {
    constructor() {
        this.canvas = document.getElementById('particleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: -500, y: -500, active: false };
        this.isMobile = window.innerWidth < 768;
        this.particleCount = this.isMobile ? 35 : 75;
        this.connectDist = this.isMobile ? 120 : 160;

        this.initCanvas();
        this.createParticles();
        this.bindEvents();
        this.animate();
    }

    initCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2); // cap for perf
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        this.ctx.scale(dpr, dpr);
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                radius: Math.random() * 2 + 0.8,
                baseRadius: Math.random() * 2 + 0.8,
                pulseSpeed: Math.random() * 0.02 + 0.005,
                pulseOffset: Math.random() * Math.PI * 2,
            });
        }
    }

    bindEvents() {
        window.addEventListener('resize', () => {
            this.isMobile = window.innerWidth < 768;
            this.particleCount = this.isMobile ? 35 : 75;
            this.connectDist = this.isMobile ? 120 : 160;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            this.canvas.width = window.innerWidth * dpr;
            this.canvas.height = window.innerHeight * dpr;
            this.canvas.style.width = window.innerWidth + 'px';
            this.canvas.style.height = window.innerHeight + 'px';
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            this.createParticles();
        });

        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.mouse.active = true;
        });

        document.addEventListener('mouseleave', () => {
            this.mouse.active = false;
        });

        // Touch support
        document.addEventListener('touchmove', (e) => {
            this.mouse.x = e.touches[0].clientX;
            this.mouse.y = e.touches[0].clientY;
            this.mouse.active = true;
        }, { passive: true });

        document.addEventListener('touchend', () => {
            this.mouse.active = false;
        });
    }

    animate() {
        this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        const time = performance.now() * 0.001;

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];

            // Move
            p.x += p.vx;
            p.y += p.vy;

            // Wrap around edges (smooth)
            if (p.x < -20) p.x = window.innerWidth + 20;
            if (p.x > window.innerWidth + 20) p.x = -20;
            if (p.y < -20) p.y = window.innerHeight + 20;
            if (p.y > window.innerHeight + 20) p.y = -20;

            // Pulse radius
            p.radius = p.baseRadius + Math.sin(time * p.pulseSpeed * 60 + p.pulseOffset) * 0.4;

            // Mouse attraction (gentle)
            if (this.mouse.active) {
                const dx = this.mouse.x - p.x;
                const dy = this.mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const attractRadius = 130;
                if (dist < attractRadius) {
                    const force = (1 - dist / attractRadius) * 0.015;
                    p.x += dx * force;
                    p.y += dy * force;
                }
            }

            // Draw connections
            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < this.connectDist) {
                    const opacity = 0.18 * (1 - dist / this.connectDist);
                    // Gradient from cyan to purple based on distance
                    const gradient = this.ctx.createLinearGradient(p.x, p.y, p2.x, p2.y);
                    gradient.addColorStop(0, `rgba(0, 229, 255, ${opacity})`);
                    gradient.addColorStop(0.5, `rgba(0, 229, 255, ${opacity * 0.6})`);
                    gradient.addColorStop(1, `rgba(124, 58, 237, ${opacity * 0.4})`);

                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.strokeStyle = gradient;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.stroke();
                }
            }

            // Draw particle with glow
            const glowRadius = p.radius * 2.5;
            const glow = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
            glow.addColorStop(0, 'rgba(0, 229, 255, 0.5)');
            glow.addColorStop(0.5, 'rgba(0, 229, 255, 0.1)');
            glow.addColorStop(1, 'rgba(0, 229, 255, 0)');

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
            this.ctx.fillStyle = glow;
            this.ctx.fill();

            // Core
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(180, 240, 255, 0.8)';
            this.ctx.fill();
        }

        requestAnimationFrame(() => this.animate());
    }
}

// ─── TypeWriter ─────────────────────────────────────────
class TypeWriter {
    constructor(element, text, speed = 120) {
        this.element = element;
        this.text = text;
        this.speed = speed;
        this.index = 0;
    }

    start(delay = 0) {
        setTimeout(() => this.type(), delay);
        return new Promise(resolve => {
            this.onComplete = resolve;
        });
    }

    type() {
        if (this.index < this.text.length) {
            this.element.textContent += this.text[this.index];
            this.index++;
            setTimeout(() => this.type(), this.speed);
        } else if (this.onComplete) {
            this.onComplete();
        }
    }
}

// ─── Scroll Reveal ──────────────────────────────────────
function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
    });

    document.querySelectorAll('.reveal, .reveal-delay-1, .reveal-delay-2').forEach(el => {
        // Hero delayed elements are controlled by the typing orchestrator
        // Hero: only skip the delayed elements (bio/links), let eyebrow & visual through
        const isHeroDelayed = el.closest('#hero') && (el.classList.contains('reveal-delay-1') || el.classList.contains('reveal-delay-2'));
        if (isHeroDelayed) {
            return;
        }
        observer.observe(el);
    });
}

// ─── 3D Card Tilt ───────────────────────────────────────
function initCardTilt() {
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateY = ((x - centerX) / centerX) * 8;  // max 8deg
            const rotateX = ((centerY - y) / centerY) * 5;  // max 5deg

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
        });
    });
}

// ─── Skill Card Mouse Tracking ──────────────────────────
function initSkillCardGlow() {
    document.querySelectorAll('.skill-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mouse-x', `${x}%`);
            card.style.setProperty('--mouse-y', `${y}%`);
        });
    });
}

// ─── Navbar Scroll ──────────────────────────────────────
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hero = document.getElementById('hero');
    let lastScrollY = 0;
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const currentScrollY = window.pageYOffset;
                const heroBottom = hero.offsetTop + hero.offsetHeight;

                if (currentScrollY > heroBottom - 200) {
                    navbar.classList.add('navbar-visible');
                } else {
                    navbar.classList.remove('navbar-visible');
                }

                lastScrollY = currentScrollY;
                ticking = false;
            });
            ticking = true;
        }
    });

    // Smooth scroll for nav links
    document.querySelectorAll('.nav-links a, .nav-logo').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const target = document.getElementById(targetId);
            if (target) {
                const navHeight = 80;
                const targetPosition = target.offsetTop - navHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth',
                });
            }
        });
    });
}

// ─── Hero Animation Orchestrator ────────────────────────
async function animateHero() {
    const nameTarget = document.getElementById('nameTarget');
    const titleTarget = document.getElementById('titleTarget');
    const cursor = document.querySelector('.cursor');

    // Type name
    const nameWriter = new TypeWriter(nameTarget, '吴琳鑫', 180);
    await nameWriter.start(500);

    // Brief pause, then title
    await new Promise(r => setTimeout(r, 500));
    const titleWriter = new TypeWriter(titleTarget, 'AI 应用开发工程师', 100);
    await titleWriter.start(0);

    // Keep cursor blinking
    cursor.classList.add('done');

    // Reveal the delayed hero elements
    document.querySelectorAll('.reveal-delay-1, .reveal-delay-2').forEach(el => {
        el.classList.add('revealed');
    });
}

// ─── Init ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Particle network starts immediately
    new ParticleNetwork();

    // Hero animation
    animateHero();

    // Scroll-driven features
    initScrollReveal();
    initNavbar();

    // Interactive card effects
    initCardTilt();
    initSkillCardGlow();

    // Reveal the greeting immediately
    document.querySelector('.hero-eyebrow')?.classList.add('revealed');
});

/* ═══════════════════════════════════════════════════════════════════════════
   SYED ABBAS SHAH — PORTFOLIO SCRIPT
   Typing animation · Scroll reveal · Canvas particles · GitHub API
   Smooth scroll · Navbar · Mobile menu · Form handling · Cursor
═══════════════════════════════════════════════════════════════════════════ */

'use strict';

/* ─── CONFIG ──────────────────────────────────────────────────────────────── */
const GITHUB_USERNAME = 'syedabbas115391'; // ← change to actual username when needed
const TYPED_STRINGS = [
    'AI & ML Developer',
    'Python Enthusiast',
    'Computer Vision Engineer',
    'Web Developer',
    'CS Student @ UET Mardan',
];

/* ─── UTILITIES ───────────────────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ════════════════════════════════════════════════════════════════════════════
   1. CUSTOM CURSOR
════════════════════════════════════════════════════════════════════════════ */
(function initCursor() {
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    if (!dot || !ring) return;

    let mx = -100,
        my = -100;
    let rx = -100,
        ry = -100;
    let raf;

    document.addEventListener('mousemove', (e) => { mx = e.clientX;
        my = e.clientY; });

    function loop() {
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;

        dot.style.left = mx + 'px';
        dot.style.top = my + 'px';
        ring.style.left = rx + 'px';
        ring.style.top = ry + 'px';
        raf = requestAnimationFrame(loop);
    }
    loop();

    document.addEventListener('mousedown', () => {
        dot.style.transform = 'translate(-50%, -50%) scale(0.6)';
        ring.style.transform = 'translate(-50%, -50%) scale(0.8)';
    });
    document.addEventListener('mouseup', () => {
        dot.style.transform = 'translate(-50%, -50%) scale(1)';
        ring.style.transform = 'translate(-50%, -50%) scale(1)';
    });

    $$('a, button, [role=button]').forEach(el => {
        el.addEventListener('mouseenter', () => { ring.style.width = '56px';
            ring.style.height = '56px';
            ring.style.borderColor = 'rgba(79,142,247,0.7)'; });
        el.addEventListener('mouseleave', () => { ring.style.width = '36px';
            ring.style.height = '36px';
            ring.style.borderColor = 'rgba(79,142,247,0.5)'; });
    });
})();

/* ════════════════════════════════════════════════════════════════════════════
   2. HERO CANVAS — PARTICLE GRID
════════════════════════════════════════════════════════════════════════════ */
(function initCanvas() {
    const canvas = $('#heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [],
        mouse = { x: null, y: null };
    const COUNT = 90;

    function resize() {
        W = canvas.width = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.r = Math.random() * 1.8 + 0.6;
            this.alpha = Math.random() * 0.5 + 0.2;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > W) this.vx *= -1;
            if (this.y < 0 || this.y > H) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(79,142,247,${this.alpha})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < COUNT; i++) particles.push(new Particle());

    function drawConnections() {
        const maxDist = 130;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < maxDist) {
                    const opacity = (1 - dist / maxDist) * 0.18;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(79,142,247,${opacity})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
            if (mouse.x !== null) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 160) {
                    const opacity = (1 - dist / 160) * 0.45;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(168,85,247,${opacity})`;
                    ctx.lineWidth = 0.9;
                    ctx.stroke();
                }
            }
        }
    }

    canvas.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => { mouse.x = null;
        mouse.y = null; });

    function animate() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update();
            p.draw(); });
        drawConnections();
        requestAnimationFrame(animate);
    }
    animate();
})();

/* ════════════════════════════════════════════════════════════════════════════
   3. TYPING ANIMATION
════════════════════════════════════════════════════════════════════════════ */
(function initTyping() {
    const el = $('#typedText');
    if (!el) return;

    let strIdx = 0,
        charIdx = 0,
        deleting = false,
        paused = false;

    function tick() {
        const current = TYPED_STRINGS[strIdx];
        if (paused) { setTimeout(tick, 1600);
            paused = false; return; }

        if (!deleting) {
            el.textContent = current.slice(0, ++charIdx);
            if (charIdx === current.length) { deleting = true;
                paused = true; }
            setTimeout(tick, 75 + Math.random() * 40);
        } else {
            el.textContent = current.slice(0, --charIdx);
            if (charIdx === 0) {
                deleting = false;
                strIdx = (strIdx + 1) % TYPED_STRINGS.length;
            }
            setTimeout(tick, 40);
        }
    }
    setTimeout(tick, 900);
})();

/* ════════════════════════════════════════════════════════════════════════════
   4. STICKY NAVBAR + ACTIVE LINK
════════════════════════════════════════════════════════════════════════════ */
(function initNavbar() {
    const nav = $('#navbar');
    const links = $$('.nav-link');

    function onScroll() {
        nav.classList.toggle('scrolled', window.scrollY > 24);

        // Active link detection
        const sections = $$('section[id]');
        let current = '';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
        });
        links.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + current);
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();

/* ════════════════════════════════════════════════════════════════════════════
   5. MOBILE HAMBURGER
════════════════════════════════════════════════════════════════════════════ */
(function initHamburger() {
    const btn = $('#hamburger');
    const menu = $('#navLinks');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        btn.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open);
    });

    // Close on link click
    $$('.nav-link').forEach(a => {
        a.addEventListener('click', () => {
            menu.classList.remove('open');
            btn.classList.remove('open');
        });
    });

    // Close on outside click
    document.addEventListener('click', e => {
        if (!menu.contains(e.target) && !btn.contains(e.target)) {
            menu.classList.remove('open');
            btn.classList.remove('open');
        }
    });
})();

/* ════════════════════════════════════════════════════════════════════════════
   6. SMOOTH SCROLLING
════════════════════════════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
        const href = anchor.getAttribute('href');
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const nav = document.getElementById('navbar');
        const navH = nav ? nav.getBoundingClientRect().height : 72;
        const targetTop = target.getBoundingClientRect().top + window.pageYOffset - navH - 20;
        window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    });
});

/* ════════════════════════════════════════════════════════════════════════════
   7. SCROLL REVEAL
════════════════════════════════════════════════════════════════════════════ */
(function initReveal() {
    const els = $$('.reveal-up, .reveal-left, .reveal-right');
    if (!els.length) return;

    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('revealed');
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => io.observe(el));
})();

/* ════════════════════════════════════════════════════════════════════════════
   8. SKILL BAR ANIMATION
════════════════════════════════════════════════════════════════════════════ */
(function initSkillBars() {
    const fills = $$('.skill-fill');
    if (!fills.length) return;

    const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const w = e.target.dataset.width || '70';
                e.target.style.width = w + '%';
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.3 });

    fills.forEach(el => io.observe(el));
})();

/* ════════════════════════════════════════════════════════════════════════════
   9. SCROLL TO TOP BUTTON
════════════════════════════════════════════════════════════════════════════ */
(function initScrollTop() {
    const btn = $('#scrollTop');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();

/* ════════════════════════════════════════════════════════════════════════════
   10. GITHUB REPOS API
════════════════════════════════════════════════════════════════════════════ */
(function initGitHubRepos() {
    const grid = $('#reposGrid');
    if (!grid) return;

    const LANG_COLORS = {
        Python: '#3572A5',
        JavaScript: '#f1e05a',
        HTML: '#e34c26',
        CSS: '#563d7c',
        TypeScript: '#2b7489',
        Jupyter: '#DA5B0B',
        Shell: '#89e051',
        default: '#8b9dc8',
    };

    // Static fallback cards shown if API is slow/unavailable
    const FALLBACK_REPOS = [
        { name: 'face-recognition-attendance', description: 'Automated attendance system using real-time face detection and recognition with Flask & SQLite.', language: 'Python', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/' + GITHUB_USERNAME, updated_at: new Date().toISOString() },
        { name: 'iris-flower-classification', description: 'ML classification on the Iris dataset with multiple algorithms and visualised decision boundaries.', language: 'Python', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/' + GITHUB_USERNAME, updated_at: new Date().toISOString() },
        { name: 'student-management-system', description: 'Full-stack web app for managing student records, grades and attendance with CRUD operations.', language: 'Python', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/' + GITHUB_USERNAME, updated_at: new Date().toISOString() },
        { name: 'personal-portfolio', description: 'Premium dark-theme developer portfolio with GitHub API, animations and smooth scroll.', language: 'HTML', stargazers_count: 0, forks_count: 0, html_url: 'https://github.com/' + GITHUB_USERNAME, updated_at: new Date().toISOString() },
    ];

    function renderCards(repos) {
        grid.innerHTML = '';
        repos.filter(r => !r.fork).slice(0, 8).forEach((repo, i) => {
            const langColor = LANG_COLORS[repo.language] || LANG_COLORS.default;
            const card = document.createElement('a');
            card.href = repo.html_url;
            card.target = '_blank';
            card.rel = 'noopener noreferrer';
            card.className = 'repo-card reveal-up';
            card.style.transitionDelay = i * 0.08 + 's';
            card.innerHTML =
                '<div class="repo-card__name"><i class="fas fa-code-branch"></i>' + escapeHtml(repo.name) + '</div>' +
                '<p class="repo-card__desc">' + escapeHtml(repo.description || 'No description provided.') + '</p>' +
                '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                (repo.language ? '<span class="repo-lang" style="border-color:' + langColor + '40;color:' + langColor + '">' + escapeHtml(repo.language) + '</span>' : '') +
                '</div>' +
                '<div class="repo-card__meta">' +
                '<span><i class="fas fa-star"></i> ' + repo.stargazers_count + '</span>' +
                '<span><i class="fas fa-code-branch"></i> ' + repo.forks_count + '</span>' +
                '<span><i class="fas fa-clock"></i> ' + timeAgo(repo.updated_at) + '</span>' +
                '</div>';
            grid.appendChild(card);
        });
        setTimeout(() => {
            const io = new IntersectionObserver(entries => {
                entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed');
                        io.unobserve(e.target); } });
            }, { threshold: 0.1 });
            Array.from(grid.querySelectorAll('.repo-card.reveal-up')).forEach(c => io.observe(c));
        }, 50);
    }

    async function fetchRepos() {
        // 5-second hard timeout — page never hangs
        const timer = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000));
        try {
            const res = await Promise.race([
                fetch('https://api.github.com/users/' + GITHUB_USERNAME + '/repos?sort=updated&per_page=8'),
                timer
            ]);
            if (!res.ok) throw new Error('status ' + res.status);
            const repos = await res.json();
            if (!Array.isArray(repos) || !repos.length) throw new Error('empty');
            renderCards(repos);
        } catch (err) {
            console.warn('GitHub API:', err.message, '— showing fallback cards');
            renderCards(FALLBACK_REPOS);
        }
    }

    function escapeHtml(str) {
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }

    function timeAgo(iso) {
        const diff = Date.now() - new Date(iso).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        if (days < 30) return `${days}d ago`;
        const months = Math.floor(days / 30);
        if (months < 12) return `${months}mo ago`;
        return `${Math.floor(months / 12)}y ago`;
    }

    fetchRepos();
})();

/* ════════════════════════════════════════════════════════════════════════════
   11. CONTACT FORM
════════════════════════════════════════════════════════════════════════════ */
(function initContactForm() {
    const form = $('#contactForm');
    const success = $('#formSuccess');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const name = $('#nameInput').value.trim();
        const email = $('#emailInput').value.trim();
        const subject = $('#subjectInput').value.trim();
        const message = $('#messageInput').value.trim();
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!name || !email || !subject || !message) {
            shakeForm();
            return;
        }
        if (!emailRe.test(email)) {
            $('#emailInput').focus();
            shakeField($('#emailInput'));
            return;
        }

        // Simulate send — replace with actual back-end / EmailJS call
        const btn = form.querySelector('button[type=submit]');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';

        setTimeout(() => {
            form.reset();
            $$('label', form).forEach(l => l.style.top = '');
            btn.disabled = false;
            btn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
            success.style.display = 'flex';
            setTimeout(() => { success.style.display = 'none'; }, 5000);
        }, 1200);
    });

    function shakeForm() {
        form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300, iterations: 2 });
    }

    function shakeField(el) {
        el.style.borderColor = '#f87171';
        el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 250, iterations: 2 });
        setTimeout(() => { el.style.borderColor = ''; }, 1500);
    }
})();

/* ════════════════════════════════════════════════════════════════════════════
   12. HERO INITIAL REVEAL
════════════════════════════════════════════════════════════════════════════ */
(function initHeroReveal() {
    const heroEls = $$('.hero .reveal-up, .hero .reveal-right, .hero .reveal-left');
    heroEls.forEach((el, i) => {
        setTimeout(() => { el.classList.add('revealed'); }, 200 + i * 140);
    });
})();

/* ════════════════════════════════════════════════════════════════════════════
   13. SECTION BACKGROUND TILT (subtle mouse parallax)
════════════════════════════════════════════════════════════════════════════ */
(function initParallax() {
    const glows = $$('.hero-glow');
    document.addEventListener('mousemove', e => {
        const px = (e.clientX / window.innerWidth - 0.5) * 24;
        const py = (e.clientY / window.innerHeight - 0.5) * 24;
        glows.forEach((g, i) => {
            const d = i === 0 ? 1 : -1;
            g.style.transform = `translate(${px * d * 0.5}px, ${py * d * 0.5}px)`;
        });
    });
})();

/* ════════════════════════════════════════════════════════════════════════════
   14. NAVBAR LINK SMOOTH SCROLL (offset for fixed nav)
════════════════════════════════════════════════════════════════════════════ */
// (already handled in section 6 above)

/* ════════════════════════════════════════════════════════════════════════════
   15. PROFILE IMAGE CLICK ANIMATION
════════════════════════════════════════════════════════════════════════════ */
(function initProfileAnim() {
    const frame = document.querySelector('.hero-image-frame');
    const img = document.querySelector('.hero-profile-img');
    if (!frame || !img) return;

    function spawnRipples() {
        [0, 130, 260].forEach(delay => {
            setTimeout(() => {
                const ring = document.createElement('div');
                ring.className = 'profile-ripple';
                frame.appendChild(ring);
                ring.addEventListener('animationend', () => ring.remove());
            }, delay);
        });
    }

    const COLORS = ['#4f8ef7', '#a855f7', '#22d3ee', '#7eb0ff', '#c084fc', '#f472b6'];
    const ICONS = ['⚡', '★', '●', '◆', '▲', '✦', '⬟'];

    function spawnBurst() {
        const rect = frame.getBoundingClientRect();
        const cx = rect.left + rect.width / 2 + window.scrollX;
        const cy = rect.top + rect.height / 2 + window.scrollY;

        for (let i = 0; i < 16; i++) {
            const p = document.createElement('div');
            p.className = 'profile-particle';
            const angle = (i / 16) * 360 + Math.random() * 22;
            const dist = 90 + Math.random() * 90;
            const size = 7 + Math.random() * 8;
            const color = COLORS[Math.floor(Math.random() * COLORS.length)];
            const icon = ICONS[Math.floor(Math.random() * ICONS.length)];
            const dur = 650 + Math.random() * 500;
            const rad = angle * Math.PI / 180;
            const tx = Math.cos(rad) * dist;
            const ty = Math.sin(rad) * dist;

            p.textContent = icon;
            p.style.cssText = `
        position:fixed;
        left:${rect.left + rect.width/2}px;
        top:${rect.top + rect.height/2}px;
        font-size:${size}px; color:${color};
        pointer-events:none; z-index:9999;
        --tx:${tx}px; --ty:${ty}px;
        animation: particleBurst ${dur}ms cubic-bezier(0,.9,.57,1) forwards;
      `;
            document.body.appendChild(p);
            p.addEventListener('animationend', () => p.remove());
        }
    }

    function popImage() {
        img.classList.remove('profile-pop');
        void img.offsetWidth;
        img.classList.add('profile-pop');
        img.addEventListener('animationend', () => img.classList.remove('profile-pop'), { once: true });
    }

    frame.addEventListener('click', () => {
        spawnRipples();
        spawnBurst();
        popImage();
    });

    frame.addEventListener('mouseenter', () => { frame.style.transform = 'scale(1.04) translateY(-5px)'; });
    frame.addEventListener('mouseleave', () => { frame.style.transform = ''; });
    frame.style.transition = 'transform 0.45s cubic-bezier(0.34,1.56,0.64,1)';
    frame.style.cursor = 'pointer';
})();

console.log('%c Syed Abbas Shah Portfolio ', 'background:#4f8ef7;color:#fff;font-weight:bold;padding:6px 12px;border-radius:4px;');
console.log('%c Built with HTML · CSS · JavaScript ', 'color:#a855f7;font-size:12px;');
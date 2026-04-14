    (function() {
        // ======================= 1. COMPLEX ANIMATED BACKGROUND =======================
        const canvas = document.getElementById('dtvCanvas');
        let ctx = canvas.getContext('2d');
        let w, h;
        let particlesArray = [];
        const PARTICLE_COUNT = 170;
        let mouseXPos = null, mouseYPos = null;
        let animFrame;

        function resizeCanvas() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w;
            canvas.height = h;
            initParticles();
        }

        class DTVParticle {
            constructor(x, y, rad, vx, vy, colorHue) {
                this.x = x;
                this.y = y;
                this.rad = rad;
                this.vx = vx;
                this.vy = vy;
                this.hue = colorHue;
                this.color = `hsla(${colorHue}, 85%, 62%, 0.55)`;
            }
            draw() {
                if (!ctx) return;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.rad, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 8;
                ctx.shadowColor = 'rgba(0, 230, 200, 0.5)';
                ctx.fill();
                ctx.shadowBlur = 0;
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x - this.rad < 0) { this.x = this.rad; this.vx = -this.vx; }
                if (this.x + this.rad > w) { this.x = w - this.rad; this.vx = -this.vx; }
                if (this.y - this.rad < 0) { this.y = this.rad; this.vy = -this.vy; }
                if (this.y + this.rad > h) { this.y = h - this.rad; this.vy = -this.vy; }
                let spd = Math.abs(this.vx) + Math.abs(this.vy);
                let newHue = (this.hue + spd * 12) % 360;
                this.color = `hsla(${newHue}, 80%, 65%, 0.6)`;
            }
        }

        function initParticles() {
            particlesArray = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                let rad = 2 + Math.random() * 4.5;
                let x = Math.random() * w;
                let y = Math.random() * h;
                let vx = (Math.random() - 0.5) * 0.75;
                let vy = (Math.random() - 0.5) * 0.75;
                let hue = 160 + Math.random() * 130;
                particlesArray.push(new DTVParticle(x, y, rad, vx, vy, hue));
            }
        }

        function drawConnections() {
            if (!ctx) return;
            for (let i = 0; i < particlesArray.length; i++) {
                for (let j = i + 1; j < particlesArray.length; j++) {
                    const dx = particlesArray[i].x - particlesArray[j].x;
                    const dy = particlesArray[i].y - particlesArray[j].y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 130) {
                        let opacity = (1 - dist / 130) * 0.4;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                        ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                        ctx.strokeStyle = `rgba(0, 220, 210, ${opacity})`;
                        ctx.lineWidth = 1.2;
                        ctx.stroke();
                    }
                }
            }
            if (mouseXPos !== null && mouseYPos !== null) {
                for (let p of particlesArray) {
                    let dx = p.x - mouseXPos;
                    let dy = p.y - mouseYPos;
                    let dist = Math.hypot(dx, dy);
                    if (dist < 160) {
                        let linkOp = (1 - dist / 160) * 0.5;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(mouseXPos, mouseYPos);
                        ctx.strokeStyle = `rgba(0, 255, 200, ${linkOp})`;
                        ctx.lineWidth = 1.8;
                        ctx.stroke();
                    }
                }
            }
        }

        function animateBackground() {
            if (!ctx) return;
            ctx.clearRect(0, 0, w, h);
            let vignette = ctx.createLinearGradient(0, 0, w, h);
            vignette.addColorStop(0, 'rgba(0,0,0,0.2)');
            vignette.addColorStop(1, 'rgba(0, 8, 20, 0.4)');
            ctx.fillStyle = vignette;
            ctx.fillRect(0, 0, w, h);
            for (let p of particlesArray) {
                p.update();
                p.draw();
            }
            drawConnections();
            animFrame = requestAnimationFrame(animateBackground);
        }

        function onMouseMove(e) { mouseXPos = e.clientX; mouseYPos = e.clientY; }
        function onMouseLeave() { mouseXPos = null; mouseYPos = null; }
        
        window.addEventListener('resize', () => { resizeCanvas(); });
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseleave', onMouseLeave);
        resizeCanvas();
        animateBackground();

        // ======================= 2. HOME PAGE INTERACTIVITY =======================
        const commandInput = document.getElementById('commandInput');
        const statusToast = document.getElementById('statusToast');
        
        function showToast(message, isError = false) {
            statusToast.textContent = message;
            if (isError) statusToast.style.borderLeftColor = '#ff7e6b';
            else statusToast.style.borderLeftColor = '#00e6c8';
            statusToast.classList.add('show');
            setTimeout(() => statusToast.classList.remove('show'), 3000);
        }

        function handleCommand() {
            const cmd = commandInput.value.trim().toLowerCase();
            if (!cmd) {
                showToast("⌘ Please enter a command or search query", false);
                return;
            }
            
            if (cmd === 'features' || cmd === 'feature') {
                showToast("✨ Exploring Features: Quantum Security, Lightning Speed, Immersive UI, Advanced Analytics");
                document.querySelector('.features-grid').scrollIntoView({ behavior: 'smooth' });
            } else if (cmd === 'stats' || cmd === 'analytics') {
                showToast("📊 DTV+ Stats: 1.2M+ users | 99.9% uptime | 150+ countries | 10K+ enterprises");
            } else if (cmd === 'help' || cmd === 'commands') {
                showToast("⌘ Available: 'features', 'stats', 'about', 'contact', 'pricing'");
            } else if (cmd === 'about') {
                showToast("DTV+ is a next-gen digital ecosystem built for innovation and security.");
            } else if (cmd === 'contact') {
                showToast("📧 support@dtvplus.com | 📞 +1 (800) DTV-PLUS");
            } else if (cmd === 'pricing') {
                showToast("💎 Plans: Free • Pro • Enterprise. Contact sales for custom pricing.");
            } else {
                showToast(`🔍 Searching DTV+ for "${cmd}"... (demo mode)`);
            }
            commandInput.value = '';
        }

        function addRipple(button) {
            button.addEventListener('click', (e) => {
                const rect = button.getBoundingClientRect();
                const rippleSpan = document.createElement('span');
                rippleSpan.className = 'ripple-effect';
                const size = Math.max(rect.width, rect.height);
                rippleSpan.style.width = rippleSpan.style.height = `${size}px`;
                rippleSpan.style.left = `${e.clientX - rect.left - size/2}px`;
                rippleSpan.style.top = `${e.clientY - rect.top - size/2}px`;
                button.style.position = 'relative';
                button.appendChild(rippleSpan);
                setTimeout(() => rippleSpan.remove(), 650);
            });
        }

        // Navigation handlers
        document.getElementById('navHome')?.addEventListener('click', () => showToast("🏠 You're already on the Home page"));
        document.getElementById('navDashboard')?.addEventListener('click', () => showToast("📊 Dashboard would load here. Sign in to access your personal dashboard."));
        document.getElementById('navFeatures')?.addEventListener('click', () => {
            showToast("✨ Scrolling to DTV+ features");
            document.querySelector('.features-grid').scrollIntoView({ behavior: 'smooth' });
        });
        document.getElementById('navSupport')?.addEventListener('click', () => showToast("💬 Support: help.dtvplus.com | 24/7 live chat available"));
        document.getElementById('navSignInBtn')?.addEventListener('click', () => showToast("🔐 Sign In portal would open. Redirecting to secure login..."));
        document.getElementById('navSignUpBtn')?.addEventListener('click', () => showToast("📝 Create your DTV+ account and join the ecosystem."));
        
        // Button handlers
        const exploreBtn = document.getElementById('exploreBtn');
        const learnMoreBtn = document.getElementById('learnMoreBtn');
        const contactBtn = document.getElementById('contactBtn');
        const getStartedBtn = document.getElementById('getStartedBtn');
        const watchDemoBtn = document.getElementById('watchDemoBtn');
        
        if (exploreBtn) exploreBtn.addEventListener('click', () => showToast("🚀 Exploring DTV+ Platform — next-gen features loading..."));
        if (learnMoreBtn) learnMoreBtn.addEventListener('click', () => showToast("📖 Learn more: Visit docs.dtvplus.com for comprehensive guides"));
        if (contactBtn) contactBtn.addEventListener('click', () => showToast("💼 Contact our sales team: enterprise@dtvplus.com"));
        if (getStartedBtn) getStartedBtn.addEventListener('click', () => showToast("✨ Get started with DTV+ Free Tier — no credit card required"));
        if (watchDemoBtn) watchDemoBtn.addEventListener('click', () => showToast("▶ Demo video would play. Experience DTV+ in action."));
        
        // Command input enter key
        commandInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleCommand();
        });
        
        // Add ripple to all buttons
        const allButtons = document.querySelectorAll('.dtv-btn, .nav-btn');
        allButtons.forEach(btn => addRipple(btn));
        
        // Animated stats counter (simple effect)
        const statsNumbers = document.querySelectorAll('.stat-number');
        const originalValues = ['1.2M+', '99.9%', '150+', '10K+'];
        statsNumbers.forEach((el, idx) => {
            el.style.transition = 'all 0.3s';
        });
        
        // Hover effect on stat cards
        document.querySelectorAll('.stat-card').forEach((card, idx) => {
            card.addEventListener('mouseenter', () => {
                const num = statsNumbers[idx];
                num.style.transform = 'scale(1.05)';
                setTimeout(() => num.style.transform = 'scale(1)', 200);
            });
        });
        
        showToast("✨ Welcome to DTV+ • Next-Gen Digital Ecosystem");
        
        // 3D tilt effect on cards
        const cards = document.querySelectorAll('.feature-card, .stat-card');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(500px) rotateX(${y * 5}deg) rotateY(${x * 5}deg) translateY(-3px)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(500px) rotateX(0deg) rotateY(0deg) translateY(0px)';
            });
        });
    })();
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

        // ======================= 2. CONTACT PAGE INTERACTIVITY =======================
        const statusToast = document.getElementById('statusToast');
        
        function showToast(message, isError = false) {
            statusToast.textContent = message;
            if (isError) statusToast.style.borderLeftColor = '#ff7e6b';
            else statusToast.style.borderLeftColor = '#00e6c8';
            statusToast.classList.add('show');
            setTimeout(() => statusToast.classList.remove('show'), 3500);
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

        // Form elements
        const firstName = document.getElementById('firstName');
        const lastName = document.getElementById('lastName');
        const contactEmail = document.getElementById('contactEmail');
        const subject = document.getElementById('subject');
        const message = document.getElementById('message');
        const sendBtn = document.getElementById('sendMessageBtn');
        const clearBtn = document.getElementById('clearFormBtn');

        function validateEmail(email) {
            const re = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
            return re.test(email);
        }

        function sendMessage() {
            const fName = firstName.value.trim();
            const lName = lastName.value.trim();
            const email = contactEmail.value.trim();
            const subj = subject.value.trim();
            const msg = message.value.trim();

            if (!fName) {
                showToast("Please enter your first name", true);
                firstName.focus();
                return;
            }
            if (!lName) {
                showToast("Please enter your last name", true);
                lastName.focus();
                return;
            }
            if (!email) {
                showToast("Please enter your email address", true);
                contactEmail.focus();
                return;
            }
            if (!validateEmail(email)) {
                showToast("Please enter a valid email address", true);
                contactEmail.focus();
                return;
            }
            if (!subj) {
                showToast("Please enter a subject", true);
                subject.focus();
                return;
            }
            if (!msg) {
                showToast("Please enter your message", true);
                message.focus();
                return;
            }
            if (msg.length < 10) {
                showToast("Message must be at least 10 characters", true);
                message.focus();
                return;
            }

            showToast(`📨 Sending your message to DTV+ support...`, false);
            
            setTimeout(() => {
                showToast(`✓ Thank you ${fName}! Your message has been sent. We'll respond within 24 hours.`, false);
                // Clear form after successful send
                firstName.value = '';
                lastName.value = '';
                contactEmail.value = '';
                subject.value = '';
                message.value = '';
            }, 1500);
        }

        function clearForm() {
            firstName.value = '';
            lastName.value = '';
            contactEmail.value = '';
            subject.value = '';
            message.value = '';
            showToast("Form cleared. Ready for your message.", false);
            firstName.focus();
        }

        // Navigation handlers
        document.getElementById('logoHome')?.addEventListener('click', () => {
            showToast("🏠 Returning to DTV+ Home page");
            setTimeout(() => window.location.href = '#', 500);
        });
        document.getElementById('navHome')?.addEventListener('click', () => showToast("🏠 Navigate to DTV+ Home"));
        document.getElementById('navDashboard')?.addEventListener('click', () => showToast("📊 Dashboard would load here. Sign in to access."));
        document.getElementById('navFeatures')?.addEventListener('click', () => showToast("✨ Explore DTV+ powerful features"));
        document.getElementById('navSignInBtn')?.addEventListener('click', () => showToast("🔐 Sign In portal. Redirecting to secure login..."));
        document.getElementById('navSignUpBtn')?.addEventListener('click', () => showToast("📝 Create your DTV+ account. Join the ecosystem."));
        
        // Social buttons
        document.getElementById('twitterBtn')?.addEventListener('click', () => showToast("🐦 Follow DTV+ on Twitter: @dtvplus"));
        document.getElementById('linkedinBtn')?.addEventListener('click', () => showToast("🔗 Connect with DTV+ on LinkedIn"));
        document.getElementById('githubBtn')?.addEventListener('click', () => showToast("💻 Check our open-source repos on GitHub"));
        document.getElementById('discordBtn')?.addEventListener('click', () => showToast("🎮 Join our Discord community: discord.gg/dtvplus"));
        
        sendBtn.addEventListener('click', sendMessage);
        clearBtn.addEventListener('click', clearForm);
        
        // Enter key on message textarea
        message.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        
        // Add ripple to all buttons
        const allButtons = document.querySelectorAll('.dtv-btn, .nav-btn, .social-btn');
        allButtons.forEach(btn => addRipple(btn));
        
        // 3D tilt effect on info cards and form
        const tiltElements = document.querySelectorAll('.info-card, .form-section, .info-section, .map-section');
        tiltElements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                el.style.transform = `perspective(800px) rotateX(${y * 3}deg) rotateY(${x * 3}deg) translateY(-2px)`;
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
            });
        });
        
        showToast("✨ DTV+ Contact Center • We're here to help");
    })();
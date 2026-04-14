 (function() {
        // ======================= 1. COMPLEX ANIMATED BACKGROUND (Particle Network + Interactive) =======================
        const canvas = document.getElementById('dtvCanvas');
        let ctx = canvas.getContext('2d');
        let w, h;
        let particlesArray = [];
        const PARTICLE_COUNT = 150;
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
                // Elastic borders
                if (this.x - this.rad < 0) { this.x = this.rad; this.vx = -this.vx; }
                if (this.x + this.rad > w) { this.x = w - this.rad; this.vx = -this.vx; }
                if (this.y - this.rad < 0) { this.y = this.rad; this.vy = -this.vy; }
                if (this.y + this.rad > h) { this.y = h - this.rad; this.vy = -this.vy; }
                
                // dynamic color shift based on speed
                let spd = Math.abs(this.vx) + Math.abs(this.vy);
                let newHue = (this.hue + spd * 12) % 360;
                this.color = `hsla(${newHue}, 80%, 65%, 0.6)`;
            }
        }

        function initParticles() {
            particlesArray = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                let rad = 2 + Math.random() * 4.2;
                let x = Math.random() * w;
                let y = Math.random() * h;
                let vx = (Math.random() - 0.5) * 0.7;
                let vy = (Math.random() - 0.5) * 0.7;
                let hue = 160 + Math.random() * 130; // cyan to violet range
                particlesArray.push(new DTVParticle(x, y, rad, vx, vy, hue));
            }
        }

        function drawConnections() {
            if (!ctx) return;
            // Draw connections between close particles
            for (let i = 0; i < particlesArray.length; i++) {
                for (let j = i + 1; j < particlesArray.length; j++) {
                    const dx = particlesArray[i].x - particlesArray[j].x;
                    const dy = particlesArray[i].y - particlesArray[j].y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 125) {
                        let opacity = (1 - dist / 125) * 0.38;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                        ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                        ctx.strokeStyle = `rgba(0, 220, 210, ${opacity})`;
                        ctx.lineWidth = 1.2;
                        ctx.stroke();
                    }
                }
            }
            // Mouse interactive glow connections (premium)
            if (mouseXPos !== null && mouseYPos !== null) {
                for (let p of particlesArray) {
                    let dx = p.x - mouseXPos;
                    let dy = p.y - mouseYPos;
                    let dist = Math.hypot(dx, dy);
                    if (dist < 150) {
                        let linkOp = (1 - dist / 150) * 0.55;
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
            // add subtle vignette overlay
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

        function onMouseMove(e) {
            mouseXPos = e.clientX;
            mouseYPos = e.clientY;
        }
        function onMouseLeave() { mouseXPos = null; mouseYPos = null; }
        
        window.addEventListener('resize', () => { resizeCanvas(); });
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseleave', onMouseLeave);
        resizeCanvas();
        animateBackground();

        // ======================= 2. DTV+ SIGN-IN FORM LOGIC (Professional & Secure Feel) =======================
        const emailInput = document.getElementById('dtvEmail');
        const passwordInput = document.getElementById('dtvPassword');
        const signinBtn = document.getElementById('signinBtnDTV');
        const resetBtn = document.getElementById('resetBtnDTV');
        const guestBtn = document.getElementById('guestBtnDTV');
        const statusDiv = document.getElementById('dtvStatusMsg');
        const forgotLink = document.getElementById('forgotPasswordLink');
        const createLink = document.getElementById('createAccountLink');

        // Helper for updating status messages
        function setStatusMessage(msg, isError = false, isSuccess = false) {
            statusDiv.style.transition = 'opacity 0.2s';
            statusDiv.style.opacity = '0';
            setTimeout(() => {
                if (isError) {
                    statusDiv.innerHTML = `⚠️ ${msg}`;
                    statusDiv.style.borderLeftColor = '#ff7e6b';
                    statusDiv.style.color = '#ffc8b0';
                } else if (isSuccess) {
                    statusDiv.innerHTML = `✓ ${msg}`;
                    statusDiv.style.borderLeftColor = '#4ade80';
                    statusDiv.style.color = '#d0ffd0';
                } else {
                    statusDiv.innerHTML = `ℹ️ ${msg}`;
                    statusDiv.style.borderLeftColor = '#00e6c8';
                    statusDiv.style.color = '#c2e0ff';
                }
                statusDiv.style.opacity = '1';
            }, 80);
        }

        function validateEmailFormat(email) {
            const re = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
            if (email.includes('@') && !re.test(email)) return false;
            return true;
        }

        function handleSignIn() {
            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();

            if (email === "") {
                setStatusMessage("Email / User ID cannot be empty", true);
                emailInput.focus();
                return;
            }
            if (password === "") {
                setStatusMessage("Password field is required", true);
                passwordInput.focus();
                return;
            }
            if (email.includes('@') && !validateEmailFormat(email)) {
                setStatusMessage("Email format looks unusual, but we'll proceed (DTV+ accepts flexible IDs)", false);
            }
            
            setStatusMessage(`Authenticating ${email} · DTV+ secure gateway...`, false);
            setTimeout(() => {
                // Professional demo authentication
                setStatusMessage(`Access granted. Welcome to DTV+ ecosystem, ${email.split('@')[0] || "member"}.`, false, true);
                setTimeout(() => {
                    setStatusMessage(`✨ Dashboard ready • DTV+ advanced analytics online`, false, true);
                }, 1000);
            }, 700);
        }

        function resetForm() {
            emailInput.value = '';
            passwordInput.value = '';
            setStatusMessage("All fields cleared. DTV+ ready for new session.", false);
            emailInput.focus();
        }

        function guestDemo() {
            emailInput.value = 'guest@dtvplus.com';
            passwordInput.value = 'dtv_demo_2026';
            setStatusMessage("Guest credentials loaded. Click SIGN IN to explore DTV+ experience.", false);
        }

        function forgotPasswordDemo() {
            setStatusMessage("🔐 Reset link sent to registered DTV+ email (demo environment).", false);
            console.log("[DTV+] Password reset flow triggered");
        }

        function createAccountDemo() {
            setStatusMessage("📝 DTV+ account creation portal would open. Contact support@dtvplus.com for enterprise access.", false);
        }

        // Add ripple effect to all buttons
        function addRipple(button) {
            button.addEventListener('click', (e) => {
                const rect = button.getBoundingClientRect();
                const rippleSpan = document.createElement('span');
                rippleSpan.className = 'ripple-effect';
                const size = Math.max(rect.width, rect.height);
                rippleSpan.style.width = rippleSpan.style.height = `${size}px`;
                rippleSpan.style.left = `${e.clientX - rect.left - size/2}px`;
                rippleSpan.style.top = `${e.clientY - rect.top - size/2}px`;
                rippleSpan.style.position = 'absolute';
                rippleSpan.style.background = 'rgba(0, 255, 210, 0.45)';
                rippleSpan.style.borderRadius = '50%';
                rippleSpan.style.pointerEvents = 'none';
                button.style.position = 'relative';
                button.appendChild(rippleSpan);
                setTimeout(() => rippleSpan.remove(), 650);
            });
        }

        [signinBtn, resetBtn, guestBtn].forEach(btn => addRipple(btn));

        // attach event listeners
        signinBtn.addEventListener('click', handleSignIn);
        resetBtn.addEventListener('click', resetForm);
        guestBtn.addEventListener('click', guestDemo);
        forgotLink.addEventListener('click', forgotPasswordDemo);
        createLink.addEventListener('click', createAccountDemo);

        // Allow enter key to trigger sign in
        const inputs = [emailInput, passwordInput];
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSignIn();
                }
            });
        });

        // initial professional greeting
        setTimeout(() => {
            setStatusMessage("DTV+ Secure Gateway • End-to-end encrypted channel ready", false);
        }, 150);

        // Optional: 3D tilt effect on card
        const card = document.querySelector('.dtv-card');
        if (card) {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const xAxis = (e.clientX - rect.left) / rect.width - 0.5;
                const yAxis = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(1200px) rotateX(${yAxis * 3}deg) rotateY(${xAxis * 3}deg) translateZ(2px)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
            });
        }
    })();
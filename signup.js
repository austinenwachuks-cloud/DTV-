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
                let rad = 2 + Math.random() * 4.2;
                let x = Math.random() * w;
                let y = Math.random() * h;
                let vx = (Math.random() - 0.5) * 0.7;
                let vy = (Math.random() - 0.5) * 0.7;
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

        // ======================= 2. DTV+ SIGN-UP FORM LOGIC (Professional Validation) =======================
        const firstNameInput = document.getElementById('firstName');
        const lastNameInput = document.getElementById('lastName');
        const emailInput = document.getElementById('signupEmail');
        const passwordInput = document.getElementById('signupPassword');
        const confirmInput = document.getElementById('confirmPassword');
        const signupBtn = document.getElementById('signupBtnDTV');
        const resetBtn = document.getElementById('resetBtnDTV');
        const demoBtn = document.getElementById('demoAccountBtn');
        const statusDiv = document.getElementById('dtvStatusMsg');
        const signinRedirect = document.getElementById('signinRedirect');
        const termsLink = document.getElementById('termsLink');
        const privacyLink = document.getElementById('privacyLink');
        const tosLink = document.getElementById('tosLink');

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

        function isValidEmail(email) {
            const re = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
            return re.test(email);
        }

        function validatePasswordStrength(pwd) {
            if (pwd.length < 8) return { valid: false, msg: "Password must be at least 8 characters" };
            let strength = 0;
            if (/[A-Z]/.test(pwd)) strength++;
            if (/[a-z]/.test(pwd)) strength++;
            if (/[0-9]/.test(pwd)) strength++;
            if (/[^A-Za-z0-9]/.test(pwd)) strength++;
            if (strength >= 3) return { valid: true, msg: "strong" };
            return { valid: true, msg: "medium", warning: "Consider adding uppercase, numbers, or special chars" };
        }

        function handleSignUp() {
            const firstName = firstNameInput.value.trim();
            const lastName = lastNameInput.value.trim();
            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();
            const confirm = confirmInput.value.trim();

            if (!firstName) {
                setStatusMessage("First name is required", true);
                firstNameInput.focus();
                return;
            }
            if (!lastName) {
                setStatusMessage("Last name is required", true);
                lastNameInput.focus();
                return;
            }
            if (!email) {
                setStatusMessage("Email address is required", true);
                emailInput.focus();
                return;
            }
            if (!isValidEmail(email)) {
                setStatusMessage("Please enter a valid email address", true);
                emailInput.focus();
                return;
            }
            if (!password) {
                setStatusMessage("Please create a password", true);
                passwordInput.focus();
                return;
            }
            const passCheck = validatePasswordStrength(password);
            if (!passCheck.valid) {
                setStatusMessage(passCheck.msg, true);
                passwordInput.focus();
                return;
            }
            if (password !== confirm) {
                setStatusMessage("Passwords do not match", true);
                confirmInput.focus();
                return;
            }

            let strengthMsg = "";
            if (passCheck.warning) strengthMsg = ` (${passCheck.warning})`;
            
            setStatusMessage(`Validating credentials for ${firstName} ${lastName}...`, false);
            setTimeout(() => {
                setStatusMessage(`✨ Welcome to DTV+, ${firstName}! Your account has been created successfully.${strengthMsg}`, false, true);
                setTimeout(() => {
                    setStatusMessage(`🎉 Verification email sent to ${email}. Complete your onboarding.`, false, true);
                }, 1200);
            }, 600);
        }

        function resetForm() {
            firstNameInput.value = '';
            lastNameInput.value = '';
            emailInput.value = '';
            passwordInput.value = '';
            confirmInput.value = '';
            setStatusMessage("All fields cleared. Ready to create your DTV+ account.", false);
            firstNameInput.focus();
        }

        function demoAccount() {
            firstNameInput.value = 'Demo';
            lastNameInput.value = 'User';
            emailInput.value = 'demo@dtvplus.com';
            passwordInput.value = 'DemoPass2026!';
            confirmInput.value = 'DemoPass2026!';
            setStatusMessage("Demo account credentials loaded. Review and click CREATE ACCOUNT.", false);
        }

        function redirectToSignin() {
            setStatusMessage("Redirecting to DTV+ Sign In page...", false);
            setTimeout(() => {
                alert("[DTV+] Sign In page would load here. In production, redirect to sign-in.html");
                setStatusMessage("Sign In portal ready. Demo mode active.", false);
            }, 500);
        }

        function showTerms() {
            setStatusMessage("DTV+ Terms of Service: By using our platform, you agree to our data protection standards and community guidelines.", false);
        }

        function showPrivacy() {
            setStatusMessage("Privacy Policy: DTV+ is committed to protecting your data with end-to-end encryption and zero-third-party sharing.", false);
        }

        // Add ripple effect to buttons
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

        [signupBtn, resetBtn, demoBtn].forEach(btn => addRipple(btn));

        signupBtn.addEventListener('click', handleSignUp);
        resetBtn.addEventListener('click', resetForm);
        demoBtn.addEventListener('click', demoAccount);
        signinRedirect.addEventListener('click', redirectToSignin);
        termsLink.addEventListener('click', showTerms);
        privacyLink.addEventListener('click', showPrivacy);
        tosLink.addEventListener('click', showTerms);

        // Enter key handling
        const signupInputs = [firstNameInput, lastNameInput, emailInput, passwordInput, confirmInput];
        signupInputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSignUp();
                }
            });
        });

        setTimeout(() => {
            setStatusMessage("DTV+ Secure Registration • End-to-end encrypted", false);
        }, 150);

        // 3D tilt effect on card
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
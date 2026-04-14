    (function() {
        // ======================= 1. COMPLEX ANIMATED BACKGROUND =======================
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

        // ======================= 2. PASSWORD RECOVERY LOGIC (Multi-Step) =======================
        const emailInput = document.getElementById('recoveryEmail');
        const otpSection = document.getElementById('otpSection');
        const newPasswordSection = document.getElementById('newPasswordSection');
        const otpInput = document.getElementById('otpCode');
        const newPasswordInput = document.getElementById('newPassword');
        const confirmPasswordInput = document.getElementById('confirmNewPassword');
        const sendOtpBtn = document.getElementById('sendOtpBtn');
        const resetFieldsBtn = document.getElementById('resetFieldsBtn');
        const backToSigninBtn = document.getElementById('backToSigninBtn');
        const resendOtpBtn = document.getElementById('resendOtpBtn');
        const needHelpLink = document.getElementById('needHelpLink');
        const statusDiv = document.getElementById('dtvStatusMsg');

        // State management
        let currentStep = 'email'; // 'email', 'otp', 'reset'
        let generatedOtp = null;
        let verifiedEmail = null;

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
            if (strength >= 2) return { valid: true, msg: "strong" };
            return { valid: true, msg: "medium", warning: "Consider adding uppercase, numbers, or special chars" };
        }

        function updateUIForStep(step) {
            if (step === 'email') {
                otpSection.classList.add('hidden');
                newPasswordSection.classList.add('hidden');
                sendOtpBtn.textContent = '⟡ SEND VERIFICATION CODE → ⟡';
                sendOtpBtn.classList.remove('btn-secondary');
                sendOtpBtn.classList.add('btn-primary');
            } else if (step === 'otp') {
                otpSection.classList.remove('hidden');
                newPasswordSection.classList.add('hidden');
                sendOtpBtn.textContent = '✓ VERIFY CODE & CONTINUE →';
                sendOtpBtn.classList.remove('btn-primary');
                sendOtpBtn.classList.add('btn-primary');
            } else if (step === 'reset') {
                otpSection.classList.remove('hidden');
                newPasswordSection.classList.remove('hidden');
                sendOtpBtn.textContent = '⟡ RESET PASSWORD → ⟡';
            }
        }

        function generateRandomOtp() {
            return Math.floor(100000 + Math.random() * 900000).toString();
        }

        function sendVerificationCode() {
            const email = emailInput.value.trim();
            if (!email) {
                setStatusMessage("Please enter your registered email address", true);
                emailInput.focus();
                return;
            }
            if (!isValidEmail(email)) {
                setStatusMessage("Please enter a valid email address", true);
                emailInput.focus();
                return;
            }

            // Simulate sending OTP
            generatedOtp = generateRandomOtp();
            verifiedEmail = email;
            setStatusMessage(`📧 Verification code sent to ${email}. Check your inbox (Demo: ${generatedOtp})`, false);
            
            // In production, you would send this via backend. For demo, show in console
            console.log(`[DTV+] OTP for ${email}: ${generatedOtp}`);
            
            currentStep = 'otp';
            updateUIForStep('otp');
            otpInput.value = '';
            otpInput.focus();
        }

        function verifyOtpAndProceed() {
            const enteredOtp = otpInput.value.trim();
            if (!enteredOtp) {
                setStatusMessage("Please enter the verification code", true);
                otpInput.focus();
                return;
            }
            if (enteredOtp !== generatedOtp) {
                setStatusMessage("Invalid verification code. Please try again.", true);
                otpInput.value = '';
                otpInput.focus();
                return;
            }
            
            setStatusMessage("✓ Code verified! Set your new password below.", false, true);
            currentStep = 'reset';
            updateUIForStep('reset');
            newPasswordInput.focus();
        }

        function resetPassword() {
            const newPwd = newPasswordInput.value.trim();
            const confirmPwd = confirmPasswordInput.value.trim();
            
            if (!newPwd) {
                setStatusMessage("Please enter a new password", true);
                newPasswordInput.focus();
                return;
            }
            const passCheck = validatePasswordStrength(newPwd);
            if (!passCheck.valid) {
                setStatusMessage(passCheck.msg, true);
                newPasswordInput.focus();
                return;
            }
            if (newPwd !== confirmPwd) {
                setStatusMessage("Passwords do not match", true);
                confirmPasswordInput.focus();
                return;
            }
            
            let strengthMsg = "";
            if (passCheck.warning) strengthMsg = ` (${passCheck.warning})`;
            
            setStatusMessage(`🔄 Resetting password for ${verifiedEmail}...`, false);
            setTimeout(() => {
                setStatusMessage(`✅ Password successfully reset! You can now sign in with your new password.${strengthMsg}`, false, true);
                // Add success animation to card
                const card = document.querySelector('.dtv-card');
                card.classList.add('success-glow');
                setTimeout(() => card.classList.remove('success-glow'), 1000);
                
                // Reset form after success
                setTimeout(() => {
                    resetFullForm();
                    currentStep = 'email';
                    updateUIForStep('email');
                    setStatusMessage("Return to sign in with your new credentials.", false);
                }, 2500);
            }, 800);
        }

        function handlePrimaryAction() {
            if (currentStep === 'email') {
                sendVerificationCode();
            } else if (currentStep === 'otp') {
                verifyOtpAndProceed();
            } else if (currentStep === 'reset') {
                resetPassword();
            }
        }

        function resetFullForm() {
            emailInput.value = '';
            otpInput.value = '';
            newPasswordInput.value = '';
            confirmPasswordInput.value = '';
            generatedOtp = null;
            verifiedEmail = null;
            currentStep = 'email';
            updateUIForStep('email');
            setStatusMessage("All fields cleared. Enter your email to begin recovery.", false);
            emailInput.focus();
        }

        function resendOtp() {
            if (!verifiedEmail) {
                setStatusMessage("No email found. Please restart the recovery process.", true);
                resetFullForm();
                return;
            }
            generatedOtp = generateRandomOtp();
            setStatusMessage(`📧 New code sent to ${verifiedEmail} (Demo: ${generatedOtp})`, false);
            console.log(`[DTV+] Resent OTP: ${generatedOtp}`);
            otpInput.value = '';
            otpInput.focus();
        }

        function backToSignIn() {
            setStatusMessage("Returning to DTV+ Sign In page...", false);
            setTimeout(() => {
                alert("[DTV+] Sign In page would load here. Demo mode active.");
                resetFullForm();
            }, 400);
        }

        function contactSupport() {
            setStatusMessage("📞 Support: support@dtvplus.com | Emergency recovery available 24/7", false);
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

        [sendOtpBtn, resetFieldsBtn, backToSigninBtn, resendOtpBtn, needHelpLink].forEach(btn => {
            if (btn) addRipple(btn);
        });

        sendOtpBtn.addEventListener('click', handlePrimaryAction);
        resetFieldsBtn.addEventListener('click', resetFullForm);
        backToSigninBtn.addEventListener('click', backToSignIn);
        resendOtpBtn.addEventListener('click', resendOtp);
        needHelpLink.addEventListener('click', contactSupport);

        // Enter key handling
        emailInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && currentStep === 'email') {
                e.preventDefault();
                sendVerificationCode();
            }
        });
        otpInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && currentStep === 'otp') {
                e.preventDefault();
                verifyOtpAndProceed();
            }
        });
        newPasswordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && currentStep === 'reset') {
                e.preventDefault();
                resetPassword();
            }
        });
        confirmPasswordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && currentStep === 'reset') {
                e.preventDefault();
                resetPassword();
            }
        });

        setTimeout(() => {
            setStatusMessage("DTV+ Secure Recovery • End-to-end encrypted", false);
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
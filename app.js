/* ==========================================================================
   SPINWHEEL APPLICATION - JAVASCRIPT LOGIC
   Features:
   - 60-segment wheel (numbers 1 to 61, EXCLUDING number 8).
   - 100% non-repeating number selection.
   - High-DPI canvas rendering with golden ratio dynamic color generation.
   - Exact mathematical target angle alignment (pointer always matches result).
   - Physical ease-out quintic spin animation & Web Audio tick sound effects.
   - State management, spin history tracking, and full reset capability.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // 1. Constants & Configuration (Numbers 1-61 excluding 8 -> 60 numbers total)
    // ----------------------------------------------------------------------
    const ALL_NUMBERS = Array.from({ length: 61 }, (_, i) => i + 1).filter(n => n !== 8);
    const TOTAL_NUMBERS = ALL_NUMBERS.length; // 60
    const SPIN_DURATION_MS = 5000; // 5 seconds smooth spin
    const TWO_PI = Math.PI * 2;
    const SEGMENT_ANGLE = TWO_PI / TOTAL_NUMBERS;
    const POINTER_ANGLE = Math.PI * 1.5; // Top position (270 degrees / 12 o'clock)

    // ----------------------------------------------------------------------
    // 2. Application State
    // ----------------------------------------------------------------------
    let availableNumbers = [...ALL_NUMBERS];
    let selectedNumbers = [];
    let isSpinning = false;
    let currentAngle = 0; // Cumulative wheel rotation angle in radians
    let selectedSegmentIndex = null; // Index of the currently winning segment
    let soundEnabled = true;
    let audioCtx = null;

    // ----------------------------------------------------------------------
    // 3. DOM Elements
    // ----------------------------------------------------------------------
    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    const pointerEl = document.getElementById('wheelPointer');
    const rotateBtn = document.getElementById('rotateBtn');
    const resetBtn = document.getElementById('resetBtn');
    const selectedNumberDisplay = document.getElementById('selectedNumberDisplay');
    const numberValueEl = document.getElementById('numberValue');
    const resultStatusEl = document.getElementById('resultStatus');
    const selectedCountEl = document.getElementById('selectedCount');
    const remainingCountEl = document.getElementById('remainingCount');
    const historyListEl = document.getElementById('historyList');
    const completionBanner = document.getElementById('completionBanner');
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const soundIconEl = document.getElementById('soundIcon');

    // ----------------------------------------------------------------------
    // 4. Precompute Vibrant Segment Colors
    // ----------------------------------------------------------------------
    const segmentColors = Array.from({ length: TOTAL_NUMBERS }, (_, i) => {
        const hue = Math.floor((i * 137.508) % 360);
        const lightness = (i % 2 === 0) ? 62 : 52;
        const saturation = 80;
        return {
            bg: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
            border: `hsl(${hue}, ${saturation}%, ${lightness - 15}%)`,
            highlight: `hsl(${hue}, 95%, 70%)`
        };
    });

    // ----------------------------------------------------------------------
    // 5. Canvas High-DPI Scaling & Setup
    // ----------------------------------------------------------------------
    function resizeCanvas() {
        const wrapper = canvas.parentElement;
        const rect = wrapper.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        ctx.resetTransform();
        ctx.scale(dpr, dpr);
        
        drawWheel();
    }

    // ----------------------------------------------------------------------
    // 6. Draw Wheel Function
    // ----------------------------------------------------------------------
    function drawWheel() {
        const width = canvas.width / (window.devicePixelRatio || 1);
        const height = canvas.height / (window.devicePixelRatio || 1);
        const centerX = width / 2;
        const centerY = height / 2;
        const outerRadius = Math.min(centerX, centerY) - 8;

        ctx.clearRect(0, 0, width, height);

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(currentAngle);

        // A. Draw Outer Decorative Ring / Shadow Base
        ctx.beginPath();
        ctx.arc(0, 0, outerRadius + 4, 0, TWO_PI);
        ctx.fillStyle = '#0f172a';
        ctx.fill();

        // B. Draw 60 Slices (Numbers 1-61 excluding 8)
        for (let i = 0; i < TOTAL_NUMBERS; i++) {
            const startAngle = i * SEGMENT_ANGLE;
            const endAngle = (i + 1) * SEGMENT_ANGLE;
            const number = ALL_NUMBERS[i];
            const isSelected = (i === selectedSegmentIndex);

            // Draw Slice Arc
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, outerRadius, startAngle, endAngle);
            ctx.closePath();

            // Fill color
            if (isSelected) {
                ctx.fillStyle = '#ffffff'; // High contrast background for winner
            } else {
                ctx.fillStyle = segmentColors[i].bg;
            }
            ctx.fill();

            // Slice Divider Line
            ctx.lineWidth = isSelected ? 3 : 1;
            ctx.strokeStyle = isSelected ? '#0f172a' : 'rgba(255, 255, 255, 0.4)';
            ctx.stroke();

            // Draw Selected Slice Special Glow / Outline
            if (isSelected) {
                ctx.beginPath();
                ctx.arc(0, 0, outerRadius - 2, startAngle, endAngle);
                ctx.lineWidth = 6;
                ctx.strokeStyle = '#fbbf24'; // Golden winner border
                ctx.stroke();
            }

            // Draw Number Label
            ctx.save();
            const midAngle = startAngle + SEGMENT_ANGLE / 2;
            ctx.rotate(midAngle);
            
            const textDistance = outerRadius * 0.84;
            ctx.translate(textDistance, 0);
            ctx.rotate(Math.PI / 2);

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            if (isSelected) {
                ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
                ctx.fillStyle = '#0f172a';
            } else {
                ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
                ctx.fillStyle = '#0f172a';
                
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = '#ffffff';
                ctx.strokeText(number.toString(), 0, 0);
            }
            
            ctx.fillText(number.toString(), 0, 0);
            ctx.restore();
        }

        // C. Outer Rim Border
        ctx.beginPath();
        ctx.arc(0, 0, outerRadius, 0, TWO_PI);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.restore();
    }

    // ----------------------------------------------------------------------
    // 7. Web Audio Tick Sound Generator
    // ----------------------------------------------------------------------
    function initAudio() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                audioCtx = new AudioContext();
            }
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playTickSound() {
        if (!soundEnabled) return;
        try {
            initAudio();
            if (!audioCtx) return;
            
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.04);
            
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.04);
        } catch (e) {}
    }

    function playWinSound() {
        if (!soundEnabled) return;
        try {
            initAudio();
            if (!audioCtx) return;

            const now = audioCtx.currentTime;
            [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + i * 0.08);
                
                gain.gain.setValueAtTime(0, now + i * 0.08);
                gain.gain.linearRampToValueAtTime(0.2, now + i * 0.08 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
                
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start(now + i * 0.08);
                osc.stop(now + i * 0.08 + 0.35);
            });
        } catch (e) {}
    }

    // ----------------------------------------------------------------------
    // 8. Helper Functions: Segment Collision & Pointer Math
    // ----------------------------------------------------------------------
    function getSegmentIndexAtPointer(angle) {
        let normalized = (POINTER_ANGLE - angle) % TWO_PI;
        if (normalized < 0) normalized += TWO_PI;
        
        const index = Math.floor(normalized / SEGMENT_ANGLE) % TOTAL_NUMBERS;
        return index;
    }

    // ----------------------------------------------------------------------
    // 9. Core Spin Physics & Animation Engine
    // ----------------------------------------------------------------------
    function spinWheel() {
        if (isSpinning || availableNumbers.length === 0) return;
        
        initAudio();
        isSpinning = true;
        rotateBtn.disabled = true;
        selectedSegmentIndex = null;

        // Reset visual status
        numberValueEl.classList.remove('pop-animate');
        resultStatusEl.textContent = 'Spinning...';

        // A. Random non-repeating number selection
        const randomIndex = Math.floor(Math.random() * availableNumbers.length);
        const winningNumber = availableNumbers[randomIndex];
        const winningSegmentIndex = ALL_NUMBERS.indexOf(winningNumber);

        // B. Exact Mathematical Target Angle Calculation
        const targetMidAngle = (winningSegmentIndex + 0.5) * SEGMENT_ANGLE;
        
        const maxJitter = (SEGMENT_ANGLE / 2) * 0.6;
        const jitter = (Math.random() - 0.5) * 2 * maxJitter;
        
        let desiredAngleMod = (POINTER_ANGLE - targetMidAngle + jitter) % TWO_PI;
        if (desiredAngleMod < 0) desiredAngleMod += TWO_PI;

        const currentMod = currentAngle % TWO_PI;
        let deltaAngle = desiredAngleMod - currentMod;
        if (deltaAngle <= 0) deltaAngle += TWO_PI;

        const fullTurns = 6 + Math.floor(Math.random() * 4);
        const totalSpinDelta = deltaAngle + (fullTurns * TWO_PI);
        
        const startAngle = currentAngle;
        const targetFinalAngle = currentAngle + totalSpinDelta;

        // C. Animation Loop Variables
        let startTime = null;
        let lastSegmentIndexAtPointer = getSegmentIndexAtPointer(currentAngle);

        function animateFrame(timestamp) {
            if (!startTime) startTime = timestamp;
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / SPIN_DURATION_MS, 1);

            const easeOutQuint = 1 - Math.pow(1 - progress, 5);
            currentAngle = startAngle + (totalSpinDelta * easeOutQuint);

            const currentPointerSegment = getSegmentIndexAtPointer(currentAngle);
            if (currentPointerSegment !== lastSegmentIndexAtPointer) {
                playTickSound();
                pointerEl.classList.remove('tick');
                void pointerEl.offsetWidth;
                pointerEl.classList.add('tick');
                lastSegmentIndexAtPointer = currentPointerSegment;
            }

            drawWheel();

            if (progress < 1) {
                requestAnimationFrame(animateFrame);
            } else {
                currentAngle = targetFinalAngle;
                selectedSegmentIndex = winningSegmentIndex;
                drawWheel();
                
                onSpinComplete(winningNumber, randomIndex);
            }
        }

        requestAnimationFrame(animateFrame);
    }

    // ----------------------------------------------------------------------
    // 10. Handle Spin Completion
    // ----------------------------------------------------------------------
    function onSpinComplete(winningNumber, randomIndex) {
        isSpinning = false;
        
        availableNumbers.splice(randomIndex, 1);
        selectedNumbers.push(winningNumber);

        playWinSound();

        numberValueEl.textContent = winningNumber;
        numberValueEl.classList.add('pop-animate');
        resultStatusEl.textContent = `Number ${winningNumber} selected!`;

        selectedCountEl.innerHTML = `${selectedNumbers.length} <span class="stat-total">/ ${TOTAL_NUMBERS}</span>`;
        remainingCountEl.textContent = availableNumbers.length;

        updateSpinHistory(winningNumber);

        if (availableNumbers.length === 0) {
            completionBanner.hidden = false;
            rotateBtn.disabled = true;
            resultStatusEl.textContent = `Cycle Complete! All ${TOTAL_NUMBERS} numbers selected.`;
        } else {
            rotateBtn.disabled = false;
        }
    }

    // ----------------------------------------------------------------------
    // 11. Update Spin History UI
    // ----------------------------------------------------------------------
    function updateSpinHistory(newNumber) {
        const emptyMsg = historyListEl.querySelector('.empty-history');
        if (emptyMsg) {
            emptyMsg.remove();
        }

        const existingChips = historyListEl.querySelectorAll('.history-chip');
        existingChips.forEach(chip => chip.classList.remove('latest'));

        const groupSpan = document.createElement('span');
        groupSpan.className = 'history-chip-group';

        if (existingChips.length > 0) {
            const arrow = document.createElement('span');
            arrow.className = 'history-arrow';
            arrow.textContent = '→';
            groupSpan.appendChild(arrow);
        }

        const chip = document.createElement('span');
        chip.className = 'history-chip latest';
        chip.textContent = newNumber;
        groupSpan.appendChild(chip);

        historyListEl.prepend(groupSpan);
    }

    // ----------------------------------------------------------------------
    // 12. Reset Application State
    // ----------------------------------------------------------------------
    function resetApp() {
        if (isSpinning) return;

        availableNumbers = [...ALL_NUMBERS];
        selectedNumbers = [];
        selectedSegmentIndex = null;

        numberValueEl.classList.remove('pop-animate');
        numberValueEl.textContent = '—';
        resultStatusEl.textContent = 'Click ROTATE to begin';
        
        selectedCountEl.innerHTML = `0 <span class="stat-total">/ ${TOTAL_NUMBERS}</span>`;
        remainingCountEl.textContent = TOTAL_NUMBERS;
        
        completionBanner.hidden = true;
        rotateBtn.disabled = false;

        historyListEl.innerHTML = '<span class="empty-history">No numbers selected yet</span>';

        drawWheel();
    }

    // ----------------------------------------------------------------------
    // 13. Event Listeners & Initialization
    // ----------------------------------------------------------------------
    rotateBtn.addEventListener('click', spinWheel);
    resetBtn.addEventListener('click', resetApp);

    soundToggleBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundIconEl.textContent = soundEnabled ? '🔊' : '🔇';
    });

    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && document.activeElement !== resetBtn && document.activeElement !== soundToggleBtn) {
            e.preventDefault();
            spinWheel();
        }
    });

    window.addEventListener('resize', resizeCanvas);

    resizeCanvas();
});

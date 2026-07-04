/* -------------------------------------------------------------
 * Study Mentor - Pomodoro & Focus Timer Module
 * ------------------------------------------------------------- */

(function() {
    let timerState = {
        work: 25 * 60,
        shortBreak: 5 * 60,
        longBreak: 15 * 60
    };

    let currentMode = 'work'; // 'work', 'shortBreak', 'longBreak'
    let timeLeft = timerState.work;
    let totalDuration = timerState.work;
    let isRunning = false;
    let timerInterval = null;
    let focusStartTime = null;

    // Ambient Synth Audio Properties
    let audioCtx = null;
    let activeSoundNode = null;
    let activeSoundType = 'silent'; // 'silent', 'lofi', 'rain', 'waves'
    let synthInterval = null; // For Lo-Fi chord loop

    document.addEventListener('DOMContentLoaded', () => {
        // Load custom intervals if saved
        loadCustomDurations();

        // UI Element Binding
        const btnPlay = document.getElementById('timerPlay');
        const btnReset = document.getElementById('timerReset');
        const btnSkip = document.getElementById('timerSkip');
        const dashBtnPlay = document.getElementById('dashTimerBtn');
        const dashBtnSkip = document.getElementById('dashTimerSkipBtn');
        
        // Setup control event listeners
        if (btnPlay) btnPlay.addEventListener('click', toggleTimer);
        if (btnReset) btnReset.addEventListener('click', resetTimer);
        if (btnSkip) btnSkip.addEventListener('click', skipSession);
        
        if (dashBtnPlay) dashBtnPlay.addEventListener('click', toggleTimer);
        if (dashBtnSkip) dashBtnSkip.addEventListener('click', skipSession);

        // Timer mode tabs
        const modeTabs = document.querySelectorAll('.timer-tab');
        modeTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                modeTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                setTimerMode(tab.getAttribute('data-mode'));
            });
        });

        // Ambient sound buttons
        const soundBtns = document.querySelectorAll('.sound-btn');
        soundBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                soundBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                changeAmbientSound(btn.getAttribute('data-sound'));
            });
        });

        // Custom durations submit
        const applyBtn = document.getElementById('applyDurations');
        if (applyBtn) {
            applyBtn.addEventListener('click', applyCustomDurations);
        }

        // Initialize displays
        updateTimerDisplay();
    });

    // Toggle timer run state
    function toggleTimer() {
        if (isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    }

    // Start Countdown
    function startTimer() {
        if (isRunning) return;
        
        isRunning = true;
        focusStartTime = Date.now();
        
        // Start interval
        timerInterval = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
                completeSession();
            } else {
                updateTimerDisplay();
            }
        }, 1000);

        // Start ambient synthesizer
        startAmbientSound();
        updateUIState();
    }

    // Pause Countdown
    function pauseTimer() {
        if (!isRunning) return;
        
        isRunning = false;
        clearInterval(timerInterval);
        
        // Stop ambient synthesizer
        stopAmbientSound();
        
        // Calculate partial time spent (minutes) and log it
        logPartialMinutes();

        updateUIState();
        updateTimerDisplay();
    }

    // Reset Countdown
    function resetTimer() {
        pauseTimer();
        timeLeft = timerState[currentMode];
        totalDuration = timerState[currentMode];
        updateTimerDisplay();
    }

    // Skip current session
    function skipSession() {
        pauseTimer();
        // Shift mode automatically
        if (currentMode === 'work') {
            setTimerMode('shortBreak');
        } else {
            setTimerMode('work');
        }
        window.StudyMentorApp.showNotification('Session Skipped', 'Moved to the next session block.', '⏭️');
    }

    // Set Timer Mode
    function setTimerMode(mode) {
        pauseTimer();
        currentMode = mode;
        timeLeft = timerState[mode];
        totalDuration = timerState[mode];
        
        // Update tabs active state in full view
        const modeTabs = document.querySelectorAll('.timer-tab');
        modeTabs.forEach(tab => {
            if (tab.getAttribute('data-mode') === mode) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // Update dashboard badge
        const badge = document.getElementById('dashTimerMode');
        if (badge) {
            badge.textContent = mode === 'work' ? 'Study' : (mode === 'shortBreak' ? 'Break' : 'Long Break');
            badge.style.borderColor = mode === 'work' ? 'rgba(168, 85, 247, 0.3)' : 'rgba(16, 185, 129, 0.3)';
            badge.style.color = mode === 'work' ? '#c084fc' : '#34d399';
        }

        updateTimerDisplay();
    }

    // Timer complete action
    function completeSession() {
        pauseTimer();
        
        // Trigger alerts
        const modeName = currentMode === 'work' ? 'Focus Interval Complete' : 'Break Complete';
        const msg = currentMode === 'work' 
            ? 'Excellent! Take a break to let your brain consolidate information.' 
            : 'Break time is over! Ready to lock back in?';
        
        window.StudyMentorApp.showNotification(modeName, msg, '⏰', 6000);
        window.StudyMentorApp.playBeep();

        // Log stats if completed focus
        if (currentMode === 'work') {
            const minutesCompleted = Math.round(timerState.work / 60);
            window.StudyMentorState.stats.focusMinutes += minutesCompleted;
            window.StudyMentorState.stats.completedSessions += 1;
            window.StudyMentorApp.saveState();
            window.StudyMentorApp.updateDashboard();
        }

        // Automatic mode transition
        if (currentMode === 'work') {
            // Alternate to break
            if (window.StudyMentorState.stats.completedSessions % 4 === 0) {
                setTimerMode('longBreak');
            } else {
                setTimerMode('shortBreak');
            }
        } else {
            setTimerMode('work');
        }
    }

    // Logs the minutes spent in case of pausing
    function logPartialMinutes() {
        if (focusStartTime && currentMode === 'work') {
            const timePassedMs = Date.now() - focusStartTime;
            const minutesPassed = Math.floor(timePassedMs / 60000);
            if (minutesPassed >= 1) {
                window.StudyMentorState.stats.focusMinutes += minutesPassed;
                window.StudyMentorApp.saveState();
                window.StudyMentorApp.updateDashboard();
            }
            focusStartTime = null;
        }
    }

    // Custom Durations Updater
    function applyCustomDurations() {
        const workIn = document.getElementById('inputWorkTime');
        const shortIn = document.getElementById('inputShortTime');
        const longIn = document.getElementById('inputLongTime');
        
        if (workIn && shortIn && longIn) {
            const w = Math.max(1, parseInt(workIn.value) || 25);
            const s = Math.max(1, parseInt(shortIn.value) || 5);
            const l = Math.max(1, parseInt(longIn.value) || 15);
            
            timerState.work = w * 60;
            timerState.shortBreak = s * 60;
            timerState.longBreak = l * 60;
            
            // Save to localStorage settings key (inside custom key to avoid wiping general progress)
            localStorage.setItem('study_mentor_durations', JSON.stringify(timerState));
            
            resetTimer();
            window.StudyMentorApp.showNotification('Settings Updated', 'Timer intervals updated successfully.', '⚙️');
        }
    }

    function loadCustomDurations() {
        const saved = localStorage.getItem('study_mentor_durations');
        if (saved) {
            try {
                timerState = JSON.parse(saved);
                // Pre-fill inputs
                document.getElementById('inputWorkTime').value = Math.round(timerState.work / 60);
                document.getElementById('inputShortTime').value = Math.round(timerState.shortBreak / 60);
                document.getElementById('inputLongTime').value = Math.round(timerState.longBreak / 60);
            } catch(e) {}
        }
    }

    // UI updating (buttons, circles, page title clock)
    function updateTimerDisplay() {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        const clockStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        
        // Update clocks
        const mainClock = document.getElementById('timerClock');
        const dashClock = document.getElementById('dashTimerClock');
        if (mainClock) mainClock.textContent = clockStr;
        if (dashClock) dashClock.textContent = clockStr;
        
        // Page title updates (makes tabs informative)
        document.title = `${clockStr} - [Study Mentor]`;
        
        // Circular progress rings offsets
        const percent = totalDuration === 0 ? 0 : (timeLeft / totalDuration);
        
        const mainRing = document.getElementById('timerProgressRing');
        if (mainRing) {
            // circumference = 2 * pi * 100 = 628.32
            const offset = 628.32 - (percent * 628.32);
            mainRing.style.strokeDashoffset = offset;
            
            // Adjust ring stroke color based on mode
            mainRing.style.stroke = currentMode === 'work' ? 'var(--neon-blue)' : 'var(--neon-emerald)';
            if (currentMode === 'work') {
                mainRing.style.filter = 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.4))';
            } else {
                mainRing.style.filter = 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.4))';
            }
        }
    }

    // Swaps play/pause icons inside buttons
    function updateUIState() {
        const playBtn = document.getElementById('timerPlay');
        const playLabel = document.getElementById('playLabel');
        const pauseLabel = document.getElementById('pauseLabel');
        
        const dashPlay = document.getElementById('dashPlayIcon');
        const dashPause = document.getElementById('dashPauseIcon');

        if (isRunning) {
            if (playLabel) playLabel.classList.add('hidden');
            if (pauseLabel) pauseLabel.classList.remove('hidden');
            if (dashPlay) dashPlay.classList.add('hidden');
            if (dashPause) dashPause.classList.remove('hidden');
        } else {
            if (playLabel) playLabel.classList.remove('hidden');
            if (pauseLabel) pauseLabel.classList.add('hidden');
            if (dashPlay) dashPlay.classList.remove('hidden');
            if (dashPause) dashPause.classList.add('hidden');
        }
    }

    // ----------------- AMBIENT AUDIO SYNTHESIZER -----------------
    function changeAmbientSound(soundType) {
        activeSoundType = soundType;
        if (isRunning) {
            stopAmbientSound();
            startAmbientSound();
        }
    }

    function startAmbientSound() {
        if (activeSoundType === 'silent') return;
        
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        if (activeSoundType === 'rain') {
            activeSoundNode = createRainSynth();
        } else if (activeSoundType === 'waves') {
            activeSoundNode = createWavesSynth();
        } else if (activeSoundType === 'lofi') {
            activeSoundNode = createLofiSynth();
        }
    }

    function stopAmbientSound() {
        if (activeSoundNode) {
            try {
                if (Array.isArray(activeSoundNode)) {
                    activeSoundNode.forEach(n => {
                        n.stop ? n.stop() : n.disconnect();
                    });
                } else {
                    activeSoundNode.stop ? activeSoundNode.stop() : activeSoundNode.disconnect();
                }
            } catch(e) {}
            activeSoundNode = null;
        }
        if (synthInterval) {
            clearInterval(synthInterval);
            synthInterval = null;
        }
    }

    // Rain synthesis: White noise + low-pass filter
    function createRainSynth() {
        const bufferSize = 2 * audioCtx.sampleRate;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 650; // Cut off high frequencies to simulate dampening rain
        
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = 0.05; // Very low background level
        
        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        noise.start(0);
        return noise;
    }

    // Ocean waves synthesis: White noise + slow sweep filter
    function createWavesSynth() {
        const bufferSize = 2 * audioCtx.sampleRate;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1.0;
        
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = 0.03;
        
        // Modulate filter frequency with a low-frequency oscillator (LFO)
        const lfo = audioCtx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.12; // 8-second wave cycle
        
        const lfoGain = audioCtx.createGain();
        lfoGain.gain.value = 250; // Sweeps back and forth by 250Hz
        
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        
        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        noise.start(0);
        lfo.start(0);
        
        return [noise, lfo];
    }

    // Chill Lo-Fi chords synthesis
    function createLofiSynth() {
        const chordProgressions = [
            [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
            [220.00, 261.63, 329.63, 392.00], // Am7 (A3, C4, E4, G4)
            [293.66, 349.23, 440.00, 523.25], // Dm7 (D4, F4, A4, C5)
            [196.00, 246.94, 293.66, 392.00]  // G7 (G3, B3, D4, G4)
        ];
        
        let chordIndex = 0;
        
        function playNextChord() {
            if (!audioCtx || activeSoundType !== 'lofi') return;
            
            const freqs = chordProgressions[chordIndex];
            const now = audioCtx.currentTime;
            const duration = 5.0; // Play chord for 5 seconds
            
            // Spawn oscillators for the four notes
            const nodes = freqs.map(freq => {
                const osc = audioCtx.createOscillator();
                const noteGain = audioCtx.createGain();
                
                osc.type = 'triangle'; // Warm, soft tone
                osc.frequency.value = freq;
                
                // Slow envelope attack and decay
                noteGain.gain.setValueAtTime(0.0, now);
                noteGain.gain.linearRampToValueAtTime(0.015, now + 1.5);
                noteGain.gain.setValueAtTime(0.015, now + 3.5);
                noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
                
                // Bandpass filter to dampen frequencies
                const filter = audioCtx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 350; // Mellow, warm filter
                
                osc.connect(noteGain);
                noteGain.connect(filter);
                filter.connect(audioCtx.destination);
                
                osc.start(now);
                osc.stop(now + duration + 0.1);
                return osc;
            });
            
            chordIndex = (chordIndex + 1) % chordProgressions.length;
        }

        // Play initial chord immediately
        playNextChord();
        
        // Loop chord trigger every 4.8 seconds for smooth crossover
        synthInterval = setInterval(playNextChord, 4800);
        
        return {
            stop: () => {
                clearInterval(synthInterval);
            }
        };
    }
})();

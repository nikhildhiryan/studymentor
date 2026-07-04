/* -------------------------------------------------------------
 * Study Mentor - Central App Controller & State Manager
 * ------------------------------------------------------------- */

// Global state namespace
window.StudyMentorState = {
    tasks: [],
    decks: [],
    quizzes: [],
    reminders: [],
    stats: {
        focusMinutes: 0,
        completedSessions: 0,
        flashcardsStudied: 0,
        quizzesCompleted: 0,
        quizAccuracySum: 0
    }
};

// Custom quotes data
const MOTIVATIONAL_QUOTES = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Today a reader, tomorrow a leader.", author: "Margaret Fuller" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "Excellence is not an act, but a habit.", author: "Aristotle" },
    { text: "Your talent determines what you can do. Your motivation determines how much you are willing to do.", author: "Lou Holtz" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "There are no shortcuts to any place worth going.", author: "Beverly Sills" },
    { text: "Deep work is the superpower of the 21st century.", author: "Cal Newport" },
    { text: "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.", author: "Brian Herbert" }
];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial State Load
    loadAppState();
    
    // 2. Initialize Views & Routing
    initRouter();
    
    // 3. Bind Global Layout Elements
    initGlobalLayout();
    
    // 4. Update Dashboard Components
    updateDashboard();
});

// Load state from local storage
function loadAppState() {
    const saved = localStorage.getItem('study_mentor_data');
    if (saved) {
        try {
            window.StudyMentorState = JSON.parse(saved);
        } catch (e) {
            console.error("Error parsing saved state. Restoring default.", e);
        }
    } else {
        // First-time user setup
        seedDefaultData();
    }
}

// Seed default data
function seedDefaultData() {
    window.StudyMentorState.tasks = [
        { id: 't1', title: 'Review study planner features', category: 'General', priority: 'High', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16), completed: false },
        { id: 't2', title: 'Complete first 10-question quiz', category: 'Coding', priority: 'Medium', dueDate: new Date(Date.now() + 172800000).toISOString().slice(0, 16), completed: false }
    ];

    window.StudyMentorState.decks = [
        {
            id: 'd1',
            title: 'Memory Encoding Basics',
            description: 'Core terms for cognitive science and retention techniques.',
            accent: 'purple',
            cards: [
                { id: 'c1', front: 'Active Recall', back: 'Retrieving information from memory to strengthen neural pathways rather than passively reviewing.' },
                { id: 'c2', front: 'Spaced Repetition', back: 'Reviewing information at increasing intervals over time to exploit the spacing effect.' },
                { id: 'c3', front: 'Hippocampus', back: 'The primary brain structure responsible for consolidating new memories.' }
            ]
        }
    ];

    window.StudyMentorState.quizzes = [
        {
            id: 'q-default',
            title: 'Neuroscience & Study Science',
            subject: 'Cognitive Psychology',
            description: '10 essential questions on how your brain encodes, consolidates, and retrieves information.',
            questions: [
                {
                    question: "Which study technique is scientifically proven to be the MOST effective for long-term retention?",
                    choices: ["Rereading textbook chapters", "Highlighting key sentences", "Active recall / Practice testing", "Summarizing notes passively"],
                    answer: 2,
                    explanation: "Active recall forces your brain to retrieve information from memory, which strengthens neural pathways far better than passive review."
                },
                {
                    question: "What is 'Spaced Repetition'?",
                    choices: ["Reviewing notes right before the exam", "Reviewing information at increasing intervals over time", "Studying different subjects in the same hour", "Reading out loud repeatedly"],
                    answer: 1,
                    explanation: "Spaced repetition exploits the psychological spacing effect, reviewing concepts right when you are about to forget them to solidify memory."
                },
                {
                    question: "The Pomodoro Technique recommends how many minutes of focused work followed by a short break?",
                    choices: ["50 mins work, 10 mins break", "25 mins work, 5 mins break", "45 mins work, 15 mins break", "90 mins work, 20 mins break"],
                    answer: 1,
                    explanation: "Developed by Francesco Cirillo, a standard Pomodoro cycle is 25 minutes of work followed by a 5-minute mental break."
                },
                {
                    question: "What is the 'Feynman Technique' named after physicist Richard Feynman?",
                    choices: ["Solving equations as fast as possible", "Explaining a concept in simple terms as if teaching a child", "Writing formulas on flashcards", "Studying in complete silence"],
                    answer: 1,
                    explanation: "Teaching a concept forces you to simplify language and quickly identifies gaps in your own understanding."
                },
                {
                    question: "What happens to your brain's connections during sleep that is vital for learning?",
                    choices: ["Nothing, the brain completely shuts down", "Synaptic pruning and consolidation of newly formed memories", "New brain cells are multiplied by double", "All memories from the day are erased"],
                    answer: 1,
                    explanation: "During sleep (specifically deep sleep and REM), the brain consolidates short-term memories from the hippocampus into long-term storage in the cortex."
                },
                {
                    question: "Which phenomenon describes how studying in the same environment as testing can improve recall?",
                    choices: ["Interleaving Effect", "Context-Dependent Memory", "Zeigarnik Effect", "Dual Coding Theory"],
                    answer: 1,
                    explanation: "Context-dependent memory suggests that environmental cues (sounds, smells, sights) can act as trigger keys during retrieval."
                },
                {
                    question: "What is 'Interleaving' in study methodology?",
                    choices: ["Studying only one topic until it is completely mastered", "Mixing different topics or subject types during a study session", "Leaving pages blank in your notebook", "Reading two books at the exact same time"],
                    answer: 1,
                    explanation: "Interleaving forces the brain to dynamically choose the correct strategy for solving a problem, improving adaptability and transfer of skills."
                },
                {
                    question: "The 'Zeigarnik Effect' states that:",
                    choices: ["People remember uncompleted or interrupted tasks better than completed ones", "Caffeine doubles memory capacity", "Studying with music is always superior", "Visual diagrams are 90% of learning"],
                    answer: 0,
                    explanation: "The brain maintains a cognitive tension for incomplete tasks, making them easier to recall. This supports taking planned study breaks."
                },
                {
                    question: "Which part of the brain is primary for forming new declarative memories?",
                    choices: ["Amygdala", "Hippocampus", "Cerebellum", "Occipital Lobe"],
                    answer: 1,
                    explanation: "The hippocampus is the critical gateway for encoding new details and events before they are transferred to long-term memory."
                },
                {
                    question: "What is the 'Ebbinghaus Forgetting Curve'?",
                    choices: ["A graph showing how sleep cycles function", "A curve illustrating how rapidly memory of new information declines if not reviewed", "A formula for writing essay outlines", "A chart showing concentration levels after coffee"],
                    answer: 1,
                    explanation: "Hermann Ebbinghaus discovered that without review, memory drops off exponentially, with the steepest decline occurring within the first 24 hours."
                }
            ]
        }
    ];

    window.StudyMentorState.reminders = [];
    window.StudyMentorState.stats = {
        focusMinutes: 0,
        completedSessions: 0,
        flashcardsStudied: 0,
        quizzesCompleted: 0,
        quizAccuracySum: 0
    };
    
    saveAppState();
}

// Synchronize state to local storage
function saveAppState() {
    localStorage.setItem('study_mentor_data', JSON.stringify(window.StudyMentorState));
}

// Navigation router
function initRouter() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const sidebar = document.querySelector('.sidebar');
    
    function navigateToHash() {
        let hash = window.location.hash.substring(1) || 'dashboard';
        
        // Handle special navigation targets (like deck details or quiz study which don't have separate navs)
        let mainHash = hash.split('/')[0];
        
        let validTargets = ['dashboard', 'pomodoro', 'todo', 'flashcards', 'quiz', 'reminders'];
        if (!validTargets.includes(mainHash)) {
            mainHash = 'dashboard';
        }
        
        // Update active class on nav
        navItems.forEach(item => {
            if (item.getAttribute('data-target') === mainHash) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        // Show correct section
        sections.forEach(section => {
            if (section.id === mainHash) {
                section.classList.add('active');
            } else {
                section.classList.remove('active');
            }
        });
        
        // Close sidebar on mobile after navigating
        sidebar.classList.remove('open');
        
        // Trigger page-specific load actions
        if (mainHash === 'dashboard') {
            updateDashboard();
        } else if (mainHash === 'todo') {
            if (window.TodoModule && typeof window.TodoModule.render === 'function') {
                window.TodoModule.render();
            }
        } else if (mainHash === 'flashcards') {
            if (window.FlashcardModule && typeof window.FlashcardModule.initView === 'function') {
                window.FlashcardModule.initView();
            }
        } else if (mainHash === 'quiz') {
            if (window.QuizModule && typeof window.QuizModule.initView === 'function') {
                window.QuizModule.initView();
            }
        } else if (mainHash === 'reminders') {
            if (window.RemindersModule && typeof window.RemindersModule.render === 'function') {
                window.RemindersModule.render();
            }
        }
    }
    
    window.addEventListener('hashchange', navigateToHash);
    
    // Initial load check
    if (window.location.hash) {
        navigateToHash();
    }
}

// Bind menu triggers and date labels
function initGlobalLayout() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }
    
    // Setup date string on dashboard
    const dateLabel = document.getElementById('dashboardDate');
    if (dateLabel) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateLabel.textContent = new Date().toLocaleDateString('en-US', options);
    }
    
    // Bind Quote Refresh
    const btnQuote = document.getElementById('refreshQuote');
    if (btnQuote) {
        btnQuote.addEventListener('click', rotateQuote);
    }
    rotateQuote();
}

// Dynamic quotes cycling
function rotateQuote() {
    const textLabel = document.getElementById('quoteText');
    const authorLabel = document.getElementById('quoteAuthor');
    if (textLabel && authorLabel) {
        const rand = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
        const q = MOTIVATIONAL_QUOTES[rand];
        textLabel.textContent = `“${q.text}”`;
        authorLabel.textContent = `— ${q.author}`;
    }
}

// Dashboard statistics and lists updating
function updateDashboard() {
    const stats = window.StudyMentorState.stats;
    const tasks = window.StudyMentorState.tasks || [];
    
    // 1. Progress Radial Ring calculation
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const percent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    
    const ring = document.getElementById('dailyProgressRing');
    const textPercent = document.getElementById('progressPercentage');
    if (ring && textPercent) {
        textPercent.textContent = `${percent}%`;
        // Circumference of r=50 is 2*pi*50 = 314.16
        const offset = 314.16 - (percent / 100) * 314.16;
        ring.style.strokeDashoffset = offset;
    }
    
    // Mini stats row
    const dashDone = document.getElementById('dashTasksCompleted');
    const dashFocus = document.getElementById('dashFocusSessions');
    if (dashDone) dashDone.textContent = completedTasks;
    if (dashFocus) dashFocus.textContent = stats.completedSessions;
    
    // Stats boxes
    const totalFocusVal = document.getElementById('statsTotalFocus');
    const cardStudiedVal = document.getElementById('statsFlashcards');
    const quizCountVal = document.getElementById('statsQuizzes');
    const quizAvgVal = document.getElementById('statsQuizAvg');
    
    if (totalFocusVal) totalFocusVal.textContent = `${stats.focusMinutes}m`;
    if (cardStudiedVal) cardStudiedVal.textContent = stats.flashcardsStudied;
    if (quizCountVal) quizCountVal.textContent = stats.quizzesCompleted;
    if (quizAvgVal) {
        const avg = stats.quizzesCompleted === 0 ? 0 : Math.round(stats.quizAccuracySum / stats.quizzesCompleted);
        quizAvgVal.textContent = `${avg}%`;
    }
    
    // Urgent tasks checklist (Show up to 3 uncompleted tasks)
    const listDiv = document.getElementById('dashTodoList');
    if (listDiv) {
        const pending = tasks.filter(t => !t.completed).slice(0, 3);
        if (pending.length === 0) {
            listDiv.innerHTML = `<p class="empty-state">No pending tasks for today. Awesome!</p>`;
        } else {
            listDiv.innerHTML = pending.map(t => `
                <div class="dash-todo-item">
                    <div class="task-left">
                        <span class="priority-indicator prio-${t.priority}"></span>
                        <span class="task-name">${escapeHTML(t.title)}</span>
                    </div>
                    <span class="task-tag tag-${t.category}">${t.category}</span>
                </div>
            `).join('');
        }
    }
}

// Central Alert Display Handler
function showNotification(title, text, badgeEmoji = '🔔', duration = 4000) {
    const container = document.getElementById('alertContainer');
    if (!container) return;
    
    const alert = document.createElement('div');
    alert.className = 'app-alert';
    alert.innerHTML = `
        <span class="alert-badge">${badgeEmoji}</span>
        <div class="alert-content-block">
            <div class="alert-heading">${title}</div>
            <div class="alert-desc">${text}</div>
        </div>
        <button class="btn-close-alert">&times;</button>
    `;
    
    // Close button
    alert.querySelector('.btn-close-alert').addEventListener('click', () => {
        alert.classList.add('fade-out');
        setTimeout(() => alert.remove(), 300);
    });
    
    container.appendChild(alert);
    
    // Trigger in-app sound if available
    playBeepSound();
    
    // Auto-remove
    setTimeout(() => {
        if (alert.parentNode) {
            alert.classList.add('fade-out');
            setTimeout(() => alert.remove(), 300);
        }
    }, duration);
}

// Synthetic beep sound generator (Fallback if audio fails)
function playBeepSound() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.value = 523.25; // C5
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
        // Silent catch
    }
}

// Simple HTML escaping helper to prevent script injection
function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Export functions to global scope
window.StudyMentorApp = {
    saveState: saveAppState,
    updateDashboard: updateDashboard,
    showNotification: showNotification,
    playBeep: playBeepSound,
    escapeHTML: escapeHTML
};

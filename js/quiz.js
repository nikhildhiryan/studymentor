/* -------------------------------------------------------------
 * Study Mentor - Quiz Maker & Gameplay Engine
 * ------------------------------------------------------------- */

(function() {
    let activeQuiz = null;
    let playSession = {
        questions: [],
        currentIndex: 0,
        score: 0,
        answered: false,
        startTime: null
    };

    // Question builder list for Custom Quizzes
    let builderQuestions = [];

    document.addEventListener('DOMContentLoaded', () => {
        // Modal toggling
        const btnShowCreator = document.getElementById('btnShowQuizCreator');
        const modalCreator = document.getElementById('quizCreatorModal');
        const closeCreator = document.getElementById('closeQuizCreatorModal');
        const creatorForm = document.getElementById('quizCreatorForm');

        if (btnShowCreator && modalCreator) {
            btnShowCreator.addEventListener('click', () => {
                builderQuestions = [];
                updateBuilderQuestionsList();
                creatorForm.reset();
                modalCreator.style.display = 'flex';
            });
        }

        if (closeCreator && modalCreator) {
            closeCreator.addEventListener('click', () => {
                modalCreator.style.display = 'none';
            });
        }

        // Add question to builder
        const btnAddQ = document.getElementById('btnAddQuestionToBuilder');
        if (btnAddQ) {
            btnAddQ.addEventListener('click', addQuestionToBuilder);
        }

        // Submit Custom Quiz
        if (creatorForm) {
            creatorForm.addEventListener('submit', handleSaveCustomQuiz);
        }

        // Gameplay navigation
        const btnQuit = document.getElementById('btnQuitQuiz');
        if (btnQuit) {
            btnQuit.addEventListener('click', quitQuizPlay);
        }

        const btnNext = document.getElementById('btnNextQuizQuestion');
        if (btnNext) {
            btnNext.addEventListener('click', advanceQuizQuestion);
        }

        // Scoreboard options
        const btnRestart = document.getElementById('btnRestartQuiz');
        if (btnRestart) {
            btnRestart.addEventListener('click', () => {
                startQuizPlay(activeQuiz);
            });
        }

        const btnExitScoreboard = document.getElementById('btnExitQuizScoreboard');
        if (btnExitScoreboard) {
            btnExitScoreboard.addEventListener('click', () => {
                showPanel('catalog');
            });
        }

        initView();
    });

    // ----------------- QUIZ BUILDER LOGIC -----------------
    function addQuestionToBuilder() {
        const qId = 'builder_q_' + Date.now();
        builderQuestions.push({
            id: qId,
            question: '',
            choices: ['', '', '', ''],
            answer: 0,
            explanation: ''
        });
        updateBuilderQuestionsList();
    }

    function removeBuilderQuestion(id) {
        const index = builderQuestions.findIndex(q => q.id === id);
        if (index > -1) {
            // Save current field values first to avoid wiping others
            saveBuilderFieldValues();
            builderQuestions.splice(index, 1);
            updateBuilderQuestionsList();
        }
    }

    // Save inputs of builder into memory array
    function saveBuilderFieldValues() {
        builderQuestions.forEach(q => {
            const card = document.querySelector(`.builder-question-card[data-id="${q.id}"]`);
            if (card) {
                const qText = card.querySelector('.q-text-input').value;
                const c0 = card.querySelector('.choice-0').value;
                const c1 = card.querySelector('.choice-1').value;
                const c2 = card.querySelector('.choice-2').value;
                const c3 = card.querySelector('.choice-3').value;
                const ans = parseInt(card.querySelector('.correct-ans-select').value);
                const exp = card.querySelector('.exp-input').value;

                q.question = qText;
                q.choices = [c0, c1, c2, c3];
                q.answer = ans;
                q.explanation = exp;
            }
        });
    }

    // Render list inside creator modal
    function updateBuilderQuestionsList() {
        const container = document.getElementById('quizBuilderQuestionsList');
        if (!container) return;

        document.getElementById('creatorQuestionCount').textContent = builderQuestions.length;

        if (builderQuestions.length === 0) {
            container.innerHTML = `<p class="empty-state">No questions added yet. Click "+ Add Question" to start building your quiz.</p>`;
            return;
        }

        container.innerHTML = builderQuestions.map((q, idx) => `
            <div class="builder-question-card" data-id="${q.id}">
                <button type="button" class="btn-remove-builder-q" onclick="window.QuizModule.removeBuilderQ('${q.id}')" title="Remove Question">&times;</button>
                <div class="form-group">
                    <label>Question Stem #${idx + 1}</label>
                    <input type="text" class="q-text-input" placeholder="e.g. What is the powerhouse of the cell?" value="${window.StudyMentorApp.escapeHTML(q.question)}" required>
                </div>
                <div class="builder-row-inputs">
                    <div class="form-group">
                        <label>Option A</label>
                        <input type="text" class="choice-0" placeholder="Option A" value="${window.StudyMentorApp.escapeHTML(q.choices[0])}" required>
                    </div>
                    <div class="form-group">
                        <label>Option B</label>
                        <input type="text" class="choice-1" placeholder="Option B" value="${window.StudyMentorApp.escapeHTML(q.choices[1])}" required>
                    </div>
                    <div class="form-group">
                        <label>Option C</label>
                        <input type="text" class="choice-2" placeholder="Option C" value="${window.StudyMentorApp.escapeHTML(q.choices[2])}" required>
                    </div>
                    <div class="form-group">
                        <label>Option D</label>
                        <input type="text" class="choice-3" placeholder="Option D" value="${window.StudyMentorApp.escapeHTML(q.choices[3])}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Correct Answer Index</label>
                        <select class="correct-ans-select">
                            <option value="0" ${q.answer === 0 ? 'selected' : ''}>Option A</option>
                            <option value="1" ${q.answer === 1 ? 'selected' : ''}>Option B</option>
                            <option value="2" ${q.answer === 2 ? 'selected' : ''}>Option C</option>
                            <option value="3" ${q.answer === 3 ? 'selected' : ''}>Option D</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Short Explanation (Optional)</label>
                        <input type="text" class="exp-input" placeholder="e.g. Mitochondria produces ATP..." value="${window.StudyMentorApp.escapeHTML(q.explanation || '')}">
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Save Custom Quiz
    function handleSaveCustomQuiz(e) {
        e.preventDefault();
        saveBuilderFieldValues();

        if (builderQuestions.length === 0) {
            alert("Please add at least one question before deploying the quiz.");
            return;
        }

        const title = document.getElementById('quizTitle').value.trim();
        const subject = document.getElementById('quizSubject').value.trim();
        const desc = document.getElementById('quizDesc').value.trim();

        // Build question dataset objects
        const questionsSet = builderQuestions.map(q => ({
            question: q.question.trim(),
            choices: q.choices.map(c => c.trim()),
            answer: q.answer,
            explanation: q.explanation.trim() || 'No explanation provided.'
        }));

        const newQuiz = {
            id: 'quiz_' + Date.now(),
            title: title,
            subject: subject,
            description: desc,
            questions: questionsSet
        };

        window.StudyMentorState.quizzes.push(newQuiz);
        window.StudyMentorApp.saveState();
        window.StudyMentorApp.updateDashboard();

        document.getElementById('quizCreatorModal').style.display = 'none';
        initView();
        window.StudyMentorApp.showNotification('Quiz Created', `Ready to play: "${newQuiz.title}"`, '🏆');
    }

    // ----------------- DISPLAY CONTROLS -----------------
    function showPanel(panel) {
        const catalog = document.getElementById('quizListView');
        const play = document.getElementById('quizPlayView');
        const score = document.getElementById('quizScoreView');
        
        catalog.classList.add('hidden');
        play.classList.add('hidden');
        score.classList.add('hidden');

        if (panel === 'catalog') {
            catalog.classList.remove('hidden');
            window.location.hash = 'quiz';
            initView();
        } else if (panel === 'play') {
            play.classList.remove('hidden');
        } else if (panel === 'score') {
            score.classList.remove('hidden');
        }
    }

    // Render Quizzes Grid Listing
    function initView() {
        const container = document.getElementById('quizListView');
        if (!container) return;

        const quizzes = window.StudyMentorState.quizzes || [];

        container.innerHTML = quizzes.map(q => {
            const count = q.questions.length;
            return `
                <div class="glass-card quiz-card">
                    <div class="quiz-card-top">
                        <span class="subject">${window.StudyMentorApp.escapeHTML(q.subject)}</span>
                        <h3>${window.StudyMentorApp.escapeHTML(q.title)}</h3>
                        <p class="desc">${window.StudyMentorApp.escapeHTML(q.description)}</p>
                    </div>
                    <div class="quiz-card-bottom">
                        <span class="quiz-meta">${count} Questions</span>
                        <button class="btn btn-secondary btn-small" onclick="window.QuizModule.startPlay('${q.id}')">Start Test</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // ----------------- PLAYING LOGIC -----------------
    function startQuizPlay(id) {
        const quiz = window.StudyMentorState.quizzes.find(q => q.id === id);
        if (!quiz) return;

        activeQuiz = quiz;
        playSession.questions = [...quiz.questions];
        playSession.currentIndex = 0;
        playSession.score = 0;
        playSession.answered = false;
        playSession.startTime = Date.now();

        document.getElementById('activeQuizTitle').textContent = quiz.title;
        document.getElementById('activeQuizSubject').textContent = quiz.subject;

        showPanel('play');
        renderQuestion();
    }

    function renderQuestion() {
        const q = playSession.questions[playSession.currentIndex];
        playSession.answered = false;

        // Hide feedback banner
        document.getElementById('quizFeedbackBanner').classList.add('hidden');

        // Question counter
        document.getElementById('activeQuizCounter').textContent = `Question ${playSession.currentIndex + 1} of ${playSession.questions.length}`;

        // Progress bar
        const percent = (playSession.currentIndex / playSession.questions.length) * 100;
        document.getElementById('quizProgressBarFill').style.width = `${percent}%`;

        // Question Text
        document.getElementById('quizQuestionText').textContent = q.question;

        // Choice grids
        const grid = document.getElementById('quizChoicesGrid');
        grid.innerHTML = q.choices.map((choice, idx) => `
            <button class="choice-btn" onclick="window.QuizModule.selectChoice(${idx})">
                <span>
                    <span class="choice-letter">${String.fromCharCode(65 + idx)}</span>
                    <span>${window.StudyMentorApp.escapeHTML(choice)}</span>
                </span>
            </button>
        `).join('');
    }

    // Answer click handler
    function selectChoice(idx) {
        if (playSession.answered) return;
        playSession.answered = true;

        const q = playSession.questions[playSession.currentIndex];
        const buttons = document.querySelectorAll('.choice-btn');
        
        const isCorrect = (idx === q.answer);
        if (isCorrect) {
            playSession.score++;
        }

        // Apply styles on selection
        buttons.forEach((btn, buttonIdx) => {
            if (buttonIdx === q.answer) {
                // Correct option highlight
                btn.classList.add('correct');
            } else if (buttonIdx === idx) {
                // Selected incorrect option
                btn.classList.add('incorrect');
            }
        });

        // Show feedback banner
        const banner = document.getElementById('quizFeedbackBanner');
        const icon = document.getElementById('quizFeedbackIcon');
        const heading = document.getElementById('quizFeedbackHeading');
        const explanation = document.getElementById('quizFeedbackExplanation');
        const nextBtn = document.getElementById('btnNextQuizQuestion');

        icon.textContent = isCorrect ? '✅' : '❌';
        heading.textContent = isCorrect ? 'Correct Answer!' : 'Incorrect Answer';
        explanation.textContent = q.explanation || `The correct answer is Option ${String.fromCharCode(65 + q.answer)}.`;
        
        if (playSession.currentIndex === playSession.questions.length - 1) {
            nextBtn.innerHTML = 'Finish Quiz &rarr;';
        } else {
            nextBtn.innerHTML = 'Next Question &rarr;';
        }

        banner.classList.remove('hidden');
    }

    function advanceQuizQuestion() {
        playSession.currentIndex++;
        
        if (playSession.currentIndex >= playSession.questions.length) {
            completeQuizPlay();
        } else {
            renderQuestion();
        }
    }

    function completeQuizPlay() {
        const timePassedMs = Date.now() - playSession.startTime;
        const minutes = Math.floor(timePassedMs / 60000);
        const seconds = Math.floor((timePassedMs % 60000) / 1000);
        const timeStr = `${minutes}m ${seconds}s`;

        const finalScorePercent = Math.round((playSession.score / playSession.questions.length) * 100);

        // Update statistics
        window.StudyMentorState.stats.quizzesCompleted += 1;
        window.StudyMentorState.stats.quizAccuracySum += finalScorePercent;
        window.StudyMentorApp.saveState();
        window.StudyMentorApp.updateDashboard();

        // Render scoreboard fields
        document.getElementById('quizScoreSubtitle').textContent = `You completed: "${activeQuiz.title}"`;
        document.getElementById('quizFinalScorePercent').textContent = `${finalScorePercent}%`;
        document.getElementById('quizScoreFraction').textContent = `${playSession.score} out of ${playSession.questions.length}`;
        
        document.getElementById('scoreAccuracy').textContent = `${finalScorePercent}%`;
        document.getElementById('scoreTime').textContent = timeStr;

        // Custom scoreboard review messaging
        const msgText = document.getElementById('scoreMessage');
        if (finalScorePercent >= 80) {
            msgText.textContent = "Outstanding masterclass performance! You've encoded this material perfectly.";
        } else if (finalScorePercent >= 50) {
            msgText.textContent = "Solid understanding. Try reviewing the cards or retake the questions to consolidate.";
        } else {
            msgText.textContent = "Keep going! Cognitive science suggests retrieval practice after failure is extremely effective.";
        }

        showPanel('score');
        window.StudyMentorApp.showNotification('Quiz Completed!', `You scored ${finalScorePercent}% on "${activeQuiz.title}".`, '🏆', 6000);
    }

    function quitQuizPlay() {
        if (confirm("Are you sure you want to quit the quiz? Current progress will be lost.")) {
            showPanel('catalog');
        }
    }

    // Export globally
    window.QuizModule = {
        initView: initView,
        startPlay: startQuizPlay,
        selectChoice: selectChoice,
        removeBuilderQ: removeBuilderQuestion
    };
})();

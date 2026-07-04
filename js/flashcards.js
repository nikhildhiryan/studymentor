/* -------------------------------------------------------------
 * Study Mentor - Flashcards Deck & Spaced Learning Module
 * ------------------------------------------------------------- */

(function() {
    let currentDeck = null;
    let studySession = {
        cards: [],
        currentIndex: 0,
        studiedCount: 0
    };

    document.addEventListener('DOMContentLoaded', () => {
        // Deck creation modal triggers
        const btnCreateDeck = document.getElementById('btnCreateDeck');
        const deckModal = document.getElementById('deckModal');
        const closeDeckModal = document.getElementById('closeDeckModal');
        const deckForm = document.getElementById('deckForm');
        
        if (btnCreateDeck && deckModal) {
            btnCreateDeck.addEventListener('click', () => {
                deckForm.reset();
                // Select first color picker radio
                const radios = deckForm.querySelectorAll('input[name="deckColor"]');
                if (radios.length > 0) radios[0].checked = true;
                
                const colorOpts = deckForm.querySelectorAll('.color-picker-opt');
                colorOpts.forEach(o => o.classList.remove('active'));
                if (colorOpts.length > 0) colorOpts[0].classList.add('active');
                
                deckModal.style.display = 'flex';
            });
        }
        
        if (closeDeckModal && deckModal) {
            closeDeckModal.addEventListener('click', () => {
                deckModal.style.display = 'none';
            });
        }
        
        // Color picker option toggles inside modal
        const colorOpts = document.querySelectorAll('.color-picker-opt');
        colorOpts.forEach(opt => {
            opt.addEventListener('click', () => {
                colorOpts.forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                const radio = opt.querySelector('input[type="radio"]');
                if (radio) radio.checked = true;
            });
        });

        // Save Deck
        if (deckForm) {
            deckForm.addEventListener('submit', handleCreateDeck);
        }

        // Card creation
        const cardForm = document.getElementById('cardForm');
        if (cardForm) {
            cardForm.addEventListener('submit', handleAddCard);
        }

        // Navigation Back Button inside details panel
        const btnBackToDecks = document.getElementById('btnBackToDecks');
        if (btnBackToDecks) {
            btnBackToDecks.addEventListener('click', () => {
                showPanel('list');
            });
        }

        // Delete Deck
        const btnDeleteDeck = document.getElementById('btnDeleteDeck');
        if (btnDeleteDeck) {
            btnDeleteDeck.addEventListener('click', handleDeleteDeck);
        }

        // Study controls
        const btnStudyDeck = document.getElementById('btnStudyDeck');
        if (btnStudyDeck) {
            btnStudyDeck.addEventListener('click', startStudySession);
        }
        
        const btnExitStudy = document.getElementById('btnExitStudy');
        if (btnExitStudy) {
            btnExitStudy.addEventListener('click', () => {
                showPanel('details');
            });
        }

        // 3D Card flipper trigger
        const studyCard = document.getElementById('studyFlashcard');
        if (studyCard) {
            studyCard.addEventListener('click', flipFlashcard);
        }

        const btnReveal = document.getElementById('btnRevealCard');
        if (btnReveal) {
            btnReveal.addEventListener('click', flipFlashcard);
        }

        // Rating triggers
        const ratingButtons = document.querySelectorAll('.btn-rating');
        ratingButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                handleCardGrade(btn.getAttribute('data-rating'));
            });
        });

        // Keydown keyboard trigger: spacebar to flip
        window.addEventListener('keydown', (e) => {
            // Only trigger if study session is active and user is not typing in inputs
            const isStudyActive = !document.getElementById('studyView').classList.contains('hidden');
            const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
            
            if (isStudyActive && !isTyping && e.code === 'Space') {
                e.preventDefault();
                flipFlashcard();
            }
        });

        initView();
    });

    // Create Deck
    function handleCreateDeck(e) {
        e.preventDefault();
        
        const titleInput = document.getElementById('deckTitle');
        const descInput = document.getElementById('deckDescription');
        const colorVal = document.querySelector('input[name="deckColor"]:checked').value;
        
        const newDeck = {
            id: 'deck_' + Date.now(),
            title: titleInput.value.trim(),
            description: descInput.value.trim(),
            accent: colorVal,
            cards: []
        };
        
        window.StudyMentorState.decks.push(newDeck);
        window.StudyMentorApp.saveState();
        window.StudyMentorApp.updateDashboard();
        
        document.getElementById('deckModal').style.display = 'none';
        initView();
        window.StudyMentorApp.showNotification('Deck Created', `Created: "${newDeck.title}"`, '🗂️');
    }

    // Add Card to Deck
    function handleAddCard(e) {
        e.preventDefault();
        if (!currentDeck) return;
        
        const frontInput = document.getElementById('cardFront');
        const backInput = document.getElementById('cardBack');
        
        const newCard = {
            id: 'card_' + Date.now(),
            front: frontInput.value.trim(),
            back: backInput.value.trim()
        };
        
        currentDeck.cards.push(newCard);
        window.StudyMentorApp.saveState();
        
        frontInput.value = '';
        backInput.value = '';
        frontInput.focus();
        
        renderDeckDetails();
        window.StudyMentorApp.showNotification('Card Added', 'Added card successfully.', '📇');
    }

    // Delete Deck
    function handleDeleteDeck() {
        if (!currentDeck) return;
        if (!confirm(`Are you sure you want to delete the deck "${currentDeck.title}"?`)) return;
        
        const index = window.StudyMentorState.decks.findIndex(d => d.id === currentDeck.id);
        if (index > -1) {
            window.StudyMentorState.decks.splice(index, 1);
            window.StudyMentorApp.saveState();
            window.StudyMentorApp.updateDashboard();
            currentDeck = null;
            showPanel('list');
            initView();
            window.StudyMentorApp.showNotification('Deck Deleted', 'Deleted the study deck.', '🗑️');
        }
    }

    // Delete Card from Deck
    function deleteCard(cardId) {
        if (!currentDeck) return;
        const index = currentDeck.cards.findIndex(c => c.id === cardId);
        if (index > -1) {
            currentDeck.cards.splice(index, 1);
            window.StudyMentorApp.saveState();
            renderDeckDetails();
            window.StudyMentorApp.showNotification('Card Deleted', 'Card removed.', '🗑️');
        }
    }

    // Switch details panels
    function showPanel(panel) {
        const decksView = document.getElementById('decksView');
        const detailsView = document.getElementById('deckDetailsView');
        const studyView = document.getElementById('studyView');
        
        decksView.classList.add('hidden');
        detailsView.classList.add('hidden');
        studyView.classList.add('hidden');
        
        if (panel === 'list') {
            decksView.classList.remove('hidden');
            // Un-anchor sub routes
            window.location.hash = 'flashcards';
        } else if (panel === 'details') {
            detailsView.classList.remove('hidden');
        } else if (panel === 'study') {
            studyView.classList.remove('hidden');
        }
    }

    // Opens a deck view by ID
    function openDeck(id) {
        const deck = window.StudyMentorState.decks.find(d => d.id === id);
        if (deck) {
            currentDeck = deck;
            renderDeckDetails();
            showPanel('details');
        }
    }

    // Render detailed deck listing
    function renderDeckDetails() {
        if (!currentDeck) return;
        
        document.getElementById('currentDeckTitle').textContent = currentDeck.title;
        document.getElementById('currentDeckDescription').textContent = currentDeck.description || 'No description provided.';
        document.getElementById('deckCardCount').textContent = currentDeck.cards.length;
        
        const listDiv = document.getElementById('deckCardsList');
        if (listDiv) {
            if (currentDeck.cards.length === 0) {
                listDiv.innerHTML = `<p class="empty-state">No cards in this deck yet. Create some on the left!</p>`;
            } else {
                listDiv.innerHTML = currentDeck.cards.map(c => `
                    <div class="card-item-row">
                        <div class="card-row-texts">
                            <span class="card-row-front">${window.StudyMentorApp.escapeHTML(c.front)}</span>
                            <span class="card-row-back">${window.StudyMentorApp.escapeHTML(c.back)}</span>
                        </div>
                        <button class="btn-delete-task" onclick="window.FlashcardModule.deleteCard('${c.id}')" title="Delete Card">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                `).join('');
            }
        }
    }

    // Renders the Grid of Decks
    function initView() {
        const container = document.getElementById('decksView');
        if (!container) return;
        
        const DecksList = window.StudyMentorState.decks || [];
        
        if (DecksList.length === 0) {
            container.innerHTML = `<p class="empty-state" style="grid-column: 1/-1;">No study decks found. Start by creating a new deck!</p>`;
            return;
        }
        
        container.innerHTML = DecksList.map(deck => {
            const count = deck.cards.length;
            const accentHex = getAccentColor(deck.accent);
            
            return `
                <div class="glass-card deck-card" style="--deck-color: ${accentHex}" onclick="window.FlashcardModule.open('${deck.id}')">
                    <div class="deck-top">
                        <h3>${window.StudyMentorApp.escapeHTML(deck.title)}</h3>
                        <p>${window.StudyMentorApp.escapeHTML(deck.description || 'No description.')}</p>
                    </div>
                    <div class="deck-bottom">
                        <span class="card-counter">${count} ${count === 1 ? 'card' : 'cards'}</span>
                        <span>Click to view &rarr;</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function getAccentColor(name) {
        const map = {
            'blue': 'var(--neon-blue)',
            'purple': 'var(--neon-purple)',
            'emerald': 'var(--neon-emerald)',
            'gold': 'var(--neon-gold)',
            'rose': 'var(--neon-rose)'
        };
        return map[name] || 'var(--neon-blue)';
    }

    // ----------------- STUDY LOGIC -----------------
    function startStudySession() {
        if (!currentDeck || currentDeck.cards.length === 0) {
            window.StudyMentorApp.showNotification('Empty Deck', 'Add at least one card before studying!', '⚠️');
            return;
        }

        studySession.cards = [...currentDeck.cards];
        // Shuffle cards for randomization
        studySession.cards.sort(() => Math.random() - 0.5);
        studySession.currentIndex = 0;
        studySession.studiedCount = 0;

        document.getElementById('studyDeckTitle').textContent = currentDeck.title;
        showPanel('study');
        renderStudyCard();
    }

    function renderStudyCard() {
        const card = studySession.cards[studySession.currentIndex];
        
        // Reset flip state
        const studyCard = document.getElementById('studyFlashcard');
        studyCard.classList.remove('flipped');
        
        // Reset controls
        document.getElementById('beforeFlipControls').classList.remove('hidden');
        document.getElementById('afterFlipControls').classList.add('hidden');
        
        // Fill texts
        document.getElementById('studyCardFrontText').textContent = card.front;
        document.getElementById('studyCardBackText').textContent = card.back;
        
        // Update header progress text
        document.getElementById('studyCardProgressText').textContent = `${studySession.currentIndex + 1} / ${studySession.cards.length}`;
        
        // Progress bar calculation
        const percent = ((studySession.currentIndex) / studySession.cards.length) * 100;
        document.getElementById('studyProgressBar').style.width = `${percent}%`;
    }

    function flipFlashcard() {
        const studyCard = document.getElementById('studyFlashcard');
        const beforeCtrls = document.getElementById('beforeFlipControls');
        const afterCtrls = document.getElementById('afterFlipControls');
        
        if (studyCard && studyCard.classList.contains('flipped')) {
            // Already flipped, do nothing or flip back
            studyCard.classList.remove('flipped');
            if (beforeCtrls) beforeCtrls.classList.remove('hidden');
            if (afterCtrls) afterCtrls.classList.add('hidden');
        } else if (studyCard) {
            studyCard.classList.add('flipped');
            if (beforeCtrls) beforeCtrls.classList.add('hidden');
            if (afterCtrls) afterCtrls.classList.remove('hidden');
        }
    }

    // Process Spacebar/Click responses (Hard/Medium/Easy)
    function handleCardGrade(grade) {
        // Increment cards studied stats
        window.StudyMentorState.stats.flashcardsStudied += 1;
        window.StudyMentorApp.saveState();
        window.StudyMentorApp.updateDashboard();

        studySession.currentIndex++;
        
        if (studySession.currentIndex >= studySession.cards.length) {
            // Done studying
            document.getElementById('studyProgressBar').style.width = '100%';
            setTimeout(() => {
                window.StudyMentorApp.showNotification('Session Finished!', `You reviewed ${studySession.cards.length} cards from "${currentDeck.title}".`, '🎓', 5000);
                showPanel('details');
            }, 300);
        } else {
            renderStudyCard();
        }
    }

    // Export globally
    window.FlashcardModule = {
        initView: initView,
        open: openDeck,
        deleteCard: deleteCard
    };
})();

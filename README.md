# Study Mentor - Premium Study Planner & Focus Suite

Study Mentor is a state-of-the-art, client-side Single Page Application (SPA) designed to supercharge your study routines. The application combines a futuristic, glowing dark glassmorphic design system with highly interactive elements to keep students focused, organized, and engaged.

---

## 🚀 Key Features

*   **Glassmorphic Dashboard**: A consolidated center displaying daily assignment progress using SVG radial rings, active focus timers, urgent checklists, and rotational motivational quotes.
*   **Study Planner & Tasks**: A priority-sorted assignment scheduler with categories (General, Mathematics, Sciences, Languages, Social Studies, Coding), due dates, and checkboxes.
*   **Focus Station (Pomodoro)**: A countdown timer supporting custom work/break intervals, combined with browser-based **ambient audio synthesizers** (Rain, Waves, Chill Lo-Fi chords) built with the HTML5 Web Audio API to block out distraction without downloading external files.
*   **Flashcards Deck Manager**: Create custom study decks. Use active recall via a **3D-flipping card arena** with responsive difficulty ratings (Hard, Medium, Easy) and spacebar shortcuts.
*   **Quiz Arena**: Design your own trivia questions or take the preloaded **10-Question Neuroscience & Cognitive Science Quiz** to practice active retrieval. Features instant color highlighting and a detailed final scoreboard.
*   **Alarms & Reminders**: Register visual in-app popups or authorize desktop push notifications to get pinged when review times arrive.

---

## 📊 Application Workflows

### 1. General Application Architecture
```mermaid
graph TD
    A[index.html Sidebar Nav] -->|Hash Routing| B(js/app.js central routing)
    B --> C{Active View}
    C -->|#dashboard| D[Dashboard View]
    C -->|#pomodoro| E[Focus Station]
    C -->|#todo| F[Planner Tasks]
    C -->|#flashcards| G[Flashcards Deck Manager]
    C -->|#quiz| H[Quiz Arena]
    C -->|#reminders| I[Reminders Queue]
    
    J[(browser localStorage)] <-->|Auto Sync| B
    B -->|State Updates| D
```

### 2. Pomodoro & Learning Loops
```mermaid
graph LR
    Start([Start Pomodoro]) --> Work[Focus Block: 25m]
    Work -->|Select Sound| Synth[Synthesizer: Rain / Waves / LoFi]
    Work -->|Times Out| Alarm[Audible Sound & Push Alert]
    Alarm --> Break{Break Selection}
    Break -->|Short| SBreak[Rest: 5m]
    Break -->|Long: Every 4 cycles| LBreak[Rest: 15m]
    SBreak -->|Complete| Start
    LBreak -->|Complete| Start
    
    Work -->|Logs Minutes| Stats[(Dashboard Stats Log)]
```

### 3. Flashcards Study Loop
```mermaid
graph TD
    A[Open Deck] --> B[Shuffle Cards]
    B --> C[Render Front Card Face]
    C -->|Click Card or Press Spacebar| D[3D Transform: Rotate 180°]
    D --> E[Reveal Back Answer Face]
    E --> F[Select Performance Grade]
    F -->|Hard / Medium / Easy| G[Log Review Count to Stats]
    G --> H{Remaining Cards?}
    H -->|Yes| I[Advance Index] --> C
    H -->|No| J([Session Finished - Return to Deck])
```

---

## 🛠️ Installation & Setup Guide

Since **Study Mentor** is built entirely using standard web standards (HTML5, Vanilla CSS3, Javascript ES6) without complex compiling, setting it up is quick and secure.

### Local Setup
1.  **Clone or Open the folder**:
    Make sure you are in the project folder containing the files.
2.  **Start a lightweight server**:
    To allow features like Desktop Push Notifications and the Web Audio API to work correctly, run a local HTTP server:
    *   **Using Node/npx**:
        ```bash
        npx -y http-server -p 8000
        ```
    *   **Using Python** (if installed):
        ```bash
        python -m http.server 8000
        ```
3.  **Launch the browser**:
    Navigate to:
    ```
    http://localhost:8000
    ```

---

## 📖 How to Use the Modules

### 📝 Study Tasks
*   Type your assignment details into the planner card, select a subject category tag and priority weighting, set a target due date, and click **Add Task**.
*   Click the custom checkbox to instantly toggle task completion. The dashboard radial percentage ring will recalculate immediately.

### ⏱️ Focus Timer
*   Click **Start Focus** to initiate the countdown. If you need to stop, click **Pause**.
*   Select one of the ambient audio layers. The browser will synthesize realistic low-frequency waves, rainfall, or a lo-fi pattern offline.
*   Update work/break durations inside the session environment settings panel.

### 📇 Flashcards
*   Build a deck and pick a glowing cover color.
*   Add custom front/back review pairs.
*   Click **Study Now** to launch study mode. You can click on the card or press your **Spacebar** to flip the card and reveal the answer, then click a grading scale option to fetch the next card.

### 🏆 Quiz Space
*   Deploy a custom quiz by naming the subject and adding questions with multiple-choice choices and correct choices.
*   Take the default **Neuroscience & Study Science** quiz to test your study hacks. Choice buttons highlight green for correct and red for incorrect inputs with an explanation card showing at the bottom.

### 🔔 Reminders
*   Add custom alarm alerts.
*   Click **Enable Desktop Push Notifications** on the top right. Accept the browser permission prompt to allow Study Mentor to ping you with desktop system banners even if the tab is running in the background.

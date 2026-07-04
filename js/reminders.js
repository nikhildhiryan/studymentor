/* -------------------------------------------------------------
 * Study Mentor - Study Reminders & Alerter Module
 * ------------------------------------------------------------- */

(function() {
    let tickInterval = null;

    document.addEventListener('DOMContentLoaded', () => {
        const form = document.getElementById('reminderForm');
        if (form) {
            form.addEventListener('submit', handleSetReminder);
        }

        // Notification permission request
        const btnPermission = document.getElementById('btnRequestNotificationPermission');
        if (btnPermission) {
            btnPermission.addEventListener('click', requestPushPermission);
            updatePermissionButtonState();
        }

        // Start background alerter ticker
        startAlerterTicker();
        renderReminders();
    });

    // Request desktop push notification permission
    function requestPushPermission() {
        if (!('Notification' in window)) {
            alert('Desktop notifications are not supported by this browser.');
            return;
        }

        Notification.requestPermission().then(permission => {
            updatePermissionButtonState();
            if (permission === 'granted') {
                window.StudyMentorApp.showNotification('Notifications Enabled', 'You will now receive desktop push alerts for scheduled studies.', '🔔');
            }
        });
    }

    function updatePermissionButtonState() {
        const btn = document.getElementById('btnRequestNotificationPermission');
        if (!btn) return;

        if (!('Notification' in window)) {
            btn.textContent = 'Desktop Push Unsupported';
            btn.disabled = true;
            return;
        }

        if (Notification.permission === 'granted') {
            btn.textContent = 'Desktop Notifications Allowed ✅';
            btn.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
            btn.style.borderColor = 'var(--neon-emerald)';
            btn.style.color = '#a7f3d0';
        } else if (Notification.permission === 'denied') {
            btn.textContent = 'Notifications Denied (Reset in Browser)';
            btn.style.backgroundColor = 'rgba(244, 63, 94, 0.1)';
            btn.style.borderColor = 'var(--neon-rose)';
            btn.style.color = '#fecdd3';
        } else {
            btn.textContent = 'Enable Desktop Push Notifications';
        }
    }

    // Schedule new reminder
    function handleSetReminder(e) {
        e.preventDefault();

        const titleInput = document.getElementById('remTitle');
        const timeInput = document.getElementById('remTime');
        const typeSelect = document.getElementById('remType');

        if (!titleInput.value.trim() || !timeInput.value) return;

        const targetTime = new Date(timeInput.value).getTime();
        
        if (targetTime <= Date.now()) {
            alert("Please select a future time for the reminder.");
            return;
        }

        const newReminder = {
            id: 'rem_' + Date.now(),
            title: titleInput.value.trim(),
            time: targetTime,
            type: typeSelect.value
        };

        window.StudyMentorState.reminders.push(newReminder);
        window.StudyMentorApp.saveState();
        
        titleInput.value = '';
        timeInput.value = '';

        renderReminders();
        window.StudyMentorApp.showNotification('Reminder Set', `Alert scheduled for: ${new Date(targetTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, '⏰');
    }

    // Delete scheduled alarm
    function deleteReminder(id) {
        const index = window.StudyMentorState.reminders.findIndex(r => r.id === id);
        if (index > -1) {
            const rem = window.StudyMentorState.reminders[index];
            window.StudyMentorState.reminders.splice(index, 1);
            window.StudyMentorApp.saveState();
            renderReminders();
            window.StudyMentorApp.showNotification('Reminder Removed', `Cancelled: "${rem.title}"`, '🗑️');
        }
    }

    // Render scheduled list
    function renderReminders() {
        const container = document.getElementById('remindersQueue');
        if (!container) return;

        const list = window.StudyMentorState.reminders || [];
        
        // Sort: Chronological order (soonest first)
        list.sort((a, b) => a.time - b.time);

        if (list.length === 0) {
            container.innerHTML = `<p class="empty-state">No scheduled alarms active. Plan one on the left!</p>`;
            return;
        }

        container.innerHTML = list.map(r => {
            const dateObj = new Date(r.time);
            const timeStr = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' @ ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            const methodLabel = r.type === 'push' ? '💻 Desktop Push' : '📱 In-App Visual';

            return `
                <div class="reminder-item">
                    <div class="reminder-left">
                        <span class="reminder-bell">🔔</span>
                        <div class="reminder-details">
                            <span class="reminder-title">${window.StudyMentorApp.escapeHTML(r.title)}</span>
                            <span class="reminder-time">${timeStr}</span>
                            <span class="reminder-method">${methodLabel}</span>
                        </div>
                    </div>
                    <button class="btn-delete-reminder" onclick="window.RemindersModule.delete('${r.id}')" title="Delete Reminder">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                </div>
            `;
        }).join('');
    }

    // Background Alerter Tick Timer (checks every 5 seconds)
    function startAlerterTicker() {
        if (tickInterval) clearInterval(tickInterval);

        tickInterval = setInterval(() => {
            const now = Date.now();
            const list = window.StudyMentorState.reminders || [];
            let firedAny = false;

            // Filter items that need to fire
            const toFire = list.filter(r => r.time <= now);

            toFire.forEach(rem => {
                // Fire alarm
                triggerAlarmAlert(rem);
                
                // Remove from state list
                const index = window.StudyMentorState.reminders.findIndex(r => r.id === rem.id);
                if (index > -1) {
                    window.StudyMentorState.reminders.splice(index, 1);
                    firedAny = true;
                }
            });

            if (firedAny) {
                window.StudyMentorApp.saveState();
                renderReminders();
            }
        }, 5000);
    }

    // Alarm execution handler
    function triggerAlarmAlert(rem) {
        const title = "Study Mentor Alert!";
        const body = `Time for: "${rem.title}"`;
        
        // Play beep sound twice
        window.StudyMentorApp.playBeep();
        setTimeout(() => window.StudyMentorApp.playBeep(), 400);

        // 1. Browser Desktop Notification
        if (rem.type === 'push' && 'Notification' in window && Notification.permission === 'granted') {
            try {
                new Notification(title, {
                    body: body,
                    tag: rem.id
                });
            } catch(e) {
                // Fallback to in-app
                window.StudyMentorApp.showNotification(title, body, '⏰', 8000);
            }
        } else {
            // 2. In-App visual banner fallback
            window.StudyMentorApp.showNotification(title, body, '⏰', 8000);
        }
    }

    // Export globally
    window.RemindersModule = {
        render: renderReminders,
        delete: deleteReminder
    };
})();

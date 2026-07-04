/* -------------------------------------------------------------
 * Study Mentor - Todo & Study Tasks Module
 * ------------------------------------------------------------- */

(function() {
    let currentFilter = 'all';
    
    // Wire up events once loaded
    document.addEventListener('DOMContentLoaded', () => {
        const form = document.getElementById('todoForm');
        if (form) {
            form.addEventListener('submit', handleAddTask);
        }
        
        // Filter tabs binding
        const filters = document.querySelectorAll('.filter-tab');
        filters.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filters.forEach(f => f.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.getAttribute('data-filter');
                renderTasks();
            });
        });
        
        renderTasks();
    });
    
    // Add new task
    function handleAddTask(e) {
        e.preventDefault();
        
        const titleInput = document.getElementById('taskTitle');
        const categorySelect = document.getElementById('taskCategory');
        const prioritySelect = document.getElementById('taskPriority');
        const dateInput = document.getElementById('taskDueDate');
        
        if (!titleInput.value.trim()) return;
        
        const newTask = {
            id: 'task_' + Date.now(),
            title: titleInput.value.trim(),
            category: categorySelect.value,
            priority: prioritySelect.value,
            dueDate: dateInput.value || '',
            completed: false
        };
        
        window.StudyMentorState.tasks.push(newTask);
        window.StudyMentorApp.saveState();
        window.StudyMentorApp.updateDashboard();
        
        // Reset form
        titleInput.value = '';
        categorySelect.value = 'General';
        prioritySelect.value = 'Medium';
        dateInput.value = '';
        
        renderTasks();
        window.StudyMentorApp.showNotification('Task Added', `Scheduled: "${newTask.title}"`, '📅');
    }
    
    // Toggle completion status
    function toggleTask(id) {
        const task = window.StudyMentorState.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            window.StudyMentorApp.saveState();
            window.StudyMentorApp.updateDashboard();
            renderTasks();
            
            if (task.completed) {
                window.StudyMentorApp.showNotification('Task Completed', `Nice work: "${task.title}"`, '🎉');
            }
        }
    }
    
    // Delete task
    function deleteTask(id) {
        const index = window.StudyMentorState.tasks.findIndex(t => t.id === id);
        if (index > -1) {
            const task = window.StudyMentorState.tasks[index];
            window.StudyMentorState.tasks.splice(index, 1);
            window.StudyMentorApp.saveState();
            window.StudyMentorApp.updateDashboard();
            renderTasks();
            window.StudyMentorApp.showNotification('Task Deleted', `Removed: "${task.title}"`, '🗑️');
        }
    }
    
    // Render the task items to page
    function renderTasks() {
        const listDiv = document.getElementById('tasksList');
        if (!listDiv) return;
        
        const tasks = window.StudyMentorState.tasks || [];
        
        // Apply status filtering
        let filtered = tasks;
        if (currentFilter === 'pending') {
            filtered = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filtered = tasks.filter(t => t.completed);
        }
        
        // Sort: High priority first, then date
        filtered.sort((a, b) => {
            const priorityWeight = { 'High': 3, 'Medium': 2, 'Low': 1 };
            if (priorityWeight[b.priority] !== priorityWeight[a.priority]) {
                return priorityWeight[b.priority] - priorityWeight[a.priority];
            }
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
        });
        
        if (filtered.length === 0) {
            listDiv.innerHTML = `<p class="empty-state">No study tasks found under this filter.</p>`;
            return;
        }
        
        listDiv.innerHTML = filtered.map(t => {
            const isCheckedClass = t.completed ? 'checked' : '';
            const isCompletedClass = t.completed ? 'completed' : '';
            
            // Format date nicely
            let dateStr = 'No due date';
            if (t.dueDate) {
                const dateObj = new Date(t.dueDate);
                dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            }
            
            return `
                <div class="task-item ${isCompletedClass}" data-id="${t.id}">
                    <div class="task-checkbox-container">
                        <div class="custom-checkbox ${isCheckedClass}" onclick="window.TodoModule.toggle('${t.id}')">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        <div class="task-info-block">
                            <span class="task-title-text">${window.StudyMentorApp.escapeHTML(t.title)}</span>
                            <div class="task-meta-info">
                                <span class="priority-indicator prio-${t.priority}" title="${t.priority} Priority"></span>
                                <span>${dateStr}</span>
                            </div>
                        </div>
                    </div>
                    <div class="task-actions">
                        <span class="task-tag tag-${t.category}">${t.category}</span>
                        <button class="btn-delete-task" onclick="window.TodoModule.delete('${t.id}')" title="Delete Task">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Export globally
    window.TodoModule = {
        render: renderTasks,
        toggle: toggleTask,
        delete: deleteTask
    };
})();

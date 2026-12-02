
// ==========================================
// TASKFLOW - TASK MANAGEMENT APPLICATION
// ==========================================

// Get HTML elements
const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const taskModal = document.getElementById("taskModal");

const openModalBtn = document.getElementById("openModal");
const closeModalBtn = document.getElementById("closeModal");
const clearCompletedBtn = document.getElementById("clearCompleted");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const taskImportant = document.getElementById("taskImportant");

const searchInput = document.getElementById("searchInput");
const modalHeading = document.getElementById("modalHeading");
const saveBtn = document.getElementById("saveBtn");

// Dashboard elements
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const progress = document.getElementById("progress");
const progressFill = document.getElementById("progressFill");

// ==========================================
// 1. APPLICATION STATE
// ==========================================

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

let currentFilter = "all";
let editingTaskId = null;

// ==========================================
// 2. SAVE TASKS TO LOCAL STORAGE
// ==========================================

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// ==========================================
// 3. OPEN AND CLOSE MODAL
// ==========================================

function openModal() {
    taskForm.reset();

    editingTaskId = null;

    modalHeading.textContent = "Add New Task";
    saveBtn.textContent = "Save Task";

    taskModal.classList.add("show");
}

function closeModal() {
    taskModal.classList.remove("show");
    taskForm.reset();
    editingTaskId = null;
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);

// Close modal when clicking outside
taskModal.addEventListener("click", function (event) {
    if (event.target === taskModal) {
        closeModal();
    }
});

// ==========================================
// 4. CREATE TASK
// ==========================================

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (title === "") {
        alert("Please enter a task name!");
        return;
    }

    if (editingTaskId !== null) {
        updateTask(editingTaskId, {
            title: title,
            description: taskDescription.value.trim(),
            priority: taskPriority.value,
            date: taskDate.value,
            important: taskImportant.checked
        });
    } else {
        const newTask = {
            id: Date.now().toString(),
            title: title,
            description: taskDescription.value.trim(),
            priority: taskPriority.value,
            date: taskDate.value,
            important: taskImportant.checked,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    closeModal();
});

// ==========================================
// 5. READ AND DISPLAY TASKS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

function renderTasks() {
    const searchText = searchInput.value.toLowerCase().trim();

    let filteredTasks = tasks.filter(function (task) {

        // Search by task name or description
        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            task.description.toLowerCase().includes(searchText);

        // Filter by status
        let matchesFilter = true;

        if (currentFilter === "active") {
            matchesFilter = !task.completed;
        } else if (currentFilter === "completed") {
            matchesFilter = task.completed;
        } else if (currentFilter === "important") {
            matchesFilter = task.important;
        }

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found</h3>
                <p>Add a new task to get started!</p>
            </div>
        `;
        updateDashboard();
        return;
    }

    taskList.innerHTML = filteredTasks.map(function (task) {

        const safeTitle = escapeHTML(task.title);
        const safeDescription = escapeHTML(task.description);
        const safePriority = escapeHTML(task.priority);
        const safeDate = escapeHTML(task.date);

        return `
            <div class="task-card ${task.completed ? "completed" : ""}"
                 data-id="${escapeHTML(task.id)}">

                <div class="task-check">
                    <input
                        type="checkbox"
                        class="complete-checkbox"
                        ${task.completed ? "checked" : ""}
                        aria-label="Mark task completed">
                </div>

                <div class="task-details">
                    <h3>${safeTitle}</h3>

                    <p>${safeDescription}</p>

                    <div class="task-meta">
                        <span class="priority ${safePriority.toLowerCase()}">
                            ${safePriority}
                        </span>

                        ${safeDate ? `<span>📅 ${safeDate}</span>` : ""}

                        ${task.important ? "<span>⭐ Important</span>" : ""}
                    </div>
                </div>

                <div class="task-actions">
                    <button class="edit-btn" data-action="edit">
                        Edit
                    </button>

                    <button class="delete-btn" data-action="delete">
                        Delete
                    </button>
                </div>

            </div>
        `;
    }).join("");

    updateDashboard();
}

// ==========================================
// 6. UPDATE TASK
// ==========================================

function updateTask(id, updatedDetails) {
    tasks = tasks.map(function (task) {
        if (task.id === id) {
            return {
                ...task,
                ...updatedDetails
            };
        }

        return task;
    });
}

// ==========================================
// 7. EDIT TASK
// ==========================================

function editTask(id) {
    const task = tasks.find(function (item) {
        return item.id === id;
    });

    if (!task) return;

    editingTaskId = id;

    taskTitle.value = task.title;
    taskDescription.value = task.description;
    taskPriority.value = task.priority;
    taskDate.value = task.date;
    taskImportant.checked = task.important;

    modalHeading.textContent = "Edit Task";
    saveBtn.textContent = "Update Task";

    taskModal.classList.add("show");
}

// ==========================================
// 8. DELETE TASK
// ==========================================

function deleteTask(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });

    saveTasks();
    renderTasks();
}

// ==========================================
// 9. EVENT DELEGATION
// ==========================================

// Handle Edit and Delete buttons
taskList.addEventListener("click", function (event) {

    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const taskCard = actionButton.closest(".task-card");

    if (!taskCard) return;

    const id = taskCard.dataset.id;
    const action = actionButton.dataset.action;

    if (action === "edit") {
        editTask(id);
    }

    if (action === "delete") {
        deleteTask(id);
    }
});

// Handle task completion checkbox
taskList.addEventListener("change", function (event) {

    if (!event.target.classList.contains("complete-checkbox")) {
        return;
    }

    const taskCard = event.target.closest(".task-card");

    if (!taskCard) return;

    const id = taskCard.dataset.id;

    const task = tasks.find(function (item) {
        return item.id === id;
    });

    if (task) {
        task.completed = event.target.checked;
        saveTasks();
        renderTasks();
    }
});

// ==========================================
// 10. FILTER TASKS
// ==========================================

function setFilter(filter) {
    currentFilter = filter;

    document.querySelectorAll(".filter-btn").forEach(function (button) {
        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );
    });

    document.querySelectorAll(".nav-btn").forEach(function (button) {
        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );
    });

    renderTasks();
}

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(function (button) {
    button.addEventListener("click", function () {
        setFilter(button.dataset.filter);
    });
});

// Sidebar navigation
document.querySelectorAll(".nav-btn").forEach(function (button) {
    button.addEventListener("click", function () {
        setFilter(button.dataset.filter);
    });
});

// ==========================================
// 11. SEARCH TASKS
// ==========================================

searchInput.addEventListener("input", function () {
    renderTasks();
});

// ==========================================
// 12. CLEAR COMPLETED TASKS
// ==========================================

clearCompletedBtn.addEventListener("click", function () {

    const completedCount = tasks.filter(function (task) {
        return task.completed;
    }).length;

    if (completedCount === 0) {
        alert("There are no completed tasks!");
        return;
    }

    const confirmClear = confirm(
        "Are you sure you want to clear all completed tasks?"
    );

    if (!confirmClear) return;

    tasks = tasks.filter(function (task) {
        return !task.completed;
    });

    saveTasks();
    renderTasks();
});

// ==========================================
// 13. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
    progress.textContent = percentage + "%";

    progressFill.style.width = percentage + "%";
}

// ==========================================
// 14. INITIALIZE APPLICATION
// ==========================================

renderTasks();


// ---------------- Helpers ----------------
function getLS(key, def = []) { return JSON.parse(localStorage.getItem(key) || JSON.stringify(def)); }
function setLS(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

// ---------------- Initialize default admin ----------------
let users = getLS('users');
if(users.length === 0){
    users = [{ user: 'admin', pass: 'admin123', role: 'admin', tasks: [] }];
    setLS('users', users);
}

// ---------------- Auth ----------------
/*function register() {
    let u = document.getElementById('regUser').value.trim(),
        p = document.getElementById('regPass').value.trim();
    if (!u || !p) return alert('Enter username and password');

    let users = getLS('users');
    if (users.find(x => x.user === u)) return alert('User already exists');

    users.push({ user: u, pass: p, role: u.toLowerCase() === 'admin' ? 'user' : 'user', tasks: [] });
    setLS('users', users);
    alert('Registration successful! Login now.');
    window.location = 'index.html';
}*/

function register() {
    let u = document.getElementById('regUser').value.trim(),
        p = document.getElementById('regPass').value.trim(),
        // Get the selected role value
        r = document.getElementById('regRole').value; 
        
    if (!u || !p) return alert('Enter username and password');

    let users = getLS('users');
    if (users.find(x => x.user === u)) return alert('User already exists');

    // Use the selected role (r) for the new user
    // NOTE: For security, you might want to hardcode 'user' here instead of 'r'
    users.push({ user: u, pass: p, role: r, tasks: [] }); 
    
    setLS('users', users);
    alert('Registration successful! Login now.');
    window.location = './index.html';
}

function login() {
    let u = document.getElementById('loginUser').value.trim(),
        p = document.getElementById('loginPass').value.trim();
    let users = getLS('users');

    let user = users.find(x => x.user === u && x.pass === p);
    if (!user) return alert('Invalid username or password');

    localStorage.setItem('currentUser', u);
    window.location = (user.role === 'admin' || u === 'admin') ? './admin.html' : './dashboard.html';
}

function logout() { 
    localStorage.removeItem('currentUser'); 
    window.location = './index.html'; 
}

// ---------------- Dark Mode ----------------
function toggleDarkMode() { document.body.classList.toggle('dark'); }

// ---------------- User Tasks ----------------
function addTask() {
    const title = document.getElementById('taskInput').value.trim();
    const date = document.getElementById('taskDate').value;
    const note = document.getElementById('taskNote').value.trim();
    const priority = document.getElementById('taskPriority').value;
    if (!title) return alert('Task title required');

    let users = getLS('users');
    let currentUser = users.find(u => u.user === localStorage.getItem('currentUser'));
    currentUser.tasks.push({ title, date, note, priority, done: false });
    setLS('users', users);

    document.getElementById('taskInput').value = '';
    document.getElementById('taskDate').value = '';
    document.getElementById('taskNote').value = '';
    renderTasks();
}

function toggleTask(index) {
    let users = getLS('users');
    let u = users.find(x => x.user === localStorage.getItem('currentUser'));
    u.tasks[index].done = !u.tasks[index].done;
    setLS('users', users);
    renderTasks();
}

function deleteTask(index) {
    let users = getLS('users');
    let u = users.find(x => x.user === localStorage.getItem('currentUser'));
    u.tasks.splice(index, 1);
    setLS('users', users);
    renderTasks();
}

function editTask(index) {
    let users = getLS('users');
    let u = users.find(x => x.user === localStorage.getItem('currentUser'));
    let t = u.tasks[index];

    let newTitle = prompt('Edit title', t.title);
    if (newTitle !== null && newTitle.trim() !== '') t.title = newTitle;

    let newNote = prompt('Edit note', t.note);
    if (newNote !== null) t.note = newNote;

    let newDate = prompt('Edit due date', t.date);
    if (newDate !== null) t.date = newDate;

    let newPriority = prompt('Edit priority (low/medium/high)', t.priority);
    if (newPriority !== null && ['low','medium','high'].includes(newPriority.toLowerCase()))
        t.priority = newPriority.toLowerCase();

    setLS('users', users);
    renderTasks();
}

function renderTasks() {
    const list = document.getElementById('taskList');
    if (!list) return;

    let users = getLS('users');
    let u = users.find(x => x.user === localStorage.getItem('currentUser'));

    list.innerHTML = '';
    if (!u.tasks.length) {
        list.innerHTML = `<div class="col-12"><p class="text-center">No tasks yet</p></div>`;
        updateProgress(0, 0);
        return;
    }

    let doneCount = 0;
    u.tasks.forEach((task, i) => {
        if (task.done) doneCount++;

        const col = document.createElement('div');
        col.className = 'col-md-4 mb-3';

        const card = document.createElement('div');
        card.className = `card task-card ${task.done ? 'completed' : ''} position-relative h-100`;
        card.innerHTML = `
            <span class="badge position-absolute top-0 end-0 m-2 badge-${task.priority} text-uppercase">${task.priority}</span>
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${task.title}</h5>
                <p class="card-text flex-grow-1">${task.note || ''}</p>
                <p class="text-muted small">Due: ${task.date || 'N/A'}</p>
                <div class="progress mb-2">
                    <div class="progress-bar" style="width:${task.done?100:0}%; transition: width 0.5s;"></div>
                </div>
                <div class="d-flex gap-2 mt-auto">
                    <button class="btn btn-success btn-sm flex-fill" onclick="toggleTask(${i})">${task.done?'Undo':'Done'}</button>
                    <button class="btn btn-warning btn-sm flex-fill" onclick="editTask(${i})">Edit</button>
                    <button class="btn btn-danger btn-sm flex-fill" onclick="deleteTask(${i})">Delete</button>
                </div>
            </div>
        `;
        col.appendChild(card);
        list.appendChild(col);
    });

    updateProgress(doneCount, u.tasks.length);
}

function updateProgress(done, total) {
    const bar = document.getElementById('progressBar');
    if (!bar) return;
    let pct = total ? Math.round((done / total) * 100) : 0;
    bar.style.width = pct + '%';
    bar.textContent = pct + '%';
    bar.style.backgroundColor = pct < 40 ? 'red' : pct < 80 ? 'orange' : 'green';
}

// ---------------- Admin Dashboard ----------------
function renderAdmin() {
    let users = getLS('users');
    document.getElementById('totalUsers').textContent = users.length;
    let allTasks = users.flatMap(u => u.tasks || []);
    document.getElementById('totalTasks').textContent = allTasks.length;
    let completed = allTasks.filter(t => t.done).length;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = allTasks.length - completed;

    if (window.pieChartInstance) window.pieChartInstance.destroy();

    const pieCtx = document.getElementById('pieChart')?.getContext('2d');
    if(pieCtx){
        window.pieChartInstance = new Chart(pieCtx, {
            type: 'pie',
            data: {
                labels: ['Completed', 'Pending'],
                datasets: [{ data: [completed, allTasks.length - completed], backgroundColor: ['#28a745', '#dc3545'] }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    const userList = document.getElementById('adminUsers');
    if (!userList) return;
    userList.innerHTML = '';
    users.forEach((u, idx) => {
        if (u.role === 'admin') return;
        let li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.textContent = u.user;

        let btn = document.createElement('button');
        btn.className = 'btn btn-danger btn-sm';
        btn.textContent = 'Remove';
        btn.onclick = () => {
            users.splice(idx, 1);
            setLS('users', users);
            renderAdmin();
        };
        li.appendChild(btn);
        userList.appendChild(li);
    });
}

// ---------------- On Load ----------------
document.addEventListener("DOMContentLoaded", () => {

    // Login page
    if (document.getElementById('loginUser')) {
        const loginBtn = document.querySelector('button[onclick="login()"]');
        if (loginBtn) loginBtn.addEventListener('click', login);
    }

    // Register page
    if (document.getElementById('regUser')) {
        const regBtn = document.querySelector('button[onclick="register()"]');
        if (regBtn) regBtn.addEventListener('click', register);
    }

    // Dashboard page
    if (document.getElementById('taskList')) {
        renderTasks();
        const addBtn = document.getElementById('addBtn');
        if(addBtn) addBtn.addEventListener('click', addTask);
    }

    // Admin page
    if (document.getElementById('totalUsers')) {
        renderAdmin();
    }

});

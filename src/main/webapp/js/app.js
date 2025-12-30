const API_BASE = '/shift-manager'; // Context path, adjust if deployed differently

// Helper: Show Notification
function showNotification(message, type = 'success') {
    const notif = document.getElementById('notification');
    notif.textContent = message;
    notif.style.borderColor = type === 'error' ? 'var(--danger)' : 'var(--success)';
    notif.classList.add('show');
    setTimeout(() => {
        notif.classList.remove('show');
    }, 5000);
}

// Helper: Format Date
function formatDate(dateString) {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Helper: Check Protocol
function checkProtocol() {
    if (window.location.protocol === 'file:') {
        showNotification('Error: You are running this file directly. Please deploy to a server (Tomcat) and access via HTTP.', 'error');
        return false;
    }
    return true;
}

// Auth Check
async function checkAuth() {
    if (!checkProtocol()) return;
    try {
        const res = await fetch('auth/me');
        if (res.ok) {
            const user = await res.json();
            if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/')) {
                window.location.href = 'dashboard.html';
            } else {
                setupDashboard(user);
            }
        } else {
            if (window.location.pathname.endsWith('dashboard.html')) {
                window.location.href = 'index.html';
            }
        }
    } catch (e) {
        console.error("Auth check failed", e);
        // Don't show notification here to avoid annoyance on load if just not logged in
    }
}

// Login Logic
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!checkProtocol()) return;
        
        const formData = new FormData(loginForm);
        const data = Object.fromEntries(formData.entries());
        
        try {
            const res = await fetch('auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                const result = await res.json();
                window.location.href = 'dashboard.html';
            } else {
                // Try to parse error message, fallback to status text
                let msg = 'Login failed';
                try {
                    const err = await res.json();
                    msg = err.message || msg;
                } catch (parseErr) {}
                showNotification(msg, 'error');
            }
        } catch (e) {
            console.error(e);
            showNotification('Network error: Is the server running? ' + e.message, 'error');
        }
    });
}

// Register Logic
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!checkProtocol()) return;

        const formData = new FormData(registerForm);
        const data = Object.fromEntries(formData.entries());
        
        try {
            const res = await fetch('auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                showNotification('Registration successful! Please login.');
                toggleForms(); // Switch back to login
            } else {
                let msg = 'Registration failed';
                try {
                    const err = await res.json();
                    msg = err.message || msg;
                } catch (parseErr) {}
                showNotification(msg, 'error');
            }
        } catch (e) {
            console.error(e);
            showNotification('Network error: ' + e.message, 'error');
        }
    });
}

// Toggle Login/Register
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');
if (showRegister && showLogin) {
    function toggleForms() {
        const loginCard = document.querySelector('.card.glass'); // First card
        const registerCard = document.getElementById('registerCard');
        if (loginCard.style.display === 'none') {
            loginCard.style.display = 'block';
            registerCard.style.display = 'none';
        } else {
            loginCard.style.display = 'none';
            registerCard.style.display = 'block';
        }
    }
    showRegister.addEventListener('click', (e) => { e.preventDefault(); toggleForms(); });
    showLogin.addEventListener('click', (e) => { e.preventDefault(); toggleForms(); });
}

// Dashboard Logic
function setupDashboard(user) {
    document.getElementById('userDisplay').textContent = `Welcome, ${user.fullName} (${user.role})`;
    
    if (user.role === 'ADMIN') {
        document.getElementById('addShiftBtn').style.display = 'block';
        loadUsers();
    }

    document.getElementById('logoutBtn').addEventListener('click', async () => {
        await fetch('auth/logout', { method: 'POST' });
        window.location.href = 'index.html';
    });
}

async function loadShifts() {
    const grid = document.getElementById('shiftsGrid');
    try {
        const res = await fetch('shifts');
        if (res.ok) {
            const shifts = await res.json();
            grid.innerHTML = shifts.length ? '' : '<p style="color: var(--text-muted)">No upcoming shifts found.</p>';
            
            shifts.forEach(shift => {
                const card = document.createElement('div');
                card.className = 'card glass shift-card';
                card.innerHTML = `
                    <div class="shift-time">
                        ${formatDate(shift.startTime)} - <br>
                        ${formatDate(shift.endTime)}
                    </div>
                    <div class="shift-user">Assigned to: ${shift.userName || 'Unknown'}</div>
                    <div class="shift-desc">${shift.description || 'No description'}</div>
                `;
                grid.appendChild(card);
            });
        } else {
            grid.innerHTML = '<p style="color: var(--danger)">Failed to load shifts. Server returned ' + res.status + '</p>';
        }
    } catch (e) {
        grid.innerHTML = '<p style="color: var(--danger)">Network error loading shifts.</p>';
    }
}

async function loadUsers() {
    const select = document.getElementById('shiftUser');
    try {
        const res = await fetch('users');
        if (res.ok) {
            const users = await res.json();
            users.forEach(u => {
                const opt = document.createElement('option');
                opt.value = u.id;
                opt.textContent = `${u.fullName} (${u.username})`;
                select.appendChild(opt);
            });
        }
    } catch (e) {
        console.error("Failed to load users", e);
    }
}

// Modal Logic
const modal = document.getElementById('addShiftModal');
const addShiftBtn = document.getElementById('addShiftBtn');
const closeModal = document.getElementById('closeModal');

if (addShiftBtn) {
    addShiftBtn.addEventListener('click', () => modal.classList.add('active'));
    closeModal.addEventListener('click', () => modal.classList.remove('active'));
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    // Add Shift Submit
    document.getElementById('addShiftForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        // Fix date format for MySQL (replace T with space)
        data.startTime = data.startTime.replace('T', ' ') + ':00';
        data.endTime = data.endTime.replace('T', ' ') + ':00';

        try {
            const res = await fetch('shifts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                showNotification('Shift assigned successfully');
                modal.classList.remove('active');
                e.target.reset();
                loadShifts();
            } else {
                let msg = 'Failed to assign shift';
                try {
                    const err = await res.json();
                    msg = err.message || msg;
                } catch (parseErr) {}
                showNotification(msg, 'error');
            }
        } catch (e) {
            showNotification('Network error: ' + e.message, 'error');
        }
    });
}

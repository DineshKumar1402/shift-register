const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = 8080;

// Database Connection
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'Dk143A@@', // User needs to set this
    database: 'shift_manager_db',
    dateStrings: true
};

let pool;

async function initDB() {
    try {
        // Create connection without database selected first to ensure DB exists
        const connection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password
        });
        
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
        await connection.end();

        // Now connect to the pool
        pool = mysql.createPool(dbConfig);
        console.log('Connected to MySQL');

        // Create Tables
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role ENUM('ADMIN', 'EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
                full_name VARCHAR(100)
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS shifts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                start_time DATETIME NOT NULL,
                end_time DATETIME NOT NULL,
                description VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // Check if admin exists
        const [users] = await pool.query('SELECT * FROM users WHERE username = "admin"');
        if (users.length === 0) {
            console.log('Seeding default users...');
            await pool.query(`INSERT INTO users (username, password, role, full_name) VALUES ('admin', 'admin123', 'ADMIN', 'System Admin')`);
            await pool.query(`INSERT INTO users (username, password, role, full_name) VALUES ('employee', 'emp123', 'EMPLOYEE', 'John Doe')`);
        }

    } catch (err) {
        console.error('Database initialization failed:', err.message);
    }
}

initDB();

// Middleware
app.use(bodyParser.json());
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// Serve Static Files (Frontend)
app.use('/shift-manager', express.static(path.join(__dirname, 'src/main/webapp')));

// API Routes
const api = express.Router();

// Auth: Login
api.post('/auth/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE username = ? AND password = ?',
            [username, password]
        );
        if (rows.length > 0) {
            const user = rows[0];
            req.session.user = user;
            res.json({ status: 'success', user });
        } else {
            res.status(401).json({ status: 'error', message: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

// Auth: Register
api.post('/auth/register', async (req, res) => {
    const { username, password, fullName } = req.body;
    const role = 'EMPLOYEE'; // Default
    try {
        await pool.execute(
            'INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)',
            [username, password, role, fullName]
        );
        res.json({ status: 'success', message: 'User registered' });
    } catch (err) {
        res.status(400).json({ status: 'error', message: 'Registration failed: ' + err.message });
    }
});

// Auth: Logout
api.post('/auth/logout', (req, res) => {
    req.session.destroy();
    res.json({ status: 'success', message: 'Logged out' });
});

// Auth: Me
api.get('/auth/me', (req, res) => {
    if (req.session.user) {
        res.json(req.session.user);
    } else {
        res.status(401).json({ status: 'error', message: 'Not logged in' });
    }
});

// Shifts: Get All (or by user)
api.get('/shifts', async (req, res) => {
    if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
    
    const user = req.session.user;
    let sql = 'SELECT s.*, u.full_name FROM shifts s JOIN users u ON s.user_id = u.id';
    let params = [];

    if (user.role !== 'ADMIN') {
        sql += ' WHERE s.user_id = ?';
        params.push(user.id);
    }
    sql += ' ORDER BY s.start_time ASC';

    try {
        const [rows] = await pool.execute(sql, params);
        // Map to match Java model if needed, but JS is flexible
        const shifts = rows.map(r => ({
            id: r.id,
            userId: r.user_id,
            startTime: r.start_time,
            endTime: r.end_time,
            description: r.description,
            userName: r.full_name
        }));
        res.json(shifts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Shifts: Create
api.post('/shifts', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Forbidden' });
    }

    const { userId, startTime, endTime, description } = req.body;
    try {
        await pool.execute(
            'INSERT INTO shifts (user_id, start_time, end_time, description) VALUES (?, ?, ?, ?)',
            [userId, startTime, endTime, description]
        );
        res.json({ status: 'success', message: 'Shift created' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Users: List
api.get('/users', async (req, res) => {
    if (!req.session.user) return res.status(401).json({ message: 'Unauthorized' });
    
    try {
        const [rows] = await pool.execute('SELECT id, username, full_name, role FROM users');
        res.json(rows.map(r => ({
            id: r.id,
            username: r.username,
            fullName: r.full_name,
            role: r.role
        })));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Mount API
app.use('/shift-manager', api);

// Redirect root to app
app.get('/', (req, res) => res.redirect('/shift-manager/index.html'));

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/shift-manager`);
    console.log('Note: Ensure MySQL is running and password is correct in server.js');
});

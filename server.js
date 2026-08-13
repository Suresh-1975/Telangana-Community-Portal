//Express Server with pg and JWT
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const app = express();
app.use(express.json());
app.use(cors());

// Serve static frontend files
app.use(express.static(path.join(__dirname)));
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'telangana_secure_key_2026';
// Connect to Supabase / PostgreSQL Database
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});
// Middleware for JWT Authentication
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied' });
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};
// API Route: User Signup
app.post('/api/auth/signup', async (req, res) => 
{
    const { fullName, email, password, religion, community, district } = req.body;
    try 
    {
        const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) return res.status(400).json(
        { 
            error: 'Email already
            registered'
        }
    );
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
        'INSERT INTO users (full_name, email, password_hash, religion, community, district)
        VALUES ($1, $2, $3, $4, $5, $6)',
        [fullName, email, hashedPassword, religion, community, district]
    );
    res.status(201).json(
    {
        message: 'Registration successful!' 
    }
);
} catch (err) {
    res.status(500).json({ error: err.message });
}
});// 1. SIGNUP / SUBSCRIBE
app.post('/api/auth/signup', async (req, res) => {
    const { fullName, email, password, religion, community, district } = req.body;
    if (!fullName || !email || !password) {
        return res.status(400).json({ error: 'Please fill all required fields' });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ error: 'Member already registered with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: users.length + 1,
        fullName,
        email,
        password: hashedPassword,
        religion,
        community,
        district,
        subscriptionStatus: 'active',
        createdAt: new Date()
    };

    users.push(newUser);
    res.status(201).json({ message: 'Community membership registered successfully!' });
});

// 2. LOGIN
// API Route: User Login
app.post('/api/auth/login', async (req, res) =>
{
    try 
    {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(400).json(
        { 
            error: 'User not found' 
        }
    );
        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(400).json({ error: 'Invalid password' });
        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '12h' });
        res.json({ token, message: 'Welcome to Telangana Community Portal' });
    } 
    catch (err)
    {
        res.status(500).json({ error: err.message });
    }
});

// 3. MEMBER PROFILE
app.get('/api/member/profile', authenticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'Member not found' });

    const { password, ...profileData } = user;
    res.json(profileData);
});

// 4. CHANGE PASSWORD
app.post('/api/member/change-password', authenticateToken, async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const user = users.find(u => u.id === req.user.id);

    const validPassword = await bcrypt.compare(oldPassword, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Current password incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    res.json({ message: 'Password updated successfully' });
});

// 5. BUY / SELL MARKETPLACE - ADD PRODUCT
app.post('/api/products/add', authenticateToken, (req, res) => {
    const { title, category, description, price } = req.body;
    const newProduct = {
        id: products.length + 1,
        sellerId: req.user.id,
        title,
        category,
        description,
        price: parseFloat(price),
        status: 'available',
        createdAt: new Date()
    };
    products.push(newProduct);
    res.status(201).json({ message: 'Authentic Telangana product listed successfully!' });
});

// 6. BUY / SELL MARKETPLACE - LIST PRODUCTS
app.get('/api/products', (req, res) => {
    res.json(products);
});

app.listen(5000, () => console.log('Telangana Community Portal backend running on port 5000'));

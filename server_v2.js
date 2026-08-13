const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname)));

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'telangana_secure_key_2026';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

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

// 1. COMMUNITY PEOPLE DIRECTORY SEARCH API
app.get('/api/members/search', async (req, res) => {
    const { surname, place, caste, religion, gotra, sect, district } = req.query;
    
    let queryText = `SELECT id, full_name, surname, religion, caste, gotra, sub_clan, sect, native_place, district FROM users WHERE 1=1`;
    let queryParams = [];

    if (surname) { queryParams.push(`%${surname}%`); queryText += ` AND surname ILIKE $${queryParams.length}`; }
    if (place) { queryParams.push(`%${place}%`); queryText += ` AND native_place ILIKE $${queryParams.length}`; }
    if (caste) { queryParams.push(`%${caste}%`); queryText += ` AND caste ILIKE $${queryParams.length}`; }
    if (religion) { queryParams.push(`%${religion}%`); queryText += ` AND religion ILIKE $${queryParams.length}`; }
    if (gotra) { queryParams.push(`%${gotra}%`); queryText += ` AND gotra ILIKE $${queryParams.length}`; }
    if (sect) { queryParams.push(`%${sect}%`); queryText += ` AND sect ILIKE $${queryParams.length}`; }
    if (district) { queryParams.push(`%${district}%`); queryText += ` AND district ILIKE $${queryParams.length}`; }

    try {
        const result = await pool.query(queryText, queryParams);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. FAMILY TREE API - ADD & GET NODES
app.post('/api/family-tree/add', authenticateToken, async (req, res) => {
    const { memberName, surname, relationship, parentNodeId, birthYear, nativePlace } = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO family_members (user_id, member_name, surname, relationship, parent_node_id, birth_year, native_place)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [req.user.id, memberName, surname, relationship, parentNodeId || null, birthYear || null, nativePlace]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/family-tree', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM family_members WHERE user_id = $1 ORDER BY id ASC`, [req.user.id]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. TRADITIONAL KNOWLEDGE BASE API
app.get('/api/knowledge-base', async (req, res) => {
    const { category, search } = req.query;
    let queryText = `SELECT * FROM knowledge_base WHERE 1=1`;
    let queryParams = [];

    if (category) { queryParams.push(category); queryText += ` AND category = $${queryParams.length}`; }
    if (search) { queryParams.push(`%${search}%`); queryText += ` AND (title ILIKE $${queryParams.length} OR description ILIKE $${queryParams.length})`; }

    try {
        const result = await pool.query(queryText, queryParams);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. PRIEST & TRADITIONAL SERVICES DIRECTORY API
app.get('/api/priest-services', async (req, res) => {
    const { district, category } = req.query;
    let queryText = `SELECT cs.*, u.full_name as provider_name FROM community_services cs JOIN users u ON cs.provider_id = u.id WHERE 1=1`;
    let queryParams = [];

    if (district) { queryParams.push(`%${district}%`); queryText += ` AND cs.district ILIKE $${queryParams.length}`; }
    if (category) { queryParams.push(category); queryText += ` AND cs.category = $${queryParams.length}`; }

    try {
        const result = await pool.query(queryText, queryParams);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => console.log(`Telangana Community Server v2 running on port ${PORT}`));

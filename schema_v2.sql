-- 1. EXTENDED MEMBERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL, -- Inti Peru / Family Name
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    religion VARCHAR(50) NOT NULL,
    caste VARCHAR(100) NOT NULL,
    gotra VARCHAR(100), -- E.g., Bukya, Banoth, Vadtya, Bharadwaj, etc.
    sub_clan VARCHAR(100), -- Specific clan/lineage
    sect VARCHAR(100),
    native_place VARCHAR(150), -- Village / Tanda / Town
    district VARCHAR(100) NOT NULL,
    is_priest_or_expert BOOLEAN DEFAULT FALSE, -- Flag for traditional service providers
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. FAMILY TREE RELATIONSHIPS TABLE
CREATE TABLE IF NOT EXISTS family_members (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE, -- Owner of the tree
    member_name VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL,
    relationship VARCHAR(50) NOT NULL, -- Father, Mother, Spouse, Son, Daughter, Ancestor
    parent_node_id INT REFERENCES family_members(id) ON DELETE SET NULL, -- Self-referencing node for generations
    birth_year INT,
    native_place VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TRADITIONAL KNOWLEDGE BASE & PRACTICES TABLE
CREATE TABLE IF NOT EXISTS knowledge_base (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL, -- Rituals, Festivals, Gotra Marriage Rules, Heritage History
    caste_or_community VARCHAR(100),
    description TEXT NOT NULL,
    submitted_by INT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. COMMUNITY PRIESTS & SACRED SERVICES TABLE
CREATE TABLE IF NOT EXISTS community_services (
    id SERIAL PRIMARY KEY,
    provider_id INT REFERENCES users(id) ON DELETE CASCADE,
    service_name VARCHAR(150) NOT NULL, -- E.g., Marriage Rituals, Dhadi Bhaat Genealogy Verification, Pujas
    category VARCHAR(100) NOT NULL, -- Priest / Dhadi / Guru / Cultural Performance
    experience_years INT,
    contact_phone VARCHAR(20),
    district VARCHAR(100),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

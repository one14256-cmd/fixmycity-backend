-- database/schema.sql
-- Fix My City Database Schema for MySQL

USE fixmycity_new;  -- دې ډیټابیس ته لاړ شه

-- -------------------- د کارونکو جدول --------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,        -- د کارونکي ID (خپل کار)
    name VARCHAR(100) NOT NULL,               -- نوم (خالي نه شي کېدی)
    email VARCHAR(100) UNIQUE NOT NULL,       -- برېښنالیک (ځانګړی)
    password_hash TEXT NOT NULL,              -- کوډ شوی پاسورډ
    role VARCHAR(20) DEFAULT 'citizen',       -- رول: citizen / admin / super_admin
    is_verified BOOLEAN DEFAULT FALSE,        -- برېښنالیک تایید شوی؟
    verification_code VARCHAR(6),             -- د تایید 6 عددي کوډ
    reset_token TEXT,                         -- د هیر شوي رمز توکن
    reset_expires TIMESTAMP NULL,             -- د توکن پای نیټه
    profile_info TEXT,                        -- اضافي معلومات (زما په اړه)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- د جوړیدو وخت
);

-- -------------------- د کټګوریو جدول --------------------
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,        -- د کټګورۍ ID
    name VARCHAR(50) NOT NULL                 -- نوم (لکه Potholes)
);

-- 7 لومړنۍ کټګورۍ دننه کړئ
INSERT INTO categories (name) VALUES 
('Potholes'), ('Streetlights'), ('Trash & Dumping'), 
('Graffiti'), ('Water Canal'), ('Break Road'), ('Sidewalks')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- -------------------- د راپورونو جدول --------------------
CREATE TABLE IF NOT EXISTS issues (
    id INT AUTO_INCREMENT PRIMARY KEY,        -- د راپور ID
    user_id INT NOT NULL,                     -- د راپور جوړونکی
    category_id INT,                          -- کټګوري (اختیاري)
    title VARCHAR(200) NOT NULL,              -- سرلیک
    description TEXT,                         -- تفصیل
    location_name VARCHAR(255),               -- د ځای نوم (متن)
    latitude DECIMAL(10,8),                   -- عرض البلد (GPS)
    longitude DECIMAL(11,8),                  -- طول البلد (GPS)
    media_urls JSON,                          -- د انځورونو/ویډیوګانو پتې
    status VARCHAR(20) DEFAULT 'pending',     -- وضعیت: pending/in_progress/fixed
    assigned_to INT,                          -- مسئول اډمین
    admin_note TEXT,                          -- د اډمین خصوصي نوټ
    public_resolution_comment TEXT,           -- عامه تبصره
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- د جوړیدو وخت
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP, -- د تازه کیدو وخت
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,    -- که کارونکی ډیلیټ شي، راپورونه یې هم ډیلیټ شي
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL  -- که کټګوري ډیلیټ شي، دا ستنه NULL شي
);

-- -------------------- د وضعیت تاریخچه جدول --------------------
CREATE TABLE IF NOT EXISTS status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,        -- تاریخچه ID
    issue_id INT NOT NULL,                    -- د راپور ID
    old_status VARCHAR(20),                   -- زوړ وضعیت
    new_status VARCHAR(20),                   -- نوی وضعیت
    changed_by INT,                           -- چا بدل کړی
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- د بدلون وخت
    FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE,   -- که راپور ډیلیټ شي، تاریخچه یې هم ډیلیټ شي
    FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL  -- که کارونکی ډیلیټ شي، دا ستنه NULL شي
);

-- -------------------- د خبرتیاوو جدول --------------------
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,        -- خبرتیا ID
    user_id INT NOT NULL,                     -- د چا لپاره خبرتیا
    issue_id INT,                             -- مربوط راپور (اختیاري)
    title VARCHAR(255),                       -- سرلیک
    message TEXT,                             -- متن
    is_read BOOLEAN DEFAULT FALSE,            -- لوستل شوی؟
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- د جوړیدو وخت
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,   -- که کارونکی ډیلیټ شي، خبرتیاوې یې هم ډیلیټ شي
    FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE SET NULL -- که راپور ډیلیټ شي، دا ستنه NULL شي
);
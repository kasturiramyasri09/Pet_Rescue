-- Create database if not exists
CREATE DATABASE IF NOT EXISTS pet_rescue_portal;
USE pet_rescue_portal;

-- USERS TABLE

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    age INT,
    address VARCHAR(255),
    pincode VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ADMINS TABLE
CREATE TABLE IF NOT EXISTS admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PETS TABLE
CREATE TABLE IF NOT EXISTS pets (
    pet_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    species VARCHAR(50) NOT NULL,
    breed VARCHAR(100),
    age INT,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    description TEXT,
    status ENUM('Available', 'Adopted', 'In Process') DEFAULT 'Available',
    image_url VARCHAR(255),
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL
);

-- ADOPTION REQUESTS TABLE
CREATE TABLE IF NOT EXISTS adoption_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    pet_id INT NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (pet_id) REFERENCES pets(pet_id) ON DELETE CASCADE
);

-- VOLUNTEERS TABLE
CREATE TABLE IF NOT EXISTS volunteers (
    volunteer_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    skills TEXT,
    availability TEXT,
    status ENUM('Active', 'Inactive', 'On Leave') DEFAULT 'Active',
    join_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);


-- Insert default admin (password: admin123)
INSERT INTO admins (name, email, password) 
VALUES ('Ramya', 'Ramyasri@gmail.com', '$2a$10$8K1p/a8d1F5K7hJ5K8z8Ae3Lk5N8Qm0vQ2X4z1Y3x5Z2V7bN1pOqR')
ON DUPLICATE KEY UPDATE name = 'Admin';


--reports table updated--
DROP TABLE IF EXISTS reports;

CREATE TABLE IF NOT EXISTS reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,

    -- USER WHO REPORTED
    reporter_id INT NOT NULL,

    -- LOST / FOUND / ABANDONED TYPE
    report_type ENUM('Lost','Found') NOT NULL,

    -- PET DETAILS
    pet_name VARCHAR(100),
    species VARCHAR(50),
    breed VARCHAR(100),
    color VARCHAR(100),
    age VARCHAR(50),
    gender ENUM('Male','Female','Unknown'),

    -- REPORT DETAILS
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    location VARCHAR(255) NOT NULL,
    report_date DATETIME NOT NULL,

    -- USER CONTACT DETAILS
    contact_name VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    contact_email VARCHAR(150),

    -- ADMIN WORKFLOW
    status ENUM(
        'Pending',
        'Approved',
        'Rejected',
        'In Progress',
        'Assigned to Shelter',
        'Resolved'
    ) DEFAULT 'Pending',

    admin_id INT,
    admin_notes TEXT,

    -- SHELTER WORKFLOW (FOUND PETS)
    shelter_id INT,
    shelter_assigned_at DATETIME,

    -- VOLUNTEER WORKFLOW (RESCUE OPERATIONS)
    volunteer_id INT,
    rescue_started_at DATETIME,
    rescue_completed_at DATETIME,

    -- TIMESTAMPS
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- FOREIGN KEYS
    FOREIGN KEY (reporter_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES admins(admin_id) ON DELETE SET NULL,
    FOREIGN KEY (volunteer_id) REFERENCES volunteers(volunteer_id) ON DELETE SET NULL
);

---shelter table---

CREATE TABLE IF NOT EXISTS shelters (
    shelter_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(20) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    capacity INT,
    current_occupancy INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
--logs table--
CREATE TABLE IF NOT EXISTS logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    admin_id INT,
    action_type VARCHAR(100) NOT NULL,     -- (created, updated, deleted, approved, rejected…)
    table_name VARCHAR(100) NOT NULL,      -- which table affected
    record_id INT,                         -- record affected
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (admin_id) REFERENCES admins(admin_id) ON DELETE SET NULL
);
--reports_status_history__
CREATE TABLE IF NOT EXISTS report_status_history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    report_id INT NOT NULL,
    status VARCHAR(50) NOT NULL,
    changed_by INT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES admins(admin_id) ON DELETE SET NULL
);
-- ================================
-- CLAIM REQUESTS TABLE
-- ================================
CREATE TABLE IF NOT EXISTS claim_requests (
  claim_id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  claimant_id INT NOT NULL,
  claim_type ENUM('LOST','FOUND') NOT NULL,
  status ENUM('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  claimant_notes TEXT,
  admin_notes TEXT,
  reviewed_by INT,
  chat_room_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_claim_report
    FOREIGN KEY (report_id) REFERENCES reports(report_id),

  CONSTRAINT fk_claim_claimant
    FOREIGN KEY (claimant_id) REFERENCES users(user_id),

  CONSTRAINT fk_claim_reviewer
    FOREIGN KEY (reviewed_by) REFERENCES users(user_id)
);

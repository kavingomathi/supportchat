-- ============================================================
--  Chatbot Application Database Script
--  Database: chatbot_db
--  Run this in phpMyAdmin or MySQL CLI
-- ============================================================

CREATE DATABASE IF NOT EXISTS chatbot_db;
USE chatbot_db;

-- ============================================================
--  TABLE: users  (Login Authentication)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,   -- bcrypt hashed
    full_name   VARCHAR(100) NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  TABLE: questions  (Predefined chatbot Q&A)
-- ============================================================
CREATE TABLE IF NOT EXISTS questions (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    question     VARCHAR(255)  NOT NULL,
    answer       TEXT          NOT NULL,
    category     VARCHAR(50)   DEFAULT 'general',
    sort_order   INT           DEFAULT 0,
    is_visible   TINYINT(1)    DEFAULT 1,  -- 1 = initial 5,  2 = show more
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  TABLE: chat_logs  (Track user interactions)
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_logs (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT NOT NULL,
    question_id  INT NOT NULL,
    asked_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- ============================================================
--  SEED DATA: Demo User
--  Username: kavin   Password: kavin123
--  (bcrypt hash of "kavin123")
-- ============================================================
INSERT INTO users (username, password, full_name) VALUES
('kavin',
 '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'Kavin Dev');

-- ============================================================
--  SEED DATA: Questions (is_visible=1 → initial 5)
-- ============================================================
INSERT INTO questions (question, answer, category, sort_order, is_visible) VALUES
('How do I check my data balance?',
 '📊 To check your data balance:\n1. Dial *123# and press call\n2. Select "Data Balance" from the menu\n3. You will receive an SMS with your current balance.\nYou can also check it in the My Account section of the app.',
 'data', 1, 1),

('How do I recharge my account?',
 '💳 You can recharge your account in multiple ways:\n1. Online via our website or app using UPI / Credit / Debit Card\n2. At any authorised retailer near you\n3. Dial *121# and follow the IVR instructions.\nRecharges are instant!',
 'recharge', 2, 1),

('How do I activate international roaming?',
 '🌍 To activate International Roaming:\n1. Go to Settings → International Roaming in the app\n2. Choose a suitable roaming pack\n3. Confirm activation\nRoaming packs start from ₹575/day. Make sure you activate before travelling!',
 'roaming', 3, 1),

('How do I port my number to this network?',
 '📲 To port your number:\n1. SMS PORT <your 10-digit mobile number> to 1900\n2. You will receive a Unique Porting Code (UPC)\n3. Visit the nearest store with your UPC + Aadhaar\n4. Your number will be ported within 7 working days.',
 'porting', 4, 1),

('How do I raise a complaint?',
 '🎧 To raise a complaint:\n1. Click "Support" in the main menu\n2. Select "Raise a Complaint" and describe your issue\n3. You will get a ticket number for tracking.\nOur team responds within 24 hours. You can also call 121 for immediate help.',
 'support', 5, 1),

-- ============================================================
--  SEED DATA: Additional 4 Questions (is_visible=2 → show more)
-- ============================================================
('How do I change my prepaid plan?',
 '📋 To change your prepaid plan:\n1. Open the app and go to "My Plans"\n2. Browse available plans and select one that suits you\n3. Pay using your preferred payment method\n4. The new plan activates immediately after payment.',
 'plans', 6, 2),

('How do I set up Wi-Fi calling?',
 '📶 To enable Wi-Fi Calling:\n1. Go to Phone Settings → Wi-Fi Calling\n2. Toggle it ON\n3. Make sure you are connected to a Wi-Fi network\nWi-Fi calling helps you make calls in low network areas using your internet connection.',
 'wifi', 7, 2),

('How do I block or unblock a number?',
 '🚫 To block a number:\n1. Open the recent calls log\n2. Long press the number you want to block\n3. Select "Block / Report Spam"\nTo unblock: Go to Settings → Blocked Numbers → Unblock.\nBlocked callers hear a "not reachable" tone.',
 'settings', 8, 2),

('How do I update my KYC details?',
 '🪪 To update KYC:\n1. Visit the nearest store with Aadhaar + PAN\n2. Or use Video KYC: Go to Account → KYC → Start Video KYC\n3. Follow the on-screen steps with a live agent\nKYC update is mandatory for uninterrupted service.',
 'kyc', 9, 2);

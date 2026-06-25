<?php
// ============================================================
//  update_credentials.php — Safely update username & password
// ============================================================

header('Content-Type: application/json');
require_once 'db.php';

// ── Secret key — change this to your own secret! ──
define('SECRET_KEY', 'admin@secret123');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data         = json_decode(file_get_contents('php://input'), true);
$new_username = trim($data['new_username'] ?? '');
$new_password = trim($data['new_password'] ?? '');
$new_fullname = trim($data['new_fullname'] ?? '');
$secret_key   = trim($data['secret_key']   ?? '');

// Validate secret key
if ($secret_key !== SECRET_KEY) {
    echo json_encode(['success' => false, 'message' => 'Wrong secret key! Access denied.']);
    exit;
}

// Validate fields
if (empty($new_username) || empty($new_password) || empty($new_fullname)) {
    echo json_encode(['success' => false, 'message' => 'All fields are required.']);
    exit;
}

if (strlen($new_password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters.']);
    exit;
}

// Hash the new password
$hashed = password_hash($new_password, PASSWORD_BCRYPT);

// Update in database
$db   = getDB();
$stmt = $db->prepare("UPDATE users SET username = ?, password = ?, full_name = ? WHERE id = 1");
$stmt->execute([$new_username, $hashed, $new_fullname]);

echo json_encode(['success' => true, 'message' => 'Credentials updated successfully!']);

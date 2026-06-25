<?php
// ============================================================
//  login.php — Handles user authentication
// ============================================================

session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Read JSON body
$data     = json_decode(file_get_contents('php://input'), true);
$username = trim($data['username'] ?? '');
$password = trim($data['password'] ?? '');

// Basic validation
if (empty($username) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Username and password are required.']);
    exit;
}

// Fetch user from DB
$db   = getDB();
$stmt = $db->prepare('SELECT id, username, password, full_name FROM users WHERE username = ?');
$stmt->execute([$username]);
$user = $stmt->fetch();

// Verify password using bcrypt
if ($user && password_verify($password, $user['password'])) {
    $_SESSION['user_id']   = $user['id'];
    $_SESSION['username']  = $user['username'];
    $_SESSION['full_name'] = $user['full_name'];

    echo json_encode([
        'success'   => true,
        'message'   => 'Login successful',
        'full_name' => $user['full_name'],
        'username'  => $user['username'],
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid username or password.']);
}

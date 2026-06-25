<?php
// ============================================================
//  logout.php — Clears session and logs out the user
// ============================================================

session_start();
session_destroy();
header('Content-Type: application/json');
echo json_encode(['success' => true, 'message' => 'Logged out']);

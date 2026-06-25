<?php
// ============================================================
//  questions.php — Returns questions and logs chat activity
// ============================================================

session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'db.php';

$db     = getDB();
$method = $_SERVER['REQUEST_METHOD'];

// ── GET /questions.php?type=initial  →  first 5 questions
// ── GET /questions.php?type=more     →  next 4 questions
// ── POST /questions.php              →  log a question click & return its answer

if ($method === 'GET') {
    $type = $_GET['type'] ?? 'initial';
    $visibilityMap = ['initial' => 1, 'more' => 2];
    $visibility    = $visibilityMap[$type] ?? 1;

    $stmt = $db->prepare(
        'SELECT id, question, answer, category
         FROM questions
         WHERE is_visible = ?
         ORDER BY sort_order ASC'
    );
    $stmt->execute([$visibility]);
    $questions = $stmt->fetchAll();

    echo json_encode(['success' => true, 'questions' => $questions]);

} elseif ($method === 'POST') {
    $data       = json_decode(file_get_contents('php://input'), true);
    $questionId = (int)($data['question_id'] ?? 0);
    $userId     = $_SESSION['user_id'] ?? null;

    if (!$questionId) {
        echo json_encode(['success' => false, 'message' => 'Invalid question ID']);
        exit;
    }

    // Fetch the answer
    $stmt = $db->prepare('SELECT id, question, answer FROM questions WHERE id = ?');
    $stmt->execute([$questionId]);
    $q = $stmt->fetch();

    if (!$q) {
        echo json_encode(['success' => false, 'message' => 'Question not found']);
        exit;
    }

    // Log the interaction (only if user is logged in)
    if ($userId) {
        $log = $db->prepare('INSERT INTO chat_logs (user_id, question_id) VALUES (?, ?)');
        $log->execute([$userId, $questionId]);
    }

    echo json_encode(['success' => true, 'question' => $q['question'], 'answer' => $q['answer']]);

} else {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}

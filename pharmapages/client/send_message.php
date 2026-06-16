<?php
session_name('client_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || !isset($_POST['conversation_id']) || !isset($_POST['content'])) {
    echo json_encode(['success' => false]);
    exit;
}

$conversation_id = $_POST['conversation_id'];
$user_id = $_SESSION['user']['id_utilisateur'];
$content = trim($_POST['content']);

// Verify user has access to this conversation
$stmt = $conn->prepare("SELECT * FROM conversation WHERE id_conversation = ? AND id_client = ?");
$stmt->execute([$conversation_id, $user_id]);
if(!$stmt->fetch()) {
    echo json_encode(['success' => false]);
    exit;
}

// Insert message
$stmt = $conn->prepare("
    INSERT INTO messagerie (id_conversation, id_utilisateur, contenumessage, statutmessage) 
    VALUES (?, ?, ?, 'non lu')
");
$stmt->execute([$conversation_id, $user_id, $content]);

echo json_encode(['success' => true]);

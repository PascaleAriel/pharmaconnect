<?php
session_name('client_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || !isset($_POST['pharmacist_id']) || !isset($_POST['content'])) {
    echo json_encode(['success' => false]);
    exit;
}

$user_id = $_SESSION['user']['id_utilisateur'];
$pharmacist_id = $_POST['pharmacist_id'];
$content = trim($_POST['content']);

try {
    $conn->beginTransaction();

    // Create conversation
    $stmt = $conn->prepare("
        INSERT INTO conversation (id_client, id_pharmacien, dateconversation) 
        VALUES (?, ?, NOW())
    ");
    $stmt->execute([$user_id, $pharmacist_id]);
    $conversation_id = $conn->lastInsertId();

    // Add first message
    $stmt = $conn->prepare("
        INSERT INTO messagerie (id_conversation, id_utilisateur, contenumessage, statutmessage) 
        VALUES (?, ?, ?, 'non lu')
    ");
    $stmt->execute([$conversation_id, $user_id, $content]);

    $conn->commit();
    echo json_encode(['success' => true]);

} catch(Exception $e) {
    $conn->rollBack();
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

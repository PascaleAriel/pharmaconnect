<?php
session_name('client_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || !isset($_GET['conversation'])) {
    echo json_encode(['success' => false]);
    exit;
}

$conversation_id = $_GET['conversation'];
$user_id = $_SESSION['user']['id_utilisateur'];

// Verify user has access to this conversation
$stmt = $conn->prepare("SELECT * FROM conversation WHERE id_conversation = ? AND id_client = ?");
$stmt->execute([$conversation_id, $user_id]);
if(!$stmt->fetch()) {
    echo json_encode(['success' => false]);
    exit;
}

// Get messages
$stmt = $conn->prepare("
    SELECT m.*, u.nom, u.prenom 
    FROM messagerie m
    LEFT JOIN utilisateur u ON m.id_utilisateur = u.id_utilisateur
    WHERE m.id_conversation = ?
    ORDER BY m.datemessage ASC
");
$stmt->execute([$conversation_id]);
$messages = $stmt->fetchAll();


// Mark messages as read
$stmt = $conn->prepare("
    UPDATE messagerie 
    SET statutmessage = 'lu' 
    WHERE id_conversation = ? 
    AND id_utilisateur != ? 
    AND statutmessage = 'non lu'
");
$stmt->execute([$conversation_id, $user_id]);

echo json_encode([
    'success' => true,
    'messages' => $messages
]);

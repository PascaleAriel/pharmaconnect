<?php
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || !isset($_POST['conversation_id']) || !isset($_POST['content'])) {
    echo json_encode(['success' => false, 'message' => 'Données manquantes']);
    exit;
}

$conversation_id = $_POST['conversation_id'];
$user_id = $_SESSION['user']['id_utilisateur'];
$content = trim($_POST['content']);

if(empty($content)) {
    echo json_encode(['success' => false, 'message' => 'Le message ne peut pas être vide']);
    exit;
}

// Vérifier que le pharmacien a accès à cette conversation
$stmt = $conn->prepare("SELECT * FROM conversation WHERE id_conversation = ? AND (id_pharmacien = ? OR id_pharmacien IS NULL)");
$stmt->execute([$conversation_id, $user_id]);
if(!$stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Accès non autorisé à cette conversation']);
    exit;
}

// Si le pharmacien n'est pas encore assigné à cette conversation, l'assigner
$stmt = $conn->prepare("SELECT id_pharmacien FROM conversation WHERE id_conversation = ?");
$stmt->execute([$conversation_id]);
$result = $stmt->fetch();
if($result && $result['id_pharmacien'] === null) {
    $stmt = $conn->prepare("UPDATE conversation SET id_pharmacien = ? WHERE id_conversation = ?");
    $stmt->execute([$user_id, $conversation_id]);
}

// Insérer le message
try {
    $stmt = $conn->prepare("
        INSERT INTO messagerie (id_conversation, id_utilisateur, contenumessage, statutmessage) 
        VALUES (?, ?, ?, 'non lu')
    ");
    $stmt->execute([$conversation_id, $user_id, $content]);
    
    echo json_encode(['success' => true]);
} catch(Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erreur lors de l\'envoi du message: ' . $e->getMessage()]);
}

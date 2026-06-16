<?php
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || !isset($_GET['conversation'])) {
    echo json_encode(['success' => false]);
    exit;
}

$conversation_id = $_GET['conversation'];
$user_id = $_SESSION['user']['id_utilisateur'];

// Vérification que le pharmacien a accès à cette conversation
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

// Récupération des messages
$stmt = $conn->prepare("
    SELECT m.*, u.nom, u.prenom, u.idrole
    FROM messagerie m
    LEFT JOIN utilisateur u ON m.id_utilisateur = u.id_utilisateur
    WHERE m.id_conversation = ?
    ORDER BY m.datemessage ASC
");
$stmt->execute([$conversation_id]);
$messages = $stmt->fetchAll();

// Marquer les messages comme lus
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

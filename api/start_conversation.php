<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id_client = $_SESSION['user']['id_utilisateur'];
    $id_pharmacien = $data['pharmacist_id'];
    
    try {
        $conn->beginTransaction();
        
        // Create conversation
        $sql = "INSERT INTO conversation (id_client, id_pharmacien) VALUES (?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->execute([$id_client, $id_pharmacien]);
        
        // Add first message
        $sql = "INSERT INTO messagerie (id_utilisateur, contenumessage, statutmessage) 
                VALUES (?, ?, 'non lu')";
        $stmt = $conn->prepare($sql);
        $stmt->execute([$id_client, $data['content']]);
        
        $conn->commit();
        echo json_encode(['success' => true]);
    } catch(Exception $e) {
        $conn->rollBack();
        echo json_encode(['success' => false]);
    }
}
?>

<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id_utilisateur = $_SESSION['user']['id_utilisateur'];
    $contenumessage = $data['content'];

    $sql = "INSERT INTO messagerie (id_utilisateur, contenumessage, statutmessage) 
            VALUES (?, ?, 'non lu')";
    
    $stmt = $conn->prepare($sql);
    if($stmt->execute([$id_utilisateur, $contenumessage])) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false]);
    }
}
?>

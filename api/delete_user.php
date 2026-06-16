<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $user_id = $data['user_id'];

    // Check if user is not an admin
    $sql_check = "SELECT idrole FROM utilisateur WHERE id_utilisateur = ?";
    $stmt = $conn->prepare($sql_check);
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();

    if ($user['idrole'] == 1) {
        echo json_encode(['success' => false, 'error' => 'Impossible de supprimer un administrateur']);
        exit;
    }

    $sql = "UPDATE utilisateur SET statut_compte = 'Suspendu' WHERE id_utilisateur = ?";
    $stmt = $conn->prepare($sql);
    $result = $stmt->execute([$user_id]);
    
    echo json_encode(['success' => $result]);
}
?>

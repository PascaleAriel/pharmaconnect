<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $client_id = $data['client_id'];

    $sql_check = "SELECT statut_compte FROM utilisateur WHERE id_utilisateur = ? AND idrole = 4";
    $stmt = $conn->prepare($sql_check);
    $stmt->execute([$client_id]);
    $client = $stmt->fetch();

    $new_status = $client['statut_compte'] === 'Actif' ? 'Inactif' : 'Actif';
    
    $sql = "UPDATE utilisateur SET statut_compte = ? WHERE id_utilisateur = ?";
    $stmt = $conn->prepare($sql);
    $result = $stmt->execute([$new_status, $client_id]);
    
    echo json_encode(['success' => $result]);
}
?>

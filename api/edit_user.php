<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $sql = "UPDATE utilisateur 
            SET nom = ?, prenom = ?, email = ?, idrole = ?, statut_compte = ? 
            WHERE id_utilisateur = ?";
    
    try {
        $stmt = $conn->prepare($sql);
        $result = $stmt->execute([
            $data['nom'],
            $data['prenom'],
            $data['email'],
            $data['idrole'],
            $data['statut_compte'],
            $data['id_utilisateur']
        ]);
        echo json_encode(['success' => $result]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Email déjà utilisé']);
    }
}
?>

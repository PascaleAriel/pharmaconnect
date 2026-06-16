<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nom = $_POST['nom'];
    $prenom = $_POST['prenom'];
    $email = $_POST['email'];
    $motdepasse = password_hash($_POST['motdepasse'], PASSWORD_DEFAULT);
    $idrole = $_POST['idrole'];

    $sql = "INSERT INTO utilisateur (nom, prenom, email, motdepasse, idrole, statut_compte) 
            VALUES (?, ?, ?, ?, ?, 'Actif')";
    
    try {
        $stmt = $conn->prepare($sql);
        $result = $stmt->execute([$nom, $prenom, $email, $motdepasse, $idrole]);
        echo json_encode(['success' => $result]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Email déjà utilisé']);
    }
}
?>

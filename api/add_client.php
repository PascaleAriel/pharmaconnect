<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nom = $_POST['nom'];
    $prenom = $_POST['prenom'];
    $email = $_POST['email'];
    $telephone = $_POST['telephone'];
    $adresse = $_POST['adresse'];
    $motdepasse = password_hash($_POST['motdepasse'], PASSWORD_DEFAULT);
    
    $sql = "INSERT INTO utilisateur (nom, prenom, email, telephone, adresse, motdepasse, idrole, statut_compte) 
            VALUES (?, ?, ?, ?, ?, ?, 4, 'Actif')";
    
    try {
        $stmt = $conn->prepare($sql);
        $result = $stmt->execute([$nom, $prenom, $email, $telephone, $adresse, $motdepasse]);
        echo json_encode(['success' => $result]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'error' => 'Email déjà utilisé']);
    }
}
?>

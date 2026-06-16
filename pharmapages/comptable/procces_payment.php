<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    echo json_encode(['success' => false, 'message' => 'Accès non autorisé']);
    exit;
}

if($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $conn->beginTransaction();
        
        // Enregistrement du paiement
        $stmt = $conn->prepare("
            INSERT INTO paiement (id_facture, montant, methode_paiement, statut_paiement, date_paiement) 
            VALUES (?, ?, ?, 'Approuvé', NOW())
        ");
        $stmt->execute([
            $_POST['facture_id'],
            $_POST['montant'],
            $_POST['methode_paiement']
        ]);

        // Mise à jour du statut de la facture
        $stmt = $conn->prepare("UPDATE facture SET statutfacture = 'payée' WHERE id_facture = ?");
        $stmt->execute([$_POST['facture_id']]);

        $conn->commit();
        echo json_encode(['success' => true]);
    } catch(Exception $e) {
        $conn->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}

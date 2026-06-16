<?php
require_once('../config/database.php');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $order_id = $data['order_id'];
    $user_id = $_SESSION['user']['id_utilisateur'];

    try {
        $conn->beginTransaction();

        // Verify order belongs to user
        $sql_check = "SELECT id_commande FROM commande 
                     WHERE id_commande = ? AND id_utilisateur = ? AND statutcommande = 'en attente'";
        $stmt = $conn->prepare($sql_check);
        $stmt->execute([$order_id, $user_id]);
        
        if ($stmt->rowCount() > 0) {
            // Update order status
            $sql_update = "UPDATE commande SET statutcommande = 'annulée' WHERE id_commande = ?";
            $stmt = $conn->prepare($sql_update);
            $stmt->execute([$order_id]);

            // Return products to stock
            $sql_items = "SELECT id_produit, quantite FROM detailscommande WHERE id_commande = ?";
            $stmt = $conn->prepare($sql_items);
            $stmt->execute([$order_id]);
            $items = $stmt->fetchAll();

            foreach ($items as $item) {
                $sql_update_stock = "UPDATE produit 
                                   SET quantite_stock = quantite_stock + ? 
                                   WHERE id_produit = ?";
                $stmt = $conn->prepare($sql_update_stock);
                $stmt->execute([$item['quantite'], $item['id_produit']]);
            }

            $conn->commit();
            echo json_encode(['success' => true]);
        } else {
            throw new Exception('Commande non trouvée ou non annulable');
        }
    } catch (Exception $e) {
        $conn->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}
?>

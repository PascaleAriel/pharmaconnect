<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header('HTTP/1.1 403 Forbidden');
    exit('Non autorisé');
}

if(isset($_GET['id'])) {
    $stmt = $conn->prepare("
        SELECT c.*, u.nom, u.prenom, u.email, u.telephone,
        f.statutfacture, f.montanttotal, f.datefacture,
        p.date_paiement, p.methode_paiement, p.statut_paiement
        FROM commande c
        JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
        LEFT JOIN facture f ON c.id_commande = f.id_commande
        LEFT JOIN paiement p ON f.id_facture = p.id_facture
        WHERE c.id_commande = ?
    ");
    $stmt->execute([$_GET['id']]);
    $transaction = $stmt->fetch(PDO::FETCH_ASSOC);

    // Récupération des détails des produits
    $stmt = $conn->prepare("
        SELECT dc.*, p.nomproduit, p.prixunitaire
        FROM detailscommande dc
        JOIN produit p ON dc.id_produit = p.id_produit
        WHERE dc.id_commande = ?
    ");
    $stmt->execute([$_GET['id']]);
    $produits = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'client' => [
            'nom' => $transaction['nom'],
            'prenom' => $transaction['prenom'],
            'email' => $transaction['email'],
            'telephone' => $transaction['telephone']
        ],
        'commande' => [
            'date' => $transaction['datecommande'],
            'total' => $transaction['total'],
            'statut' => $transaction['statutcommande']
        ],
        'facture' => [
            'statut' => $transaction['statutfacture'],
            'montant' => $transaction['montanttotal'],
            'date' => $transaction['datefacture']
        ],
        'paiement' => [
            'methode' => $transaction['methode_paiement'],
            'date' => $transaction['date_paiement'],
            'statut' => $transaction['statut_paiement']
        ],
        'produits' => $produits
    ]);
}

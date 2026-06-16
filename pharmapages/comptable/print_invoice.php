<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header('Location: ../../login.php');
    exit();
}

if(isset($_GET['id'])) {
    $stmt = $conn->prepare("
        SELECT f.*, c.*, u.nom, u.prenom, u.adresse, u.telephone
        FROM facture f
        JOIN commande c ON f.id_commande = c.id_commande
        JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
        WHERE f.id_facture = ?
    ");
    $stmt->execute([$_GET['id']]);
    $facture = $stmt->fetch();

    // Détails des produits
    $stmt = $conn->prepare("
        SELECT dc.*, p.nomproduit, p.prixunitaire
        FROM detailscommande dc
        JOIN produit p ON dc.id_produit = p.id_produit
        WHERE dc.id_commande = ?
    ");
    $stmt->execute([$facture['id_commande']]);
    $produits = $stmt->fetchAll();
}
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Facture #<?= $facture['id_facture'] ?></title>
    <style>
        body { font-family: Arial, sans-serif; }
        .invoice-box { max-width: 800px; margin: auto; padding: 30px; }
        .table { width: 100%; border-collapse: collapse; }
        .table th, .table td { padding: 10px; border-bottom: 1px solid #ddd; }
    </style>
</head>
<body>
<div class="invoice-box">
    <h1>Facture #<?= $facture['id_facture'] ?></h1>
    <div class="client-info">
        <p><strong>Client:</strong> <?= $facture['nom'] . ' ' . $facture['prenom'] ?></p>
        <p><strong>Adresse:</strong> <?= $facture['adresse'] ?></p>
        <p><strong>Téléphone:</strong> <?= $facture['telephone'] ?></p>
        <p><strong>Date:</strong> <?= date('d/m/Y', strtotime($facture['datefacture'])) ?></p>
    </div>
    <table class="table">
        <thead>
            <tr>
                <th>Produit</th>
                <th>Quantité</th>
                <th>Prix unitaire</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach($produits as $produit): ?>
                <tr>
                    <td><?= $produit['nomproduit'] ?></td>
                    <td><?= $produit['quantite'] ?></td>
                    <td><?= number_format($produit['prixunitaire'], 0, ',', ' ') ?> FCFA</td>
                    <td><?= number_format($produit['totalcommande'], 0, ',', ' ') ?> FCFA</td>
                </tr>
            <?php endforeach; ?>
        </tbody>
        <tfoot>
            <tr>
                <th colspan="3">Total</th>
                <th><?= number_format($facture['montanttotal'], 0, ',', ' ') ?> FCFA</th>
            </tr>
        </tfoot>
    </table>
</div>
<script>
    window.onload = function() { window.print(); }
</script>
</body>
</html>

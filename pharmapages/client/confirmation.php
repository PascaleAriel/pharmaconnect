<?php
global $conn;
session_name('client_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    header("Location: ../../login.php");
    exit();
}

if(!isset($_GET['order'])) {
    header("Location: commande.php");
    exit();
}

$orderId = $_GET['order'];
$userId = $_SESSION['user']['id_utilisateur'];

// Get order details
$stmt = $conn->prepare("
    SELECT c.*, l.modelivraison, l.statutlivraison 
    FROM commande c 
    LEFT JOIN livraison l ON c.id_commande = l.id_commande 
    WHERE c.id_commande = ? AND c.id_utilisateur = ?
");
$stmt->execute([$orderId, $userId]);
$commande = $stmt->fetch();

if(!$commande) {
    header("Location: commande.php");
    exit();
}

// Get order items
$stmt = $conn->prepare("
    SELECT d.*, p.nomproduit, p.image_path 
    FROM detailscommande d 
    JOIN produit p ON d.id_produit = p.id_produit 
    WHERE d.id_commande = ?
");
$stmt->execute([$orderId]);
$produits = $stmt->fetchAll();

// Get payment details if exists
$stmt = $conn->prepare("
    SELECT * FROM paiement 
    WHERE id_commande = ? 
    ORDER BY date_paiement DESC 
    LIMIT 1
");
$stmt->execute([$orderId]);
$paiement = $stmt->fetch();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation de commande - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        .confirmation-card {
            max-width: 800px;
            margin: 40px auto;
        }
        .order-status {
            font-size: 1.2rem;
            padding: 8px 16px;
            border-radius: 20px;
        }
        .product-list {
            max-height: 300px;
            overflow-y: auto;
        }
        .product-image {
            width: 40px;
            height: 40px;
            object-fit: cover;
            border-radius: 4px;
            margin-right: 10px;
        }
        .payment-logo {
            height: 30px;
            margin-right: 10px;
        }
    </style>
</head>
<body class="bg-light">

<div class="container">
    <div class="confirmation-card">
        <div class="card shadow-sm">
            <div class="card-body p-4">
                <div class="text-center mb-4">
                    <i class="bi bi-check-circle-fill text-success" style="font-size: 4rem;"></i>
                    <h2 class="mt-3">Commande confirmée</h2>
                    <p class="text-muted">Commande #<?= $orderId ?></p>
                </div>

                <div class="alert alert-success text-center">
                    Votre commande a été enregistrée avec succès et sera traitée dans les plus brefs délais.
                </div>

                <div class="row g-4">
                    <div class="col-md-6">
                        <h5>Détails de la commande</h5>
                        <ul class="list-unstyled">
                            <li><strong>Date:</strong> <?= date('d/m/Y H:i', strtotime($commande['datecommande'])) ?></li>
                            <li><strong>Statut:</strong> 
                                <span class="badge bg-warning"><?= $commande['statutcommande'] ?></span>
                            </li>
                            <li class="mt-2"><strong>Mode de paiement:</strong></li>
                            <li class="d-flex align-items-center">
                            <?php if($commande['methode_paiement'] === 'Orange Money'): ?>
                                    <img src="../../assets/img/orange-money.png" alt="Orange Money" class="payment-logo">
                                    <span>Orange Money</span>
                                <?php elseif($commande['methode_paiement'] === 'MTN Mobile Money'): ?>
                                    <img src="../../assets/img/mtn-momo.png" alt="MTN Mobile Money" class="payment-logo">
                                    <span>MTN Mobile Money</span>
                                <?php else: ?>
                                    <img src="../../assets/img/cash.png" alt="Espèces" class="payment-logo">
                                    <span><?= $commande['methode_paiement'] ?></span>
                                <?php endif; ?>
                            </li>
                            <?php if($paiement): ?>
                                <li><strong>Référence transaction:</strong> <?= $paiement['reference_transaction'] ?></li>
                                <li><strong>Statut paiement:</strong> 
                                    <span class="badge <?= $paiement['statut_paiement'] === 'Approuvé' ? 'bg-success' : 'bg-warning' ?>">
                                        <?= $paiement['statut_paiement'] ?>
                                    </span>
                                </li>
                            <?php endif; ?>
                            <li class="mt-2"><strong>Mode de livraison:</strong> <?= $commande['modelivraison'] ?></li>
                            <li><strong>Statut livraison:</strong> 
                                <span class="badge bg-info"><?= $commande['statutlivraison'] ?></span>
                            </li>
                        </ul>
                    </div>
                    <div class="col-md-6">
                        <h5>Récapitulatif</h5>
                        <div class="product-list">
                            <?php foreach($produits as $produit): ?>
                                <div class="d-flex justify-content-between align-items-center mb-2">
                                    <div class="d-flex align-items-center">
                                        <?php if(!empty($produit['image_path'])): ?>
                                            <img src="../../<?= $produit['image_path'] ?>" alt="<?= $produit['nomproduit'] ?>" class="product-image">
                                        <?php else: ?>
                                            <img src="../../assets/img/no-image.png" alt="No Image" class="product-image">
                                        <?php endif; ?>
                                        <span><?= $produit['nomproduit'] ?> x <?= $produit['quantite'] ?></span>
                                    </div>
                                    <span><?= number_format($produit['totalcommande'], 2) ?> FCFA</span>
                                </div>
                            <?php endforeach; ?>
                        </div>
                        <hr>
                        <div class="d-flex justify-content-between">
                            <strong>Total</strong>
                            <strong><?= number_format($commande['total'], 2) ?> FCFA</strong>
                        </div>
                    </div>
                </div>

                <div class="text-center mt-4">
                    <p class="mb-3">
                        Un email de confirmation vous a été envoyé avec les détails de votre commande.
                    </p>
                    <div class="d-flex justify-content-center gap-2">
                        <a href="commande.php" class="btn btn-outline-success">
                            <i class="bi bi-cart"></i> Nouvelle commande
                        </a>
                        <a href="historique.php" class="btn btn-success">
                            <i class="bi bi-clock-history"></i> Voir mes commandes
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>

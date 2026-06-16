<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header('Location: ../../login.php');
    exit;
}

$current_page = 'factures';

if(isset($_GET['id'])) {
    $id_facture = $_GET['id'];
    
    $stmt = $conn->prepare("
        SELECT f.*, c.datecommande, c.modeachat,
        u.nom, u.prenom, u.email, u.telephone, u.adresse,
        p.date_paiement, p.methode_paiement,
        dc.*, pr.nomproduit, pr.prixunitaire
        FROM facture f
        JOIN commande c ON f.id_commande = c.id_commande
        JOIN utilisateur u ON f.id_utilisateur = u.id_utilisateur
        JOIN detailscommande dc ON c.id_commande = dc.id_commande
        JOIN produit pr ON dc.id_produit = pr.id_produit
        LEFT JOIN paiement p ON f.id_facture = p.id_facture
        WHERE f.id_facture = ?
    ");
    
    $stmt->execute([$id_facture]);
    $details = $stmt->fetchAll();
    
    if($details) {
        $facture = $details[0];
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Facture #<?= $id_facture ?> - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        @media print {
            .no-print, .sidebar {
                display: none !important;
            }
            .main-content {
                margin-left: 0 !important;
                padding: 0 !important;
            }
            body {
                background-color: white !important;
            }
            .invoice-container {
                box-shadow: none !important;
            }
        }
        
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 2rem;
        }
        
        .invoice-header {
            background: linear-gradient(135deg, #0d6efd 0%, #0099ff 100%);
            color: white;
            padding: 2rem;
            border-radius: 10px 10px 0 0;
        }
        
        .invoice-body {
            padding: 2rem;
            border: 1px solid #dee2e6;
            border-radius: 0 0 10px 10px;
        }
        
        .logo-section {
            background: white;
            padding: 1rem;
            border-radius: 8px;
            display: inline-block;
        }
        
        .table-custom {
            border: none;
        }
        
        .table-custom th {
            background-color: #f8f9fa;
            border: none;
            border-bottom: 2px solid #dee2e6;
        }
        
        .table-custom td {
            border: none;
            border-bottom: 1px solid #dee2e6;
        }
        
        .payment-info {
            background-color: #f8f9fa;
            border-radius: 8px;
            padding: 1.5rem;
            margin-top: 2rem;
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="no-print mb-4">
            <div class="d-flex justify-content-between align-items-center">
                <h2>Facture #<?= $id_facture ?></h2>
                <div>
                    <button class="btn btn-primary" onclick="window.print()">
                        <i class="bi bi-printer me-2"></i>Imprimer
                    </button>
                    <a href="factures.php" class="btn btn-outline-secondary">
                        <i class="bi bi-arrow-left me-2"></i>Retour
                    </a>
                </div>
            </div>
            <nav aria-label="breadcrumb" class="mt-2">
                <ol class="breadcrumb">
                    <li class="breadcrumb-item"><a href="indexcomptable.php">Tableau de bord</a></li>
                    <li class="breadcrumb-item"><a href="factures.php">Factures</a></li>
                    <li class="breadcrumb-item active">Facture #<?= $id_facture ?></li>
                </ol>
            </nav>
        </div>

        <div class="invoice-container bg-white shadow">
            <div class="invoice-header">
                <div class="row align-items-center">
                    <div class="col-6">
                        <div class="logo-section">
                            <h2 class="text-primary mb-0">PharmaCare</h2>
                            <small>Votre santé, notre priorité</small>
                        </div>
                    </div>
                    <div class="col-6 text-end">
                        <h1 class="mb-0">FACTURE</h1>
                        <p class="mb-0">#<?= $id_facture ?></p>
                    </div>
                </div>
            </div>

            <div class="invoice-body">
                <div class="row mb-5">
                    <div class="col-6">
                        <h5 class="text-muted">Facturé à</h5>
                        <div class="border-start ps-3 mt-3">
                            <strong><?= $facture['nom'] . ' ' . $facture['prenom'] ?></strong><br>
                            <?= $facture['adresse'] ?><br>
                            Tél: <?= $facture['telephone'] ?><br>
                            Email: <?= $facture['email'] ?>
                        </div>
                    </div>
                    <div class="col-6 text-end">
                        <h5 class="text-muted">Détails</h5>
                        <div class="mt-3">
                            <p class="mb-1">Date: <?= date('d/m/Y', strtotime($facture['datefacture'])) ?></p>
                            <p class="mb-1">Mode: <?= $facture['modeachat'] ?></p>
                            <p class="mb-1">Statut: <span class="badge bg-<?= $facture['statutfacture'] == 'payée' ? 'success' : 'warning' ?>">
                                <?= ucfirst($facture['statutfacture']) ?>
                            </span></p>
                        </div>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-custom">
                        <thead>
                            <tr>
                                <th>Description</th>
                                <th class="text-center">Quantité</th>
                                <th class="text-end">Prix unitaire</th>
                                <th class="text-end">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($details as $detail): ?>
                            <tr>
                                <td><strong><?= $detail['nomproduit'] ?></strong></td>
                                <td class="text-center"><?= $detail['quantite'] ?></td>
                                <td class="text-end"><?= number_format($detail['prixunitaire']) ?> FCFA</td>
                                <td class="text-end"><?= number_format($detail['quantite'] * $detail['prixunitaire']) ?> FCFA</td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="3" class="text-end"><strong>Total</strong></td>
                                <td class="text-end"><strong><?= number_format($facture['montanttotal']) ?> FCFA</strong></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <?php if($facture['date_paiement']): ?>
                <div class="payment-info">
                    <div class="row align-items-center">
                        <div class="col-auto">
                            <i class="bi bi-check-circle-fill text-success fs-1"></i>
                        </div>
                        <div class="col">
                            <h5 class="mb-0">Paiement effectué</h5>
                            <p class="mb-0">
                                Le <?= date('d/m/Y', strtotime($facture['date_paiement'])) ?> 
                                via <?= $facture['methode_paiement'] ?>
                            </p>
                        </div>
                    </div>
                </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
<?php
    } else {
        echo '<div class="alert alert-danger">Facture non trouvée</div>';
    }
} else {
    echo '<div class="alert alert-danger">ID de facture manquant</div>';
}
?>

<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header('Location: ../../login.php');
    exit;
}

$id_facture = $_GET['id'] ?? 0;

$facture = $conn->query("
    SELECT 
        f.*, 
        c.datecommande, c.modeachat,
        u.nom, u.prenom, u.email, u.telephone, u.adresse,
        p.date_paiement, p.methode_paiement
    FROM facture f
    LEFT JOIN commande c ON f.id_commande = c.id_commande
    LEFT JOIN utilisateur u ON f.id_utilisateur = u.id_utilisateur
    LEFT JOIN paiement p ON f.id_facture = p.id_facture
    WHERE f.id_facture = $id_facture
")->fetch(PDO::FETCH_ASSOC);

$details = $conn->query("
    SELECT 
        p.nomproduit,
        dc.quantite,
        p.prixunitaire,
        (dc.quantite * p.prixunitaire) as total
    FROM detailscommande dc
    JOIN produit p ON dc.id_produit = p.id_produit
    WHERE dc.id_commande = {$facture['id_commande']}
")->fetchAll(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Détails Facture #<?= $id_facture ?></title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 2rem;
        }
    </style>
</head>
<?php include 'side.php'; ?>

<body class="bg-light">
<main class="main-content">
    <div class="container mt-5">
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <h4 class="mb-0">Facture #<?= $id_facture ?></h4>
                <button class="btn btn-primary" onclick="window.print()">Imprimer</button>
            </div>
            <div class="card-body">
                <div class="row mb-4">
                    <div class="col-md-6">
                        <h5>Client</h5>
                        <p>
                            <?= $facture['nom'] . ' ' . $facture['prenom'] ?><br>
                            <?= $facture['email'] ?><br>
                            <?= $facture['telephone'] ?><br>
                            <?= $facture['adresse'] ?>
                        </p>
                    </div>
                    <div class="col-md-6 text-end">
                        <h5>Détails</h5>
                        <p>
                            Date: <?= date('d/m/Y', strtotime($facture['datefacture'])) ?><br>
                            Mode d'achat: <?= $facture['modeachat'] ?><br>
                            Statut: <?= $facture['statutfacture'] ?>
                        </p>
                    </div>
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
                        <?php foreach($details as $detail): ?>
                            <tr>
                                <td><?= $detail['nomproduit'] ?></td>
                                <td><?= $detail['quantite'] ?></td>
                                <td><?= number_format($detail['prixunitaire']) ?> FCFA</td>
                                <td><?= number_format($detail['total']) ?> FCFA</td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="3" class="text-end"><strong>Total</strong></td>
                            <td><strong><?= number_format($facture['montanttotal']) ?> FCFA</strong></td>
                        </tr>
                    </tfoot>
                </table>

                <?php if($facture['date_paiement']): ?>
                    <div class="alert alert-success">
                        Payée le <?= date('d/m/Y', strtotime($facture['date_paiement'])) ?> 
                        par <?= $facture['methode_paiement'] ?>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
    </main>
</body>
</html>

<?php
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 1) {
    redirectTo('../../index.php');
    exit();
}


$stats = [];

// Nombre total de clients actif
$sql = "SELECT COUNT(*) as total FROM utilisateur WHERE idrole = 4 AND statut_compte = 'Actif'";
$stmt = $conn->prepare($sql);
$stmt->execute();
$stats['clients'] = $stmt->fetch()['total'];

// Produits total
$sql = "SELECT COUNT(*) as total FROM produit";
$stmt = $conn->prepare($sql);
$stmt->execute();
$stats['produits'] = $stmt->fetch()['total'];

// Ventes totale du mois
$sql = "SELECT SUM(total) as total FROM commande 
        WHERE MONTH(datecommande) = MONTH(CURRENT_DATE) 
        AND YEAR(datecommande) = YEAR(CURRENT_DATE)
        AND statutcommande = 'terminée'";
$stmt = $conn->prepare($sql);
$stmt->execute();
$stats['ventes_mois'] = $stmt->fetch()['total'] ?? 0;

// Produits en dessous du seuil
$sql = "SELECT COUNT(*) as total FROM produit 
        WHERE quantite_stock <= seuil_reapprovisionnement";
$stmt = $conn->prepare($sql);
$stmt->execute();
$stats['produits_seuil'] = $stmt->fetch()['total'];

// Commandes recentes
$sql = "SELECT c.*, u.nom, u.prenom 
        FROM commande c 
        JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur 
        ORDER BY datecommande DESC LIMIT 5";
$stmt = $conn->prepare($sql);
$stmt->execute();
$commandes_recentes = $stmt->fetchAll();

// Produits en stock
$sql = "SELECT p.*, c.nomcategorie 
        FROM produit p 
        JOIN categorieproduit c ON p.id_categorie = c.id_categorie 
        WHERE p.quantite_stock <= p.seuil_reapprovisionnement 
        ORDER BY p.quantite_stock ASC LIMIT 5";
$stmt = $conn->prepare($sql);
$stmt->execute();
$produits_reappro = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <!--  Cards des statistiques-->
    <div class="row g-4 mb-4">
        <div class="col-xl-3 col-md-6">
            <div class="card bg-primary text-white h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div class="h3 mb-0"><?php echo $stats['clients']; ?></div>
                            <div class="text-white-50">Clients actifs</div>
                        </div>
                        <div>
                            <i class="fas fa-users fa-2x opacity-50"></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-xl-3 col-md-6">
            <div class="card bg-success text-white h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div class="h3 mb-0"><?php echo number_format($stats['ventes_mois'], 2); ?> FCFA</div>
                            <div class="text-white-50">Ventes du mois</div>
                        </div>
                        <div>
                            <i class="fas fa-money-bill-wave fa-2x opacity-50"></i>CFA
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-xl-3 col-md-6">
            <div class="card bg-warning text-white h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div class="h3 mb-0"><?php echo $stats['produits']; ?></div>
                            <div class="text-white-50">Produits en stock</div>
                        </div>
                        <div>
                            <i class="fas fa-pills fa-2x opacity-50"></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-xl-3 col-md-6">
            <div class="card bg-danger text-white h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <div class="h3 mb-0"><?php echo $stats['produits_seuil']; ?></div>
                            <div class="text-white-50">Produits à réapprovisionner</div>
                        </div>
                        <div>
                            <i class="fas fa-exclamation-triangle fa-2x opacity-50"></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Commandes recentes et alerte de  Stock -->
    <div class="row">
        <div class="col-xl-6">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-shopping-cart me-1"></i>
                    Commandes récentes
                </div>
                <div class="card-body">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th>Date</th>
                                <th>Montant</th>
                                <th>Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($commandes_recentes as $commande): ?>
                            <tr>
                                <td><?php echo $commande['nom'] . ' ' . $commande['prenom']; ?></td>
                                <td><?php echo date('d/m/Y H:i', strtotime($commande['datecommande'])); ?></td>
                                <td><?php echo number_format($commande['total'], 2); ?> FCFA</td>
                                <td>
                                    <span class="badge bg-<?php 
                                        echo $commande['statutcommande'] == 'terminée' ? 'success' : 
                                            ($commande['statutcommande'] == 'en cours' ? 'warning' : 'danger'); 
                                    ?>">
                                        <?php echo $commande['statutcommande']; ?>
                                    </span>
                                </td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="col-xl-6">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-exclamation-circle me-1"></i>
                    Alertes stock
                </div>
                <div class="card-body">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Catégorie</th>
                                <th>Stock actuel</th>
                                <th>Seuil</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($produits_reappro as $produit): ?>
                            <tr>
                                <td><?php echo $produit['nomproduit']; ?></td>
                                <td><?php echo $produit['nomcategorie']; ?></td>
                                <td>
                                    <span class="badge bg-danger">
                                        <?php echo $produit['quantite_stock']; ?>
                                    </span>
                                </td>
                                <td><?php echo $produit['seuil_reapprovisionnement']; ?></td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

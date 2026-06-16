<?php
global $conn;
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2) {
    header("Location: ../../login.php");
    exit();
}

$id_pharmacien = $_SESSION['user']['id_utilisateur'];

// Get notifications count
$stmt = $conn->prepare("SELECT COUNT(DISTINCT id_commande) as count FROM commande WHERE statutcommande = 'en attente'");
$stmt->execute();
$pending_orders = $stmt->fetch()['count'];

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messagerie m 
                       JOIN conversation c ON m.id_conversation = c.id_conversation 
                       WHERE c.id_pharmacien = ? AND m.statutmessage = 'non lu'");
$stmt->execute([$id_pharmacien]);
$unread_messages = $stmt->fetch()['count'];

// Get pharmacist info
$stmt = $conn->prepare("SELECT * FROM utilisateur WHERE id_utilisateur = ?");
$stmt->execute([$id_pharmacien]);
$pharmacist = $stmt->fetch();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tableau de bord - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        body {
            min-height: 100vh;
            background-color: #f8f9fa;
        }
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 20px;
        }
        .dashboard-card {
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            transition: transform 0.2s;
        }
        .dashboard-card:hover {
            transform: translateY(-5px);
        }
    </style>
</head>
<body>

<?php include('side.php'); ?>

<main class="main-content">
    <div class="container-fluid">
        <h2 class="mb-4">Tableau de bord</h2>
        
        <div class="row">
            <div class="col-md-6 col-lg-3">
                <div class="dashboard-card">
                    <h5><i class="bi bi-cart text-success"></i> Commandes en attente</h5>
                    <h3 class="text-success"><?php echo $pending_orders; ?></h3>
                    <a href="ventes_ligne.php" class="btn btn-sm btn-outline-success mt-2">Voir détails</a>
                </div>
            </div>
            
            <div class="col-md-6 col-lg-3">
                <div class="dashboard-card">
                    <h5><i class="bi bi-chat text-primary"></i> Messages non lus</h5>
                    <h3 class="text-primary"><?php echo $unread_messages; ?></h3>
                    <a href="messagerie.php" class="btn btn-sm btn-outline-primary mt-2">Voir messages</a>
                </div>
            </div>
            
            <div class="col-md-6 col-lg-3">
                <div class="dashboard-card">
                    <h5><i class="bi bi-box text-info"></i> Produits en stock</h5>
                    <?php
                    $stmt = $conn->query("SELECT COUNT(*) as count FROM produit WHERE quantite_stock > 0");
                    $products_count = $stmt->fetch()['count'];
                    ?>
                    <h3 class="text-info"><?php echo $products_count; ?></h3>
                    <a href="stocks.php" class="btn btn-sm btn-outline-info mt-2">Gérer</a>
                </div>
            </div>
        </div>

        <div class="row mt-4">
            <div class="col-md-8">
                <div class="dashboard-card">
                    <h5 class="mb-3">Dernières commandes</h5>
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>N° Commande</th>
                                    <th>Client</th>
                                    <th>Date</th>
                                    <th>Statut</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php
                                $stmt = $conn->query("
                                    SELECT c.*, u.nom, u.prenom 
                                    FROM commande c 
                                    JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur 
                                    ORDER BY c.datecommande DESC LIMIT 5
                                ");
                                while($commande = $stmt->fetch()):
                                ?>
                                <tr>
                                    <td>#<?php echo $commande['id_commande']; ?></td>
                                    <td><?php echo htmlspecialchars($commande['nom'] . ' ' . $commande['prenom']); ?></td>
                                    <td><?php echo date('d/m/Y', strtotime($commande['datecommande'])); ?></td>
                                    <td>
                                        <span class="badge bg-<?php echo $commande['statutcommande'] == 'en attente' ? 'warning' : 'success'; ?>">
                                            <?php echo $commande['statutcommande']; ?>
                                        </span>
                                    </td>
                                    <td><?php echo number_format($commande['total'], 2); ?> FCFA</td>
                                </tr>
                                <?php endwhile; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="dashboard-card">
                    <h5 class="mb-3">Stock faible</h5>
                    <?php
                    $stmt = $conn->query("
                        SELECT p.*, c.nomcategorie 
                        FROM produit p 
                        JOIN categorieproduit c ON p.id_categorie = c.id_categorie 
                        WHERE p.quantite_stock <= p.seuil_reapprovisionnement 
                        ORDER BY p.quantite_stock ASC 
                        LIMIT 5
                    ");
                    while($produit = $stmt->fetch()):
                    ?>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div>
                            <strong><?php echo htmlspecialchars($produit['nomproduit']); ?></strong>
                            <br>
                            <small class="text-muted"><?php echo htmlspecialchars($produit['nomcategorie']); ?></small>
                        </div>
                        <span class="badge bg-danger">
                            Stock: <?php echo $produit['quantite_stock']; ?>
                        </span>
                    </div>
                    <?php endwhile; ?>
                    <a href="stocks.php" class="btn btn-outline-success w-100 mt-3">
                        Gérer les stocks
                    </a>
                </div>
            </div>
        </div>
    </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>

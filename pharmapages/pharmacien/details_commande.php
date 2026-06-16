<?php
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2) {
    header("Location: ../../login.php");
    exit();
}

if(!isset($_GET['id'])) {
    header("Location: ventes_ligne.php");
    exit();
}

$id_commande = $_GET['id'];

// Récupération des détails de la commande
$sql = "SELECT c.*, u.nom, u.prenom, u.email, u.telephone, u.adresse,
        l.modelivraison, l.statutlivraison, l.datelivraison,
        f.id_facture, f.statutfacture
        FROM commande c
        LEFT JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
        LEFT JOIN livraison l ON c.id_commande = l.id_commande
        LEFT JOIN facture f ON c.id_commande = f.id_commande
        WHERE c.id_commande = ?";
$stmt = $conn->prepare($sql);
$stmt->execute([$id_commande]);
$commande = $stmt->fetch();

// Récupération des produits de la commande
$sql = "SELECT d.*, p.nomproduit, p.prixunitaire
        FROM detailscommande d
        JOIN produit p ON d.id_produit = p.id_produit
        WHERE d.id_commande = ?";
$stmt = $conn->prepare($sql);
$stmt->execute([$id_commande]);
$produits = $stmt->fetchAll();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Détails Commande #<?php echo $id_commande; ?> - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        :root {
            --sidebar-width: 280px;
        }
        body {
            min-height: 100vh;
            background-color: #f8f9fa;
        }
        .sidebar {
            width: var(--sidebar-width);
            background: #198754;
            min-height: 100vh;
            position: fixed;
            top: 0;
            left: 0;
            color: white;
        }
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 20px;
        }
        .detail-card {
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
    </style>
</head>
<body>

<main class="main-content">
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h2>Détails de la Commande #<?php echo $id_commande; ?></h2>
            <a href="ventes_ligne.php" class="btn btn-outline-secondary">
                <i class="bi bi-arrow-left"></i> Retour
            </a>
        </div>

        <div class="row">
            <div class="col-md-8">
                <!-- Informations de la commande -->
                <div class="detail-card">
                    <h4 class="mb-3">Informations de la commande</h4>
                    <div class="row">
                        <div class="col-md-6">
                            <p><strong>Date :</strong> <?php echo date('d/m/Y H:i', strtotime($commande['datecommande'])); ?></p>
                            <p><strong>Statut :</strong> 
                                <span class="badge bg-<?php 
                                    echo match($commande['statutcommande']) {
                                        'en attente' => 'warning',
                                        'en cours' => 'info',
                                        'terminée' => 'success',
                                        'rejetée' => 'danger',
                                        default => 'secondary'
                                    };
                                ?>">
                                    <?php echo $commande['statutcommande']; ?>
                                </span>
                            </p>
                            <p><strong>Mode de paiement :</strong> <?php echo $commande['methode_paiement']; ?></p>
                        </div>
                        <div class="col-md-6">
                            <p><strong>Mode de livraison :</strong> <?php echo $commande['modelivraison']; ?></p>
                            <p><strong>Statut livraison :</strong> <?php echo $commande['statutlivraison']; ?></p>
                            <?php if($commande['datelivraison']): ?>
                                <p><strong>Date livraison :</strong> <?php echo date('d/m/Y H:i', strtotime($commande['datelivraison'])); ?></p>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>

                <!-- Liste des produits -->
                <div class="detail-card">
                    <h4 class="mb-3">Produits commandés</h4>
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Produit</th>
                                    <th>Prix unitaire</th>
                                    <th>Quantité</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach($produits as $produit): ?>
                                    <tr>
                                        <td><?php echo $produit['nomproduit']; ?></td>
                                        <td><?php echo number_format($produit['prixunitaire'], 0, ',', ' '); ?> FCFA</td>
                                        <td><?php echo $produit['quantite']; ?></td>
                                        <td><?php echo number_format($produit['totalcommande'], 0, ',', ' '); ?> FCFA</td>
                                    </tr>
                                <?php endforeach; ?>
                                <tr class="table-active">
                                    <td colspan="3" class="text-end"><strong>Total</strong></td>
                                    <td><strong><?php echo number_format($commande['total'], 0, ',', ' '); ?> FCFA</strong></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <!-- Informations client -->
                <div class="detail-card">
                    <h4 class="mb-3">Informations client</h4>
                    <p><strong>Nom :</strong> <?php echo htmlspecialchars($commande['nom'] . ' ' . $commande['prenom']); ?></p>
                    <p><strong>Email :</strong> <?php echo htmlspecialchars($commande['email']); ?></p>
                    <p><strong>Téléphone :</strong> <?php echo htmlspecialchars($commande['telephone']); ?></p>
                    <p><strong>Adresse :</strong> <?php echo htmlspecialchars($commande['adresse']); ?></p>
                </div>

                <!-- Actions -->
                <div class="detail-card">
                    <h4 class="mb-3">Actions</h4>
                    <?php if($commande['statutcommande'] == 'en attente'): ?>
                        <form method="POST" action="ventes_ligne.php" class="mb-2">
                            <input type="hidden" name="id_commande" value="<?php echo $id_commande; ?>">
                            <input type="hidden" name="action" value="valider_commande">
                            <button type="submit" class="btn btn-success w-100" 
                                    onclick="return confirm('Confirmer la validation de cette commande ?')">
                                <i class="bi bi-check-lg"></i> Valider la commande
                            </button>
                        </form>
                        <form method="POST" action="ventes_ligne.php">
                            <input type="hidden" name="id_commande" value="<?php echo $id_commande; ?>">
                            <input type="hidden" name="action" value="rejeter">
                            <button type="submit" class="btn btn-danger w-100" 
                                    onclick="return confirm('Êtes-vous sûr de vouloir rejeter cette commande ?')">
                                <i class="bi bi-x-lg"></i> Rejeter la commande
                            </button>
                        </form>
                    <?php elseif($commande['statutcommande'] == 'en cours'): ?>
                        <form method="POST" action="ventes_ligne.php">
                            <input type="hidden" name="id_commande" value="<?php echo $id_commande; ?>">
                            <input type="hidden" name="action" value="valider_livraison">
                            <button type="submit" class="btn btn-primary w-100" 
                                    onclick="return confirm('Confirmer la livraison ? Cette action mettra à jour les stocks.')">
                                <i class="bi bi-truck"></i> Valider la livraison
                            </button>
                        </form>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>

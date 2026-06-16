<?php
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    redirectTo('../../index.php');
    exit();
}

$client_id = isset($_GET['id']) ? intval($_GET['id']) : 0;

// Fetch client details
$sql_client = "SELECT * FROM utilisateur WHERE id_utilisateur = ? AND idrole = 4";
$stmt = $conn->prepare($sql_client);
$stmt->execute([$client_id]);
$client = $stmt->fetch();

// Fetch client orders
$sql_orders = "SELECT c.*, COUNT(dc.id_details) as total_items 
               FROM commande c 
               LEFT JOIN detailscommande dc ON c.id_commande = dc.id_commande 
               WHERE c.id_utilisateur = ? 
               GROUP BY c.id_commande 
               ORDER BY c.datecommande DESC";
$stmt = $conn->prepare($sql_orders);
$stmt->execute([$client_id]);
$orders = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <div class="card shadow-sm">
        <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
                <h4 class="mb-0">Détails du Client</h4>
                <a href="?page=<?php echo base64_encode('gestionclients'); ?>" class="btn btn-outline-secondary">
                    <i class="fas fa-arrow-left me-2"></i>Retour
                </a>
            </div>
        </div>
        <div class="card-body">
            <div class="row">
                <div class="col-md-4">
                    <div class="card mb-4">
                        <div class="card-body text-center">
                            <i class="fas fa-user-circle fa-5x mb-3 text-secondary"></i>
                            <h5><?php echo $client['nom'] . ' ' . $client['prenom']; ?></h5>
                            <p class="text-muted mb-1"><?php echo $client['email']; ?></p>
                            <p class="text-muted mb-4"><?php echo $client['telephone']; ?></p>
                        </div>
                    </div>
                    
                    <div class="card mb-4">
                        <div class="card-body">
                            <h6 class="card-title">Informations</h6>
                            <ul class="list-group list-group-flush">
                                <li class="list-group-item d-flex justify-content-between align-items-center">
                                    Statut
                                    <span class="badge bg-<?php echo getStatusBadgeClass($client['statut_compte']); ?>">
                                        <?php echo $client['statut_compte']; ?>
                                    </span>
                                </li>
                                <li class="list-group-item d-flex justify-content-between align-items-center">
                                    Date d'inscription
                                    <span><?php echo date('d/m/Y', strtotime($client['datecreation'])); ?></span>
                                </li>
                                <li class="list-group-item">
                                    <strong>Adresse</strong><br>
                                    <?php echo $client['adresse'] ?: 'Non renseignée'; ?>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header">
                            <h5 class="mb-0">Historique des Commandes</h5>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>N° Commande</th>
                                            <th>Date</th>
                                            <th>Articles</th>
                                            <th>Total</th>
                                            <th>Statut</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <?php foreach($orders as $order): ?>
                                            <tr>
                                                <td>#<?php echo $order['id_commande']; ?></td>
                                                <td><?php echo date('d/m/Y', strtotime($order['datecommande'])); ?></td>
                                                <td><?php echo $order['total_items']; ?> articles</td>
                                                <td><?php echo number_format($order['total'], 2); ?> €</td>
                                                <td>
                                                    <span class="badge bg-<?php echo getOrderStatusClass($order['statutcommande']); ?>">
                                                        <?php echo $order['statutcommande']; ?>
                                                    </span>
                                                </td>
                                                <td>
                                                    <a href="?page=<?php echo base64_encode('commande_details'); ?>&id=<?php echo $order['id_commande']; ?>" 
                                                       class="btn btn-sm btn-outline-primary">
                                                        <i class="fas fa-eye"></i>
                                                    </a>
                                                </td>
                                            </tr>
                                        <?php endforeach; ?>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

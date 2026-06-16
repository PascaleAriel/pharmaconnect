<?php
global $conn;
session_name('client_session');
session_start();
require_once '../../config/database.php';


if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    header("Location: ../../login.php");
    exit();
}


$id_client = $_SESSION['user']['id_utilisateur'];
$stmt = $conn->prepare("SELECT * FROM utilisateur WHERE id_utilisateur = ?");
$stmt->execute([$id_client]);
$client = $stmt->fetch();


$stmt = $conn->prepare("SELECT COUNT(*) as count FROM commande WHERE id_utilisateur = ? AND statutcommande IN ('en attente', 'en cours')");
$stmt->execute([$id_client]);
$pending_orders = $stmt->fetch()['count'];


$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messagerie WHERE id_utilisateur = ? AND statutmessage = 'non lu'");
$stmt->execute([$id_client]);
$unread_messages = $stmt->fetch()['count'];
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

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <h2 class="mb-4">Tableau de bord</h2>
        
        <div class="row">
            <div class="col-md-6 col-lg-3">
                <div class="dashboard-card">
                    <h5><i class="bi bi-cart text-success"></i> Commandes en cours</h5>
                    <h3 class="text-success"><?php echo $pending_orders; ?></h3>
                    <a href="historique.php" class="btn btn-sm btn-outline-success mt-2">Voir détails</a>
                </div>
            </div>
            
            <div class="col-md-6 col-lg-3">
                <div class="dashboard-card">
                    <h5><i class="bi bi-chat text-primary"></i> Messages non lus</h5>
                    <h3 class="text-primary"><?php echo $unread_messages; ?></h3>
                    <a href="messagerie.php" class="btn btn-sm btn-outline-primary mt-2">Voir messages</a>
                </div>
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
                                    <th>Date</th>
                                    <th>Statut</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php
                                $stmt = $conn->prepare("SELECT * FROM commande WHERE id_utilisateur = ? ORDER BY datecommande DESC LIMIT 5");
                                $stmt->execute([$id_client]);
                                while($commande = $stmt->fetch()):
                                ?>
                                <tr>
                                    <td>#<?php echo $commande['id_commande']; ?></td>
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
                    <h5 class="mb-3">Actions rapides</h5>
                    <div class="d-grid gap-2">
                        <a href="commande.php" class="btn btn-success">
                            <i class="bi bi-plus-circle"></i> Nouvelle commande
                        </a>
                        <a href="consultation.php" class="btn btn-success">
                <i class="bi bi-calendar-plus"></i> Prendre rendez-vous
            </a>
                        <a href="messagerie.php" class="btn btn-outline-success">
                            <i class="bi bi-chat-dots"></i> Contacter un pharmacien
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>

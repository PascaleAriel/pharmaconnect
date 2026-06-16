<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

// Vérification de la connexion et du rôle
if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header("Location: ../../login.php");
    exit();
}

// Filtres
$statut = isset($_GET['statut']) ? $_GET['statut'] : '';
$date_debut = isset($_GET['date_debut']) ? $_GET['date_debut'] : date('Y-m-01');
$date_fin = isset($_GET['date_fin']) ? $_GET['date_fin'] : date('Y-m-t');

// Requête pour les factures
$sql = "SELECT 
            f.*, 
            c.datecommande, c.modeachat,
            u.nom, u.prenom, u.email,
            p.date_paiement, p.methode_paiement
        FROM facture f
        LEFT JOIN commande c ON f.id_commande = c.id_commande
        LEFT JOIN utilisateur u ON f.id_utilisateur = u.id_utilisateur
        LEFT JOIN paiement p ON f.id_facture = p.id_facture
        WHERE 1=1";

if($statut) {
    $sql .= " AND f.statutfacture = :statut";
}
$sql .= " AND f.datefacture BETWEEN :date_debut AND :date_fin ORDER BY f.datefacture DESC";

$stmt = $conn->prepare($sql);
if($statut) {
    $stmt->bindParam(':statut', $statut);
}
$stmt->bindParam(':date_debut', $date_debut);
$stmt->bindParam(':date_fin', $date_fin);
$stmt->execute();
$factures = $stmt->fetchAll();

// Statistiques
$stats = $conn->query("
    SELECT 
        COUNT(*) as total_factures,
        SUM(CASE WHEN statutfacture = 'payée' THEN 1 ELSE 0 END) as factures_payees,
        SUM(CASE WHEN statutfacture = 'non payée' THEN 1 ELSE 0 END) as factures_impayees,
        SUM(montanttotal) as montant_total,
        SUM(CASE WHEN statutfacture = 'non payée' THEN montanttotal ELSE 0 END) as montant_impayes
    FROM facture
    WHERE datefacture BETWEEN '$date_debut' AND '$date_fin'
")->fetch(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gestion des Factures - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 2rem;
        }
        .stat-card {
            background: white;
            border-radius: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.05);
            transition: transform 0.3s ease;
        }
        .stat-card:hover {
            transform: translateY(-5px);
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<!-- Contenu Principal -->
<main class="main-content">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
            <h2 class="mb-1">Gestion des Factures</h2>
            <nav aria-label="breadcrumb">
                <ol class="breadcrumb">
                    <li class="breadcrumb-item"><a href="indexcomptable.php">Tableau de bord</a></li>
                    <li class="breadcrumb-item active">Factures</li>
                </ol>
            </nav>
        </div>
    </div>

    <!-- Statistiques -->
    <div class="row g-4 mb-4">
        <div class="col-md-3">
            <div class="stat-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <p class="text-muted mb-2">Total Factures</p>
                        <h3 class="mb-0"><?= number_format($stats['total_factures']) ?></h3>
                    </div>
                    <div class="fs-1 text-primary">
                        <i class="bi bi-receipt"></i>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="stat-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <p class="text-muted mb-2">Factures Payées</p>
                        <h3 class="mb-0"><?= number_format($stats['factures_payees']) ?></h3>
                    </div>
                    <div class="fs-1 text-success">
                        <i class="bi bi-check-circle"></i>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="stat-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <p class="text-muted mb-2">Factures Impayées</p>
                        <h3 class="mb-0"><?= number_format($stats['factures_impayees']) ?></h3>
                    </div>
                    <div class="fs-1 text-warning">
                        <i class="bi bi-exclamation-circle"></i>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="stat-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <p class="text-muted mb-2">Montant Total</p>
                        <h3 class="mb-0"><?= number_format($stats['montant_total']) ?> FCFA</h3>
                    </div>
                    <div class="fs-1 text-info">
                        <i class="bi bi-cash"></i>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Filtres et Table -->
    <div class="card shadow-sm">
        <div class="card-body">
            <!-- Filtres -->
            <form class="row g-3 mb-4">
                <div class="col-md-4">
                    <label class="form-label">Statut</label>
                    <select class="form-select" name="statut">
                        <option value="">Tous</option>
                        <option value="payée" <?= $statut == 'payée' ? 'selected' : '' ?>>Payée</option>
                        <option value="non payée" <?= $statut == 'non payée' ? 'selected' : '' ?>>Non payée</option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Date début</label>
                    <input type="date" class="form-control" name="date_debut" value="<?= $date_debut ?>">
                </div>
                <div class="col-md-3">
                    <label class="form-label">Date fin</label>
                    <input type="date" class="form-control" name="date_fin" value="<?= $date_fin ?>">
                </div>
                <div class="col-md-2">
                    <label class="form-label">&nbsp;</label>
                    <button type="submit" class="btn btn-primary w-100">Filtrer</button>
                </div>
            </form>

            <!-- Table -->
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>N° Facture</th>
                            <th>Client</th>
                            <th>Date</th>
                            <th>Montant</th>
                            <th>Statut</th>
                            <th>Paiement</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach($factures as $facture): ?>
                            <tr>
                                <td>#<?= $facture['id_facture'] ?></td>
                                <td>
                                    <div><?= $facture['nom'] . ' ' . $facture['prenom'] ?></div>
                                    <small class="text-muted"><?= $facture['email'] ?></small>
                                </td>
                                <td><?= date('d/m/Y', strtotime($facture['datefacture'])) ?></td>
                                <td><?= number_format($facture['montanttotal']) ?> FCFA</td>
                                <td>
                                    <span class="badge bg-<?= $facture['statutfacture'] == 'payée' ? 'success' : 'warning' ?>">
                                        <?= ucfirst($facture['statutfacture'] ?? 'En attente') ?>
                                    </span>
                                </td>
                                <td>
                                    <?php if($facture['date_paiement']): ?>
                                        <div><?= date('d/m/Y', strtotime($facture['date_paiement'])) ?></div>
                                        <small class="text-muted"><?= $facture['methode_paiement'] ?></small>
                                    <?php else: ?>
                                        <span class="text-muted">-</span>
                                    <?php endif; ?>
                                </td>
                                <td>
                                    <div class="btn-group">
                                        <a href="view_facture.php?id=<?= $facture['id_facture'] ?>" 
                                           class="btn btn-sm btn-outline-primary">
                                            <i class="bi bi-eye"></i>
                                        </a>
                                        <a href="print_facture.php?id=<?= $facture['id_facture'] ?>" 
                                           class="btn btn-sm btn-outline-success" target="_blank">
                                            <i class="bi bi-printer"></i>
                                        </a>
                                        <?php if($facture['statutfacture'] == 'non payée'): ?>
                                            <button class="btn btn-sm btn-outline-warning" 
                                                    onclick="registerPayment(<?= $facture['id_facture'] ?>, <?= $facture['montanttotal'] ?>)">
                                                <i class="bi bi-cash"></i>
                                            </button>
                                        <?php endif; ?>
                                    </div>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</main>

<!-- Modal Paiement -->
<div class="modal fade" id="paymentModal" tabindex="-1">
    <div class="modal-dialog">
    <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Enregistrer un paiement</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="paymentForm">
                    <input type="hidden" id="factureId" name="facture_id">
                    <div class="mb-3">
                        <label class="form-label">Montant</label>
                        <input type="number" class="form-control" id="montant" name="montant" readonly>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Méthode de paiement</label>
                        <select class="form-select" name="methode_paiement" required>
                            <option value="Carte">Carte bancaire</option>
                            <option value="Espèces">Espèces</option>
                            <option value="Virement">Virement bancaire</option>
                            <option value="Assurance">Assurance</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-success w-100">Valider le paiement</button>
                </form>
            </div>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
function registerPayment(id, montant) {
    document.getElementById('factureId').value = id;
    document.getElementById('montant').value = montant;
    new bootstrap.Modal(document.getElementById('paymentModal')).show();
}

document.getElementById('paymentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    
    fetch('process_payment.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            location.reload();
        } else {
            alert('Erreur: ' + data.message);
        }
    });
});

// Initialisation des tooltips Bootstrap
const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
});
</script>

</body>
</html>

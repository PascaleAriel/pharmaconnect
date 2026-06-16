<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header("Location: ../../login.php");
    exit();
}

$current_page = 'reapprovisionnements';

// Filters
$statut = isset($_GET['statut']) ? $_GET['statut'] : '';
$date_debut = isset($_GET['date_debut']) ? $_GET['date_debut'] : date('Y-m-01');
$date_fin = isset($_GET['date_fin']) ? $_GET['date_fin'] : date('Y-m-t');

// Main query with filters
$sql = "SELECT r.*, p.nomproduit, p.prixunitaire, p.fabricant, p.quantite_stock,
        (r.quantitereap * p.prixunitaire) as cout_total,
        u.nom as validateur_nom, u.prenom as validateur_prenom
        FROM reapprovisionnement r
        JOIN produit p ON r.id_produit = p.id_produit
        LEFT JOIN utilisateur u ON r.id_validateur = u.id_utilisateur
        WHERE 1=1";

if($statut) {
    $sql .= " AND r.statut = :statut";
}
$sql .= " AND r.date BETWEEN :date_debut AND :date_fin ORDER BY r.date DESC";

$stmt = $conn->prepare($sql);
if($statut) {
    $stmt->bindParam(':statut', $statut);
}
$stmt->bindParam(':date_debut', $date_debut);
$stmt->bindParam(':date_fin', $date_fin);
$stmt->execute();
$reappros = $stmt->fetchAll();

// Statistics
$stats = $conn->query("
    SELECT 
        COUNT(*) as total_reappro,
        SUM(CASE WHEN statut = 'validé' THEN 1 ELSE 0 END) as valides,
        SUM(CASE WHEN statut = 'reçu' THEN 1 ELSE 0 END) as recus,
        SUM(CASE WHEN statut = 'en_attente' THEN 1 ELSE 0 END) as en_attente,
        SUM(r.quantitereap * p.prixunitaire) as cout_total
    FROM reapprovisionnement r
    JOIN produit p ON r.id_produit = p.id_produit
    WHERE r.date BETWEEN '$date_debut' AND '$date_fin'
")->fetch(PDO::FETCH_ASSOC);

// AJAX actions handler
if(isset($_POST['action'])) {
    $response = ['success' => false, 'message' => ''];
    
    try {
        $conn->beginTransaction();
        
        switch($_POST['action']) {
            case 'validate':
                $stmt = $conn->prepare("
                    UPDATE reapprovisionnement 
                    SET statut = 'validé', 
                        date_validation = NOW(),
                        id_validateur = ?
                    WHERE id = ?
                ");
                $stmt->execute([$_SESSION['user']['id_utilisateur'], $_POST['id']]);
                $response['success'] = true;
                $response['message'] = 'Commande validée avec succès';
                break;

            case 'confirmReception':
                // Update status
                $stmt = $conn->prepare("
                    UPDATE reapprovisionnement 
                    SET statut = 'reçu'
                    WHERE id = ?
                ");
                $stmt->execute([$_POST['id']]);
                
                // Update stock quantity
                $stmt = $conn->prepare("
                    UPDATE produit p 
                    JOIN reapprovisionnement r ON p.id_produit = r.id_produit 
                    SET p.quantite_stock = p.quantite_stock + r.quantitereap 
                    WHERE r.id = ?
                ");
                $stmt->execute([$_POST['id']]);
                
                $response['success'] = true;
                $response['message'] = 'Réception confirmée avec succès';
                break;

            case 'getDetails':
                $stmt = $conn->prepare("
                    SELECT r.*, p.nomproduit, p.prixunitaire, p.fabricant, 
                           p.quantite_stock, p.code_barre,
                           (r.quantitereap * p.prixunitaire) as cout_total,
                           u.nom as validateur_nom, u.prenom as validateur_prenom
                    FROM reapprovisionnement r
                    JOIN produit p ON r.id_produit = p.id_produit
                    LEFT JOIN utilisateur u ON r.id_validateur = u.id_utilisateur
                    WHERE r.id = ?
                ");
                $stmt->execute([$_POST['id']]);
                $response['data'] = $stmt->fetch(PDO::FETCH_ASSOC);
                $response['success'] = true;
                break;
        }
        
        $conn->commit();
    } catch(Exception $e) {
        $conn->rollBack();
        $response['message'] = $e->getMessage();
    }
    
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}

function getBadgeColor($statut) {
    return match($statut) {
        'en_attente' => 'warning',
        'validé' => 'info',
        'reçu' => 'success',
        'refusé' => 'danger',
        default => 'secondary'
    };
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réapprovisionnements - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.4/css/dataTables.bootstrap5.min.css">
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
        @media print {
            .no-print {
                display: none !important;
            }
            .main-content {
                margin-left: 0 !important;
            }
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <!-- Header -->
        <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
                <h2 class="mb-1">Gestion des Réapprovisionnements</h2>
                <nav aria-label="breadcrumb">
                    <ol class="breadcrumb">
                        <li class="breadcrumb-item"><a href="indexcomptable.php">Tableau de bord</a></li>
                        <li class="breadcrumb-item active">Réapprovisionnements</li>
                    </ol>
                </nav>
            </div>
            <!--<div class="d-flex gap-2 no-print">
                <button class="btn btn-primary" onclick="exportData()">
                    <i class="bi bi-file-earmark-excel me-2"></i>Exporter
                </button>
                <button class="btn btn-secondary" onclick="window.print()">
                    <i class="bi bi-printer me-2"></i>Imprimer
                </button>
            </div>-->
        </div>

        <!-- Statistics -->
        <div class="row g-4 mb-4">
            <div class="col-md-3">
                <div class="stat-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <p class="text-muted mb-2">Total Commandes</p>
                            <h3 class="mb-0"><?= number_format($stats['total_reappro']) ?></h3>
                        </div>
                        <div class="fs-1 text-primary">
                            <i class="bi bi-box-seam"></i>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <p class="text-muted mb-2">Validées</p>
                            <h3 class="mb-0">
                            <?= isset($stats['valides']) ? number_format((float) $stats['valides']) : '0' ?>
                            </h3>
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
                            <p class="text-muted mb-2">En Attente</p>
                            <h3 class="mb-0"><?= isset($stats['en_attente']) ? number_format((float) $stats['en_attente']) : '0' ?></h3>
                        </div>
                        <div class="fs-1 text-warning">
                            <i class="bi bi-clock"></i>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <p class="text-muted mb-2">Coût Total</p>
                            <h3 class="mb-0"><?= isset($stats['cout_total']) ? number_format((float) $stats['cout_total']) : '0' ?> FCFA</h3>
                        </div>
                        <div class="fs-1 text-info">
                            <i class="bi bi-currency-exchange"></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Filters -->
        <div class="card shadow-sm mb-4 no-print">
            <div class="card-body">
                <form class="row g-3">
                    <div class="col-md-4">
                        <label class="form-label">Statut</label>
                        <select class="form-select" name="statut">
                            <option value="">Tous</option>
                            <option value="en_attente" <?= $statut == 'en_attente' ? 'selected' : '' ?>>En attente</option>
                            <option value="validé" <?= $statut == 'validé' ? 'selected' : '' ?>>Validé</option>
                            <option value="reçu" <?= $statut == 'reçu' ? 'selected' : '' ?>>Reçu</option>
                            <option value="refusé" <?= $statut == 'refusé' ? 'selected' : '' ?>>Refusé</option>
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
                        <button type="submit" class="btn btn-primary w-100">
                            <i class="bi bi-filter me-2"></i>Filtrer
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Table -->
        <div class="card shadow-sm">
            <div class="card-body">
                <div class="table-responsive">
                    <table id="reapproTable" class="table table-striped">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Produit</th>
                                <th>Fabricant</th>
                                <th>Quantité</th>
                                <th>Prix Unitaire</th>
                                <th>Coût Total</th>
                                <th>Statut</th>
                                <th class="no-print">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($reappros as $reappro): ?>
                            <tr>
                                <td><?= date('d/m/Y H:i', strtotime($reappro['date'])) ?></td>
                                <td><?= $reappro['nomproduit'] ?></td>
                                <td><?= $reappro['fabricant'] ?></td>
                                <td><?= $reappro['quantitereap'] ?></td>
                                <td><?= number_format($reappro['prixunitaire']) ?> FCFA</td>
                                <td><?= number_format($reappro['cout_total']) ?> FCFA</td>
                                <td>
                                    <span class="badge bg-<?= getBadgeColor($reappro['statut']) ?>">
                                        <?= ucfirst($reappro['statut']) ?>
                                    </span>
                                </td>
                                <td class="no-print">
                                    <div class="btn-group">
                                        <?php if($reappro['statut'] == 'en_attente'): ?>
                                            <button class="btn btn-sm btn-success" onclick="validateReappro(<?= $reappro['id'] ?>)">
                                                <i class="bi bi-check-lg"></i>
                                            </button>
                                        <?php elseif($reappro['statut'] == 'validé'): ?>
                                            <button class="btn btn-sm btn-primary" onclick="confirmReception(<?= $reappro['id'] ?>)">
                                                <i class="bi bi-box-seam"></i>
                                            </button>
                                        <?php endif; ?>
                                        <button class="btn btn-sm btn-info" onclick="viewDetails(<?= $reappro['id'] ?>)">
                                        <i class="bi bi-eye"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</main>

<!-- Details Modal -->
<div class="modal fade" id="detailsModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Détails du réapprovisionnement</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <!-- Content loaded dynamically -->
            </div>
        </div>
    </div>
</div>

<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.datatables.net/1.13.4/js/jquery.dataTables.min.js"></script>
<script src="https://cdn.datatables.net/1.13.4/js/dataTables.bootstrap5.min.js"></script>

<script>
$(document).ready(function() {
    $('#reapproTable').DataTable({
        language: {
            url: '//cdn.datatables.net/plug-ins/1.13.4/i18n/fr-FR.json'
        },
        order: [[0, 'desc']]
    });
});

function validateReappro(id) {
    if(confirm('Voulez-vous valider ce réapprovisionnement ?')) {
        $.post('', {
            action: 'validate',
            id: id
        }).done(function(response) {
            if(response.success) {
                location.reload();
            } else {
                alert('Erreur: ' + response.message);
            }
        });
    }
}

function confirmReception(id) {
    if(confirm('Confirmez-vous la réception de ce réapprovisionnement ?')) {
        $.post('', {
            action: 'confirmReception',
            id: id
        }).done(function(response) {
            if(response.success) {
                location.reload();
            } else {
                alert('Erreur: ' + response.message);
            }
        });
    }
}

function viewDetails(id) {
    $.post('', {
        action: 'getDetails',
        id: id
    }).done(function(response) {
        if(response.success) {
            const data = response.data;
            let html = `
                <div class="table-responsive">
                    <table class="table table-bordered">
                        <tr>
                            <th class="w-25">Produit:</th>
                            <td>${data.nomproduit}</td>
                        </tr>
                        <tr>
                            <th>Code barre:</th>
                            <td>${data.code_barre}</td>
                        </tr>
                        <tr>
                            <th>Fabricant:</th>
                            <td>${data.fabricant}</td>
                        </tr>
                        <tr>
                            <th>Quantité demandée:</th>
                            <td>${data.quantitereap}</td>
                        </tr>
                        <tr>
                            <th>Stock actuel:</th>
                            <td>${data.quantite_stock}</td>
                        </tr>
                        <tr>
                            <th>Prix unitaire:</th>
                            <td>${new Intl.NumberFormat('fr-FR').format(data.prixunitaire)} FCFA</td>
                        </tr>
                        <tr>
                            <th>Coût total:</th>
                            <td>${new Intl.NumberFormat('fr-FR').format(data.cout_total)} FCFA</td>
                        </tr>
                        <tr>
                            <th>Date demande:</th>
                            <td>${new Date(data.date).toLocaleString('fr-FR')}</td>
                        </tr>
                        <tr>
                            <th>Statut:</th>
                            <td><span class="badge bg-${getBadgeColorJS(data.statut)}">${data.statut}</span></td>
                        </tr>
                        ${data.validateur_nom ? `
                        <tr>
                            <th>Validé par:</th>
                            <td>${data.validateur_nom} ${data.validateur_prenom}</td>
                        </tr>
                        ` : ''}
                    </table>
                </div>
            `;
            $('#detailsModal .modal-body').html(html);
            new bootstrap.Modal('#detailsModal').show();
        }
    });
}

function getBadgeColorJS(statut) {
    switch(statut) {
        case 'en_attente': return 'warning';
        case 'validé': return 'info';
        case 'reçu': return 'success';
        case 'refusé': return 'danger';
        default: return 'secondary';
    }
}

function exportData() {
    window.location.href = 'export_reappro.php' + window.location.search;
}
</script>
</body>
</html>

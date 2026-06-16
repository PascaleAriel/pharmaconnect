<?php
session_name('pharma_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2) {
    header("Location: ../../login.php");
    exit();
}

if(isset($_POST['action'])) {
    header('Content-Type: application/json');
    $response = ['success' => false, 'message' => ''];
    
    try {
        switch($_POST['action']) {
            case 'updateStatus':
                $conn->beginTransaction();
                
                $sql = "UPDATE commande SET statutcommande = ? WHERE id_commande = ?";
                $stmt = $conn->prepare($sql);
                $success = $stmt->execute([$_POST['status'], $_POST['id_commande']]);

                if($success) {
                    switch($_POST['status']) {
                        case 'en cours':
                            $sql = "UPDATE facture SET statutfacture = 'non payée' WHERE id_commande = ?";
                            $stmt = $conn->prepare($sql);
                            $stmt->execute([$_POST['id_commande']]);
                            break;

                            case 'terminée':
                                // Vérifie si une facture existe déjà
                                $stmt = $conn->prepare("SELECT id_facture FROM facture WHERE id_commande = ?");
                                $stmt->execute([$_POST['id_commande']]);
                                $facture = $stmt->fetch();
                                
                                if (!$facture) {
                                    // Création de la nouvelle facture
                                    $stmt = $conn->prepare("
                                        INSERT INTO facture (id_commande, id_utilisateur, datefacture, montanttotal, statutfacture)
                                        SELECT id_commande, id_utilisateur, NOW(), total, 'payée'
                                        FROM commande 
                                        WHERE id_commande = ?
                                    ");
                                    $stmt->execute([$_POST['id_commande']]);
                                } else {
                                    // Mise à jour du statut de la facture existante
                                    $sql = "UPDATE facture SET statutfacture = 'payée' WHERE id_commande = ?";
                                    $stmt = $conn->prepare($sql);
                                    $stmt->execute([$_POST['id_commande']]);
                                }
                            
                                // Mise à jour des stocks
                                $sql = "UPDATE produit p 
                                        JOIN detailscommande dc ON p.id_produit = dc.id_produit 
                                        SET p.quantite_stock = p.quantite_stock - dc.quantite 
                                        WHERE dc.id_commande = ?";
                                $stmt = $conn->prepare($sql);
                                $stmt->execute([$_POST['id_commande']]);
                                break;                            

                        case 'rejetée':
                            $sql = "INSERT INTO notification (id_utilisateur, type_notification, contenu) 
                                    SELECT id_utilisateur, 'commande', ? 
                                    FROM commande WHERE id_commande = ?";
                            $stmt = $conn->prepare($sql);
                            $stmt->execute([
                                "Commande N°{$_POST['id_commande']} rejetée: {$_POST['motif']}",
                                $_POST['id_commande']
                            ]);
                            break;
                    }
                }
                
                $conn->commit();
                $response['success'] = true;
                $response['message'] = 'Statut mis à jour avec succès';
                break;
                
            case 'getDetails':
                $sql = "SELECT dc.*, p.nomproduit, p.prixunitaire 
                        FROM detailscommande dc
                        JOIN produit p ON dc.id_produit = p.id_produit 
                        WHERE dc.id_commande = ?";
                $stmt = $conn->prepare($sql);
                $stmt->execute([$_POST['id_commande']]);
                $response['success'] = true;
                $response['data'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
                break;

            case 'getFacture':
                $sql = "SELECT c.*, u.nom, u.prenom, u.adresse, u.telephone,
                        dc.*, p.nomproduit, p.prixunitaire
                        FROM commande c
                        LEFT JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
                        JOIN detailscommande dc ON c.id_commande = dc.id_commande
                        JOIN produit p ON dc.id_produit = p.id_produit
                        WHERE c.id_commande = ?";
                $stmt = $conn->prepare($sql);
                $stmt->execute([$_POST['id_commande']]);
                $response['success'] = true;
                $response['data'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
                break;
        }
    } catch(Exception $e) {
        if(isset($conn)) $conn->rollBack();
        $response['message'] = "Erreur: " . $e->getMessage();
    }
    
    echo json_encode($response);
    exit;
}

$sql = "SELECT c.*, u.nom, u.prenom, u.email, u.telephone, u.adresse,
        f.statutfacture, f.id_facture, l.modelivraison, l.statutlivraison
        FROM commande c
        LEFT JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
        LEFT JOIN facture f ON c.id_commande = f.id_commande
        LEFT JOIN livraison l ON c.id_commande = l.id_commande
        WHERE c.modeachat = 'en ligne'
        ORDER BY c.datecommande DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$commandes = $stmt->fetchAll(PDO::FETCH_ASSOC);

function getStatusColor($status) {
    return match($status) {
        'en attente' => 'warning',
        'en cours' => 'info',
        'terminée' => 'success',
        'annulée', 'rejetée' => 'danger',
        default => 'secondary'
    };
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ventes en ligne - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.4/css/jquery.dataTables.min.css">
    <style>
        body {
            min-height: 100vh;
            background-color: #f8f9fa;
        }
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 20px;
        }
        .card {
            transition: transform 0.2s;
            box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
        }
        .card:hover {
            transform: translateY(-5px);
        }
    </style>
</head>
<body>

<?php include('side.php'); ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="row mb-4">
            <div class="col-md-3">
                <div class="card bg-primary text-white">
                    <div class="card-body">
                        <h6>Total Commandes</h6>
                        <h3><?= count($commandes) ?></h3>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card bg-success text-white">
                    <div class="card-body">
                        <h6>Commandes en attente</h6>
                        <h3><?= count(array_filter($commandes, fn($c) => $c['statutcommande'] == 'en attente')) ?></h3>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card bg-info text-white">
                    <div class="card-body">
                        <h6>Chiffre d'affaires</h6>
                        <h3><?= number_format(array_sum(array_column($commandes, 'total')), 0, ',', ' ') ?> FCFA</h3>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card bg-warning text-dark">
                    <div class="card-body">
                        <h6>Livraisons en cours</h6>
                        <h3><?= count(array_filter($commandes, fn($c) => $c['statutlivraison'] == 'en cours')) ?></h3>
                    </div>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-header bg-white">
                <h5 class="mb-0">Liste des commandes en ligne</h5>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table id="commandesTable" class="table table-hover">
                        <thead>
                            <tr>
                                <th>N° Commande</th>
                                <th>Date</th>
                                <th>Client</th>
                                <th>Mode livraison</th>
                                <th>Total</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($commandes as $commande): ?>
                            <tr>
                                <td><?= $commande['id_commande'] ?></td>
                                <td><?= date('d/m/Y H:i', strtotime($commande['datecommande'])) ?></td>
                                <td>
                                    <?= htmlspecialchars($commande['prenom'] . ' ' . $commande['nom']) ?><br>
                                    <small class="text-muted"><?= htmlspecialchars($commande['email']) ?></small>
                                </td>
                                <td><?= $commande['modelivraison'] ?? 'Non défini' ?></td>
                                <td><?= number_format($commande['total'], 0, ',', ' ') ?> FCFA</td>
                                <td>
                                    <span class="badge bg-<?= getStatusColor($commande['statutcommande']) ?>">
                                        <?= ucfirst($commande['statutcommande']) ?>
                                    </span>
                                </td>
                                <td>
                                    <?php if($commande['statutcommande'] === 'en attente'): ?>
                                        <button class="btn btn-sm btn-success" onclick="validateOrder(<?= $commande['id_commande'] ?>)" title="Valider la commande">
                                            <i class="bi bi-check-lg"></i>
                                        </button>
                                    <?php elseif($commande['statutcommande'] === 'en cours'): ?>
                                        <button class="btn btn-sm btn-success" onclick="confirmPayment(<?= $commande['id_commande'] ?>)" title="Confirmer le paiement">
                                            <i class="bi bi-cash"></i>
                                        </button>
                                    <?php endif; ?>
                                    
                                    <?php if($commande['statutcommande'] === 'en attente'): ?>
                                        <button class="btn btn-sm btn-danger" onclick="rejectOrder(<?= $commande['id_commande'] ?>)" title="Rejeter">
                                            <i class="bi bi-x-lg"></i>
                                        </button>
                                    <?php endif; ?>
                                    
                                    <button class="btn btn-sm btn-info" onclick="viewDetails(<?= $commande['id_commande'] ?>)" title="Voir détails">
                                        <i class="bi bi-eye"></i>
                                    </button>
                                    
                                    <button class="btn btn-sm btn-secondary" onclick="printFacture(<?= $commande['id_commande'] ?>)" title="Imprimer facture">
                                        <i class="bi bi-printer"></i>
                                    </button>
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

<!-- Modal Détails -->
<div class="modal fade" id="detailsModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Détails de la commande #<span id="commandeId"></span></h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <!-- Contenu chargé dynamiquement -->
            </div>
        </div>
    </div>
</div>

<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.datatables.net/1.13.4/js/jquery.dataTables.min.js"></script>

<script>
$(document).ready(function() {
    $('#commandesTable').DataTable({
        language: {
            url: '//cdn.datatables.net/plug-ins/1.13.4/i18n/fr-FR.json'
        },
        order: [[1, 'desc']]
    });
});

function validateOrder(id_commande) {
    updateOrderStatus(id_commande, 'en cours');
}

function confirmPayment(id_commande) {
    updateOrderStatus(id_commande, 'terminée');
}

function updateOrderStatus(id_commande, status) {
    const messages = {
        'en cours': 'Valider cette commande ?',
        'terminée': 'Confirmer le paiement ?',
        'rejetée': 'Rejeter cette commande ?'
    };
    
    if(!confirm(messages[status])) return;
    
    $.ajax({
        url: window.location.href,
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'updateStatus',
            id_commande: id_commande,
            status: status
        },
        success: function(response) {
            if(response.success) {
                alert('Statut mis à jour avec succès');
                location.reload();
            } else {
                alert('Erreur: ' + response.message);
            }
        }
    });
}

function rejectOrder(id_commande) {
    const motif = prompt('Motif du rejet:');
    if(!motif) return;
    
    $.ajax({
        url: window.location.href,
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'updateStatus',
            id_commande: id_commande,
            status: 'rejetée',
            motif: motif
        },
        success: function(response) {
            if(response.success) {
                alert('Commande rejetée avec succès');
                location.reload();
            } else {
                alert('Erreur: ' + response.message);
            }
        }
    });
}

function viewDetails(id_commande) {
    $('#commandeId').text(id_commande);
    $.ajax({
        url: window.location.href,
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'getDetails',
            id_commande: id_commande
        },
        success: function(response) {
            if(response.success) {
                const total = response.data.reduce((sum, item) => sum + parseFloat(item.totalcommande), 0);
                let html = `
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th>Produit</th>
                                    <th>Quantité</th>
                                    <th>Prix unitaire</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${response.data.map(item => `
                                    <tr>
                                        <td>${item.nomproduit}</td>
                                        <td>${item.quantite}</td>
                                        <td>${item.prixunitaire} FCFA</td>
                                        <td>${item.totalcommande} FCFA</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th colspan="3" class="text-end">Total</th>
                                    <th>${total} FCFA</th>
                                </tr>
                            </tfoot>
                        </table>
                    </div>`;
                
                $('#detailsModal .modal-body').html(html);
                $('#detailsModal').modal('show');
            }
        }
    });
}

function printFacture(id_commande) {
    $.ajax({
        url: window.location.href,
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'getFacture',
            id_commande: id_commande
        },
        success: function(response) {
            if(response.success && response.data.length > 0) {
                const commande = response.data[0];
                const total = response.data.reduce((sum, item) => sum + parseFloat(item.totalcommande), 0);
                
                const printWindow = window.open('', '', 'width=800,height=600');
                const html = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <title>Facture #${id_commande}</title>
                        <style>
                            body { font-family: Arial, sans-serif; padding: 20px; }
                            .header { text-align: center; margin-bottom: 30px; }
                            .details { margin-bottom: 20px; }
                            table { width: 100%; border-collapse: collapse; }
                            th, td { padding: 8px; border: 1px solid #ddd; }
                            .total { text-align: right; margin-top: 20px; }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h2>FACTURE</h2>
                            <p>N° ${id_commande}</p>
                        </div>
                        <div class="details">
                            <p><strong>Client:</strong> ${commande.prenom} ${commande.nom}</p>
                            <p><strong>Adresse:</strong> ${commande.adresse}</p>
                            <p><strong>Date:</strong> ${new Date(commande.datecommande).toLocaleDateString()}</p>
                        </div>
                        <table>
                            <thead>
                                <tr>
                                    <th>Produit</th>
                                    <th>Quantité</th>
                                    <th>Prix unitaire</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${response.data.map(item => `
                                    <tr>
                                        <td>${item.nomproduit}</td>
                                        <td>${item.quantite}</td>
                                        <td>${item.prixunitaire} FCFA</td>
                                        <td>${item.totalcommande} FCFA</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th colspan="3">Total</th>
                                    <th>${total} FCFA</th>
                                </tr>
                            </tfoot>
                        </table>
                    </body>
                    </html>
                `;
                
                printWindow.document.write(html);
                printWindow.document.close();
                printWindow.print();
            }
        }
    });
}
</script>

</body>
</html>

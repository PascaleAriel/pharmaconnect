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

// Récupération des commandes avec leurs factures
$stmt = $conn->prepare("
    SELECT c.*, l.modelivraison, l.statutlivraison, f.id_facture, f.statutfacture 
    FROM commande c 
    LEFT JOIN livraison l ON c.id_commande = l.id_commande 
    LEFT JOIN facture f ON c.id_commande = f.id_commande
    WHERE c.id_utilisateur = ? 
    ORDER BY c.datecommande DESC
");
$stmt->execute([$id_client]);
$commandes = $stmt->fetchAll();

// Notifications
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM commande WHERE id_utilisateur = ? AND statutcommande IN ('en attente', 'en cours')");
$stmt->execute([$id_client]);
$pending_orders = $stmt->fetch()['count'];

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messagerie WHERE id_utilisateur = ? AND statutmessage = 'non lu'");
$stmt->execute([$id_client]);
$unread_messages = $stmt->fetch()['count'];

// Traitement AJAX
if(isset($_POST['action'])) {
    $response = ['success' => false, 'message' => ''];
    
    try {
        switch($_POST['action']) {
            case 'getDetails':
                $stmt = $conn->prepare("
                    SELECT dc.*, p.nomproduit, p.prixunitaire 
                    FROM detailscommande dc 
                    JOIN produit p ON dc.id_produit = p.id_produit 
                    WHERE dc.id_commande = ?
                ");
                $stmt->execute([$_POST['id_commande']]);
                $response['success'] = true;
                $response['data'] = $stmt->fetchAll();
                break;

            case 'cancelOrder':
                $stmt = $conn->prepare("
                    UPDATE commande 
                    SET statutcommande = 'annulée' 
                    WHERE id_commande = ? AND id_utilisateur = ? AND statutcommande = 'en attente'
                ");
                $stmt->execute([$_POST['id_commande'], $id_client]);
                $response['success'] = true;
                $response['message'] = 'Commande annulée avec succès';
                break;

            case 'updateOrder':
                $conn->beginTransaction();
                
                // Vérification des stocks disponibles
                foreach($_POST['produits'] as $produit) {
                    $stmt = $conn->prepare("
                        SELECT quantite_stock 
                        FROM produit 
                        WHERE id_produit = ?
                    ");
                    $stmt->execute([$produit['id_produit']]);
                    $stock = $stmt->fetch()['quantite_stock'];
                    
                    if($stock < $produit['quantite']) {
                        throw new Exception("Stock insuffisant pour certains produits");
                    }
                }
                
                // Mise à jour des détails de la commande
                foreach($_POST['produits'] as $produit) {
                    $stmt = $conn->prepare("
                        UPDATE detailscommande 
                        SET quantite = ?, 
                            totalcommande = ? 
                        WHERE id_commande = ? 
                        AND id_produit = ?
                    ");
                    $stmt->execute([
                        $produit['quantite'],
                        $produit['quantite'] * $produit['prix'],
                        $_POST['id_commande'],
                        $produit['id_produit']
                    ]);
                }
                
                // Mise à jour du total de la commande
                $stmt = $conn->prepare("
                    UPDATE commande 
                    SET total = ? 
                    WHERE id_commande = ?
                ");
                $stmt->execute([$_POST['total'], $_POST['id_commande']]);
                
                $conn->commit();
                $response['success'] = true;
                $response['message'] = 'Commande mise à jour avec succès';
                break;
        }
    } catch(Exception $e) {
        if(isset($conn)) $conn->rollBack();
        $response['message'] = $e->getMessage();
    }
    
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Historique des Commandes - PharmaCare</title>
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
        .order-card {
            transition: transform 0.2s;
        }
        .order-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h2>Mes Commandes</h2>
            <a href="commande.php" class="btn btn-success">
                <i class="bi bi-plus-circle"></i> Nouvelle commande
            </a>
        </div>

        <div class="row">
            <?php foreach($commandes as $commande): ?>
                <div class="col-md-6 mb-4">
                    <div class="card order-card">
                        <div class="card-header bg-white d-flex justify-content-between align-items-center">
                            <h5 class="mb-0">Commande #<?= $commande['id_commande'] ?></h5>
                            <?php
                            $statusClass = match($commande['statutcommande']) {
                                'en attente' => 'warning',
                                'en cours' => 'info',
                                'terminée' => 'success',
                                'annulée' => 'danger',
                                default => 'secondary'
                            };
                            ?>
                            <span class="badge bg-<?= $statusClass ?>"><?= $commande['statutcommande'] ?></span>
                        </div>
                        <div class="card-body">
                            <div class="mb-3">
                                <small class="text-muted">Date de commande:</small>
                                <div><?= date('d/m/Y H:i', strtotime($commande['datecommande'])) ?></div>
                            </div>
                            <div class="mb-3">
                                <small class="text-muted">Mode de livraison:</small>
                                <div><?= $commande['modelivraison'] ?? 'Non défini' ?></div>
                            </div>
                            <div class="mb-3">
                                <small class="text-muted">Mode de paiement:</small>
                                <div><?= $commande['methode_paiement'] ?></div>
                            </div>
                            <div class="mb-3">
                                <small class="text-muted">Total:</small>
                                <div class="fw-bold"><?= number_format($commande['total'], 2) ?> FCFA</div>
                            </div>
                              <?php if($commande['id_facture']): ?>
                                  <button class="btn btn-primary btn-sm mb-3" onclick="downloadFacture(<?= $commande['id_commande'] ?>)">
                                      <i class="bi bi-download"></i> Télécharger la facture
                                  </button>
                              <?php endif; ?>
                            <div class="accordion" id="orderDetails<?= $commande['id_commande'] ?>">
                                <div class="accordion-item">
                                    <h2 class="accordion-header">
                                        <button class="accordion-button collapsed" type="button" 
                                                data-bs-toggle="collapse" 
                                                data-bs-target="#details<?= $commande['id_commande'] ?>">
                                            Détails de la commande
                                        </button>
                                    </h2>
                                    <div id="details<?= $commande['id_commande'] ?>" 
                                         class="accordion-collapse collapse" 
                                         data-bs-parent="#orderDetails<?= $commande['id_commande'] ?>">
                                        <div class="accordion-body">
                                            <!-- Chargé dynamiquement -->
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <?php if($commande['statutcommande'] === 'en attente'): ?>
                            <div class="card-footer bg-white">
                                <div class="d-flex justify-content-between">
                                    <button class="btn btn-warning btn-sm" onclick="editOrder(<?= $commande['id_commande'] ?>)">
                                        <i class="bi bi-pencil"></i> Modifier
                                    </button>
                                    <button class="btn btn-danger btn-sm" onclick="cancelOrder(<?= $commande['id_commande'] ?>)">
                                        <i class="bi bi-x-circle"></i> Annuler
                                    </button>
                                </div>
                            </div>
                        <?php endif; ?>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</main>

<!-- Modal de modification -->
<div class="modal fade" id="editModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Modifier la commande</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <!-- Contenu chargé dynamiquement -->
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                <button type="button" class="btn btn-primary" onclick="saveChanges()">Enregistrer</button>
            </div>
        </div>
    </div>
</div>

<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
document.querySelectorAll('.accordion-button').forEach(button => {
    button.addEventListener('click', function() {
        const target = this.dataset.bsTarget;
        const id_commande = target.replace('#details', '');
        
        if(!this.loaded) {
            this.loaded = true;
            loadOrderDetails(id_commande);
        }
    });
});

function loadOrderDetails(id_commande) {
    fetch('', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `action=getDetails&id_commande=${id_commande}`
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const html = `
                <div class="table-responsive">
                    <table class="table table-sm">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Quantité</th>
                                <th>Prix</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.data.map(item => `
                                <tr>
                                    <td>${item.nomproduit}</td>
                                    <td>${item.quantite}</td>
                                    <td>${item.totalcommande} FCFA</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>`;
            document.querySelector(`#details${id_commande} .accordion-body`).innerHTML = html;
        }
    });
}

function downloadFacture(id_commande) {
    window.open(`imprimer_facture.php?id=${id_commande}`, '_blank');
}

function editOrder(id_commande) {
    $.ajax({
        url: window.location.href,
        type: 'POST',
        data: {
            action: 'getDetails',
            id_commande: id_commande
        },
        success: function(response) {
            if(response.success) {
                let html = `
                    <form id="editForm" data-id="${id_commande}">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Produit</th>
                                    <th>Quantité</th>
                                    <th>Prix unitaire</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>`;
                
                response.data.forEach(item => {
                    html += `
                        <tr data-id="${item.id_produit}" data-prix="${item.prixunitaire}">
                            <td>${item.nomproduit}</td>
                            <td>
                                <input type="number" class="form-control quantity-input" 
                                       value="${item.quantite}" min="1">
                            </td>
                            <td>${item.prixunitaire} FCFA</td>
                            <td class="item-total">${item.totalcommande} FCFA</td>
                        </tr>`;
                });
                
                html += `
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th colspan="3" class="text-end">Total</th>
                                    <th id="orderTotal"></th>
                                </tr>
                            </tfoot>
                        </table>
                    </form>`;
                
                $('#editModal .modal-body').html(html);
                updateOrderTotal();
                $('#editModal').modal('show');
            }
        }
    });
}

function cancelOrder(id_commande) {
    if(confirm('Voulez-vous vraiment annuler cette commande ?')) {
        $.ajax({
            url: window.location.href,
            type: 'POST',
            data: {
                action: 'cancelOrder',
                id_commande: id_commande
            },
            success: function(response) {
                if(response.success) {
                    location.reload();
                } else {
                    showAlert('Erreur: ' + response.message, 'danger');
                }
            }
        });
    }
}

function saveChanges() {
    const id_commande = $('#editForm').data('id');
    const produits = [];
    let total = 0;
    
    $('#editForm tr[data-id]').each(function() {
        const quantite = parseInt($(this).find('.quantity-input').val());
        const prix = parseFloat($(this).data('prix'));
        const sousTotal = quantite * prix;
        total += sousTotal;
        
        produits.push({
            id_produit: $(this).data('id'),
            quantite: quantite,
            prix: prix
        });
    });
    
    $.ajax({
        url: window.location.href,
        type: 'POST',
        data: {
            action: 'updateOrder',
            id_commande: id_commande,
            produits: produits,
            total: total
        },
        success: function(response) {
            if(response.success) {
                $('#editModal').modal('hide');
                location.reload();
            } else {
                showAlert('Erreur: ' + response.message, 'danger');
            }
        }
    });
}

$(document).on('change', '.quantity-input', function() {
    const row = $(this).closest('tr');
    const quantite = parseInt($(this).val());
    const prix = parseFloat(row.data('prix'));
    const total = quantite * prix;
    row.find('.item-total').text(total + ' FCFA');
    updateOrderTotal();
});

function updateOrderTotal() {
    let total = 0;
    $('.item-total').each(function() {
        total += parseFloat($(this).text().replace(' FCFA', ''));
    });
    $('#orderTotal').text(total + ' FCFA');
}

function showAlert(message, type) {
    const alert = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
    $('.main-content').prepend(alert);
}
</script>
</body>
</html>

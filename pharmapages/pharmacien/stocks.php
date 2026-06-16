<?php
session_name('pharma_session');
session_start();
require_once('../../config/database.php');

// Vérification de l'authentification
if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2) {
    header("Location: ../../login.php");
    exit();
}

// Si c'est une demande d'impression, afficher la version imprimable
if(isset($_GET['print'])) {
    // Récupération des produits avec leur stock pour l'impression
    $sql = "SELECT p.*, c.nomcategorie,
            CASE 
                WHEN p.quantite_stock <= p.seuil_reapprovisionnement THEN 'danger'
                WHEN p.quantite_stock <= (p.seuil_reapprovisionnement * 2) THEN 'warning'
                ELSE 'success'
            END as stock_status,
            u.nom as fournisseur_nom
            FROM produit p
            JOIN categorieproduit c ON p.id_categorie = c.id_categorie
            LEFT JOIN utilisateur u ON p.fabricant = u.id_utilisateur
            ORDER BY c.nomcategorie, p.nomproduit";
    $stmt = $conn->prepare($sql);
    $stmt->execute();
    $produits = $stmt->fetchAll();
    
    // Récupérer les informations de la pharmacie
    $sql = "SELECT * FROM parametres_systeme WHERE parametre IN ('nom_pharmacie', 'adresse_pharmacie', 'telephone_pharmacie')";
    $stmt = $conn->prepare($sql);
    $stmt->execute();
    $params = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
    
    include('print_stock.php');
    exit;
}

// Traitement des actions
if(isset($_POST['action'])) {
    try {
        switch($_POST['action']) {
            case 'reappro':
                $sql = "INSERT INTO reapprovisionnement (id_produit, quantitereap, date, statut) 
                        VALUES (:id_produit, :quantite, NOW(), 'en_attente')";
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    'id_produit' => $_POST['id_produit'],
                    'quantite' => $_POST['quantite']
                ]);
                echo json_encode(['success' => true, 'message' => 'Demande de réapprovisionnement enregistrée']);
                exit;
                break;
            
            case 'getDetails':
                $sql = "SELECT p.*, c.nomcategorie 
                        FROM produit p
                        JOIN categorieproduit c ON p.id_categorie = c.id_categorie
                        WHERE p.id_produit = ?";
                $stmt = $conn->prepare($sql);
                $stmt->execute([$_POST['id']]);
                echo json_encode($stmt->fetch());
                exit;
                break;
        }
    } catch(Exception $e) {
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        exit;
    }
}

// Récupération des produits avec leur stock
$sql = "SELECT p.*, c.nomcategorie,
        CASE 
            WHEN p.quantite_stock <= p.seuil_reapprovisionnement THEN 'danger'
            WHEN p.quantite_stock <= (p.seuil_reapprovisionnement * 2) THEN 'warning'
            ELSE 'success'
        END as stock_status
        FROM produit p
        JOIN categorieproduit c ON p.id_categorie = c.id_categorie
        ORDER BY p.quantite_stock ASC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$produits = $stmt->fetchAll();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gestion des Stocks - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <link href="https://cdn.datatables.net/1.13.4/css/dataTables.bootstrap5.min.css" rel="stylesheet">
    <style>
        body {
            min-height: 100vh;
            background-color: #f8f9fa;
        }
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 20px;
        }
        .nav-link {
            color: rgba(255,255,255,0.8);
            padding: 15px 20px;
        }
        .nav-link:hover, .nav-link.active {
            color: white;
            background: rgba(255,255,255,0.1);
        }
        .card {
            border: none;
            border-radius: 15px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        .table {
            vertical-align: middle;
        }
        .product-img {
            width: 50px;
            height: 50px;
            object-fit: cover;
            border-radius: 5px;
        }
    </style>
</head>
<body>

<?php include('side.php'); ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h2><i class="bi bi-box me-2"></i>Gestion des Stocks</h2>
            <div>
                <a href="stocks.php?print=1" target="_blank" class="btn btn-primary">
                    <i class="bi bi-printer me-2"></i>Imprimer
                </a>
            </div>
        </div>

        <div class="card">
            <div class="card-body">
                <div class="table-responsive">
                    <table id="stockTable" class="table table-striped">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Produit</th>
                                <th>Catégorie</th>
                                <th>Stock actuel</th>
                                <th>Seuil d'alerte</th>
                                <th>Prix unitaire</th>
                                <th>Date expiration</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($produits as $produit): ?>
                                <tr>
                                    <td>
                                        <?php if(!empty($produit['image_path'])): ?>
                                            <img src="../../<?php echo $produit['image_path']; ?>" alt="<?php echo $produit['nomproduit']; ?>" class="product-img">
                                        <?php else: ?>
                                            <img src="../../assets/img/no-image.png" alt="No Image" class="product-img">
                                        <?php endif; ?>
                                    </td>
                                    <td><?= $produit['nomproduit'] ?></td>
                                    <td><?= $produit['nomcategorie'] ?></td>
                                    <td>
                                        <span class="badge bg-<?= $produit['stock_status'] ?>">
                                            <?= $produit['quantite_stock'] ?>
                                        </span>
                                    </td>
                                    <td><?= $produit['seuil_reapprovisionnement'] ?></td>
                                    <td><?= number_format($produit['prixunitaire'], 0, ',', ' ') ?> FCFA</td>
                                    <td><?= date('d/m/Y', strtotime($produit['date_expiration'])) ?></td>
                                    <td>
                                        <button class="btn btn-sm btn-warning" onclick="demanderReappro(<?= $produit['id_produit'] ?>)">
                                            <i class="bi bi-plus-circle me-1"></i>Réappro
                                        </button>
                                        <button class="btn btn-sm btn-info" onclick="viewDetails(<?= $produit['id_produit'] ?>)">
                                            <i class="bi bi-eye me-1"></i>Détails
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

<!-- Modal Réapprovisionnement -->
<div class="modal fade" id="reapproModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Demande de réapprovisionnement</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="reapproForm">
                    <input type="hidden" name="id_produit" id="reappro_id_produit">
                    <div class="mb-3">
                        <label class="form-label">Quantité à commander</label>
                        <input type="number" class="form-control" name="quantite" required min="1">
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                <button type="button" class="btn btn-primary" onclick="validerReappro()">Valider</button>
            </div>
        </div>
    </div>
</div>

<!-- Modal Détails -->
<div class="modal fade" id="detailsModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Détails du produit</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <!-- Le contenu sera chargé dynamiquement -->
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
    $('#stockTable').DataTable({
        language: {
            url: '//cdn.datatables.net/plug-ins/1.13.4/i18n/fr-FR.json'
        },
        order: [[3, 'asc']]  // Tri par stock (colonne 3 maintenant que l'image est colonne 0)
    });
});

function demanderReappro(id) {
    $('#reappro_id_produit').val(id);
    new bootstrap.Modal(document.getElementById('reapproModal')).show();
}

function validerReappro() {
    const formData = new FormData();
    formData.append('action', 'reappro');
    formData.append('id_produit', document.getElementById('reappro_id_produit').value);
    formData.append('quantite', document.querySelector('input[name="quantite"]').value);

    fetch('stocks.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            alert('Réapprovisionnement enregistré avec succès');
            location.reload();
        } else {
            alert('Erreur: ' + data.message);
        }
    });
}

function viewDetails(id) {
    const formData = new FormData();
    formData.append('action', 'getDetails');
    formData.append('id', id);

    fetch('stocks.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        let imageHtml = '';
        if (data.image_path) {
            imageHtml = `<div class="text-center mb-3">
                <img src="../../${data.image_path}" alt="${data.nomproduit}" class="img-fluid" style="max-height: 150px;">
            </div>`;
        } else {
            imageHtml = `<div class="text-center mb-3">
                <img src="../../assets/img/no-image.png" alt="No Image" class="img-fluid" style="max-height: 150px;">
            </div>`;
        }
        
        document.querySelector('#detailsModal .modal-body').innerHTML = `
            ${imageHtml}
            <table class="table">
                <tr><th>Produit</th><td>${data.nomproduit}</td></tr>
                <tr><th>Catégorie</th><td>${data.nomcategorie}</td></tr>
                <tr><th>Stock actuel</th><td>${data.quantite_stock}</td></tr>
                <tr><th>Prix unitaire</th><td>${data.prixunitaire} FCFA</td></tr>
                <tr><th>Date expiration</th><td>${new Date(data.date_expiration).toLocaleDateString()}</td></tr>
                <tr><th>Description</th><td>${data.description || 'Non renseigné'}</td></tr>
                <tr><th>Code barre</th><td>${data.code_barre || 'Non renseigné'}</td></tr>
                <tr><th>Fabricant</th><td>${data.fabricant || 'Non renseigné'}</td></tr>
            </table>
        `;
        new bootstrap.Modal(document.getElementById('detailsModal')).show();
    });
}
</script>

</body>
</html>

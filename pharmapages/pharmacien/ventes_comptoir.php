<?php
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

// Vérification de l'authentification
if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2) {
    header("Location: ../../login.php");
    exit();
}

$id_pharmacien = $_SESSION['user']['id_utilisateur'];

// Traitement des requêtes AJAX
if(isset($_POST['action'])) {
    try {
        $conn->beginTransaction();
        
        switch($_POST['action']) {
            case 'create_client':
                $password = password_hash('12345', PASSWORD_DEFAULT);
                $sql = "INSERT INTO utilisateur (nom, prenom, email, telephone, adresse, motdepasse, idrole) 
                        VALUES (?, ?, ?, ?, ?, ?, 4)";
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    $_POST['nom'],
                    $_POST['prenom'],
                    $_POST['email'],
                    $_POST['telephone'],
                    $_POST['adresse'],
                    $password
                ]);
                $client_id = $conn->lastInsertId();
                echo json_encode(['success' => true, 'client_id' => $client_id]);
                $conn->commit();
                exit;
                break;

            case 'search_clients':
                $search = "%" . $_POST['search'] . "%";
                $sql = "SELECT id_utilisateur, nom, prenom, email, telephone 
                        FROM utilisateur 
                        WHERE idrole = 4 
                        AND (nom LIKE ? OR prenom LIKE ? OR email LIKE ? OR telephone LIKE ?)
                        ORDER BY nom, prenom LIMIT 10";
                $stmt = $conn->prepare($sql);
                $stmt->execute([$search, $search, $search, $search]);
                echo json_encode(['success' => true, 'clients' => $stmt->fetchAll()]);
                exit;
                break;

            case 'enregistrer_vente':
                // Vérification des stocks
                $produits = json_decode($_POST['produits'], true);
                foreach($produits as $produit) {
                    $stmt = $conn->prepare("SELECT quantite_stock FROM produit WHERE id_produit = ?");
                    $stmt->execute([$produit['id']]);
                    $stock = $stmt->fetchColumn();
                    
                    if($stock < $produit['quantity']) {
                        throw new Exception("Stock insuffisant pour un ou plusieurs produits");
                    }
                }

                // Création de la commande
                $sql = "INSERT INTO commande (id_utilisateur, modeachat, statutcommande, methode_paiement, total) 
                        VALUES (?, 'au comptoir', 'terminée', ?, ?)";
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    $_POST['client_id'],
                    $_POST['methode_paiement'],
                    $_POST['total']
                ]);
                
                $id_commande = $conn->lastInsertId();
                
                // Ajout des produits et mise à jour des stocks
                foreach($produits as $produit) {
                    $sql = "INSERT INTO detailscommande (id_commande, id_produit, quantite, totalcommande) 
                            VALUES (?, ?, ?, ?)";
                    $stmt = $conn->prepare($sql);
                    $stmt->execute([
                        $id_commande,
                        $produit['id'],
                        $produit['quantity'],
                        $produit['price'] * $produit['quantity']
                    ]);
                    
                    $sql = "UPDATE produit SET quantite_stock = quantite_stock - ? WHERE id_produit = ?";
                    $stmt = $conn->prepare($sql);
                    $stmt->execute([$produit['quantity'], $produit['id']]);
                }

                // Création de la facture
                $sql = "INSERT INTO facture (id_commande, id_utilisateur, montanttotal, statutfacture, datefacture) 
                        VALUES (?, ?, ?, 'payée', NOW())";
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    $id_commande,
                    $_POST['client_id'],
                    $_POST['total']
                ]);
                
                $id_facture = $conn->lastInsertId();
                
                $conn->commit();
                echo json_encode([
                    'success' => true,
                    'id_commande' => $id_commande,
                    'id_facture' => $id_facture
                ]);
                exit;
        }
    } catch(Exception $e) {
        $conn->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        exit;
    }
}

// Récupération des produits
$sql = "SELECT p.*, c.nomcategorie 
        FROM produit p 
        JOIN categorieproduit c ON p.id_categorie = c.id_categorie 
        WHERE p.quantite_stock > 0
        ORDER BY p.nomproduit";
$stmt = $conn->prepare($sql);
$stmt->execute();
$produits = $stmt->fetchAll();

// Récupération des catégories
$sql = "SELECT * FROM categorieproduit ORDER BY nomcategorie";
$stmt = $conn->prepare($sql);
$stmt->execute();
$categories = $stmt->fetchAll();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ventes au Comptoir - PharmaCare</title>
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
        .product-card {
            transition: transform 0.2s;
        }
        .product-card:hover {
            transform: translateY(-5px);
        }
        #alertContainer {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1050;
        }
        .quantity-control {
            width: 120px;
            border-radius: 20px;
            overflow: hidden;
        }
        .product-image {
            height: 120px;
            object-fit: contain;
            margin-bottom: 10px;
        }
        .cart-product-image {
            width: 40px;
            height: 40px;
            object-fit: cover;
            border-radius: 4px;
            margin-right: 10px;
        }
    </style>
</head>
<body>

<?php include('side.php'); ?>

<!-- Contenu principal -->
<main class="main-content">
    <div class="container-fluid">
        <div class="row">
            <!-- Liste des produits -->
            <div class="col-md-8">
                <div class="card mb-4">
                    <div class="card-header bg-white">
                        <div class="row g-3">
                            <div class="col-md-5">
                                <input type="text" class="form-control" id="searchInput" placeholder="Rechercher un produit...">
                            </div>
                            <div class="col-md-4">
                                <select class="form-select" id="categorieFilter">
                                    <option value="">Toutes les catégories</option>
                                    <?php foreach($categories as $cat): ?>
                                        <option value="<?= $cat['id_categorie'] ?>"><?= $cat['nomcategorie'] ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="row g-4" id="productsContainer">
                            <?php foreach($produits as $produit): ?>
                                <div class="col-md-4 product-card" 
                                     data-categorie="<?= $produit['id_categorie'] ?>"
                                     data-nom="<?= strtolower($produit['nomproduit']) ?>"
                                     data-prix="<?= $produit['prixunitaire'] ?>">
                                    <div class="card h-100">
                                        <div class="card-body text-center">
                                            <?php if(!empty($produit['image_path'])): ?>
                                                <img src="../../<?= $produit['image_path'] ?>" alt="<?= $produit['nomproduit'] ?>" class="product-image">
                                            <?php else: ?>
                                                <img src="../../assets/img/no-image.png" alt="No Image" class="product-image">
                                            <?php endif; ?>
                                            <h5 class="card-title"><?= $produit['nomproduit'] ?></h5>
                                            <p class="card-text">
                                                Prix: <?= number_format($produit['prixunitaire'], 0, ',', ' ') ?> FCFA
                                            </p>
                                            <p class="card-text">
                                                Stock: <?= $produit['quantite_stock'] ?>
                                            </p>
                                            <div class="d-flex justify-content-between align-items-center">
                                                <div class="quantity-control">
                                                    <button class="btn btn-sm btn-outline-secondary" onclick="decrementQuantity(<?= $produit['id_produit'] ?>)">-</button>
                                                    <input type="number" class="form-control form-control-sm" id="qty_<?= $produit['id_produit'] ?>" 
                                                           value="1" min="1" max="<?= $produit['quantite_stock'] ?>">
                                                    <button class="btn btn-sm btn-outline-secondary" onclick="incrementQuantity(<?= $produit['id_produit'] ?>)">+</button>
                                                </div>
                                                <button class="btn btn-primary" onclick="addToCart(<?= $produit['id_produit'] ?>, '<?= $produit['nomproduit'] ?>', <?= $produit['prixunitaire'] ?>, '<?= $produit['image_path'] ?? '' ?>')">
                                                    <i class="bi bi-cart-plus"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Panier -->
            <div class="col-md-4">
                <div class="card sticky-top" style="top: 20px;">
                    <div class="card-header bg-white">
                        <h5 class="mb-0"><i class="bi bi-cart3 me-2"></i>Panier</h5>
                    </div>
                    <div class="card-body">
                        <div id="cartItems"></div>
                        <hr>
                        <div class="mb-3">
                            <label class="form-label">Mode de paiement</label>
                            <select class="form-select" id="methodePaiement">
                                <option value="Espèces">Espèces</option>
                                <option value="Carte">Carte bancaire</option>
                                <option value="Assurance">Assurance</option>
                            </select>
                        </div>
                        <div class="text-end mb-3">
                            <h5>Total: <span id="cartTotal">0 FCFA</span></h5>
                        </div>
                        <button class="btn btn-success w-100" onclick="validateCart()">
                            <i class="bi bi-check-circle me-2"></i>Valider la vente
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</main>

<!-- Modal Client -->
<div class="modal fade" id="clientModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Sélection du client</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-4">
                    <label class="form-label">Rechercher un client existant</label>
                    <div class="input-group">
                        <input type="text" class="form-control" id="searchClient" placeholder="Rechercher par nom, email ou téléphone...">
                        <button class="btn btn-outline-primary" type="button" onclick="searchClients()">
                            <i class="bi bi-search"></i>
                        </button>
                    </div>
                </div>
                
                <div id="clientSearchResults" class="mb-4"></div>

                <div id="newClientForm" style="display: none;">
                    <h6 class="mb-3">Nouveau client</h6>
                    <form id="clientForm">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Nom</label>
                                <input type="text" class="form-control" name="nom" required>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Prénom</label>
                                <input type="text" class="form-control" name="prenom" required>
                            </div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" name="email" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Téléphone</label>
                            <input type="tel" class="form-control" name="telephone" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Adresse</label>
                            <textarea class="form-control" name="adresse" required></textarea>
                        </div>
                    </form>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                <button type="button" class="btn btn-primary" onclick="toggleNewClientForm()">
                    <i class="bi bi-plus-circle me-2"></i>Nouveau client
                </button>
                <button type="button" class="btn btn-success" onclick="validateClientSelection()">
                    <i class="bi bi-check-circle me-2"></i>Valider
                </button>
            </div>
        </div>
    </div>
</div>

<div id="alertContainer"></div>


<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
let cart = new Map();
let selectedClientId = null;

function showMessage(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.getElementById('alertContainer').appendChild(alertDiv);
    setTimeout(() => alertDiv.remove(), 3000);
}

function searchClients() {
    const searchTerm = document.getElementById('searchClient').value;
    const formData = new FormData();
    formData.append('action', 'search_clients');
    formData.append('search', searchTerm);

    fetch('ventes_comptoir.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            let html = '<div class="list-group">';
            data.clients.forEach(client => {
                html += `
                    <button type="button" class="list-group-item list-group-item-action"
                            onclick="selectClient(${client.id_utilisateur}, '${client.nom}', '${client.prenom}')">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="mb-1">${client.nom} ${client.prenom}</h6>
                                <small>${client.email}</small>
                            </div>
                            <small>${client.telephone}</small>
                        </div>
                    </button>
                `;
            });
            html += '</div>';
            document.getElementById('clientSearchResults').innerHTML = html;
        }
    });
}

function selectClient(id, nom, prenom) {
    selectedClientId = id;
    document.querySelectorAll('#clientSearchResults .list-group-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.list-group-item').classList.add('active');
}

function toggleNewClientForm() {
    const form = document.getElementById('newClientForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    selectedClientId = null;
    document.getElementById('clientSearchResults').innerHTML = '';
}

function validateClientSelection() {
    if (!selectedClientId && document.getElementById('newClientForm').style.display === 'none') {
        showMessage('Veuillez sélectionner un client ou en créer un nouveau', 'warning');
        return;
    }

    if (!selectedClientId) {
        // Création nouveau client
        const formData = new FormData(document.getElementById('clientForm'));
        formData.append('action', 'create_client');
        
        fetch('ventes_comptoir.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                selectedClientId = data.client_id;
                processVente(selectedClientId);
            } else {
                showMessage(data.message, 'danger');
            }
        });
    } else {
        processVente(selectedClientId);
    }
}

function processVente(clientId) {
    const formData = new FormData();
    formData.append('action', 'enregistrer_vente');
    formData.append('client_id', clientId);
    formData.append('methode_paiement', document.getElementById('methodePaiement').value);
    formData.append('total', document.getElementById('cartTotal').textContent.replace(' FCFA', ''));
    
    const products = [];
    cart.forEach((item, id) => {
        products.push({
            id: id,
            quantity: item.quantity,
            price: item.prix
        });
    });
    formData.append('produits', JSON.stringify(products));
    
    fetch('ventes_comptoir.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            showMessage('Vente enregistrée avec succès', 'success');
            window.open(`imprimer_facture.php?id=${data.id_facture}`, '_blank');
            cart.clear();
            updateCartDisplay();
            const clientModal = bootstrap.Modal.getInstance(document.getElementById('clientModal'));
            clientModal.hide();
            setTimeout(() => location.reload(), 1500);
        } else {
            showMessage('Erreur: ' + data.message, 'danger');
        }
    });
}

function filterProducts() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const categorie = document.getElementById('categorieFilter').value;
    
    document.querySelectorAll('.product-card').forEach(card => {
        const matchSearch = card.dataset.nom.includes(search);
        const matchCategorie = !categorie || card.dataset.categorie === categorie;
        card.style.display = matchSearch && matchCategorie ? '' : 'none';
    });
}

function incrementQuantity(id) {
    const input = document.getElementById(`qty_${id}`);
    if(input.value < parseInt(input.max)) {
        input.value = parseInt(input.value) + 1;
    }
}

function decrementQuantity(id) {
    const input = document.getElementById(`qty_${id}`);
    if(input.value > 1) {
        input.value = parseInt(input.value) - 1;
    }
}

function addToCart(id, nom, prix, imagePath) {
    const quantity = parseInt(document.getElementById(`qty_${id}`).value);
    const item = { nom, prix, quantity, imagePath };
    cart.set(id, item);
    updateCartDisplay();
    showMessage(`${nom} ajouté au panier`, 'success');
}

function updateCartDisplay() {
    let html = '';
    let total = 0;
    
    cart.forEach((item, id) => {
        const itemTotal = item.prix * item.quantity;
        total += itemTotal;
        
        let imageHtml = '';
        if (item.imagePath) {
            imageHtml = `<img src="../../${item.imagePath}" class="cart-product-image" alt="${item.nom}">`;
        } else {
            imageHtml = `<img src="../../assets/img/no-image.png" class="cart-product-image" alt="No Image">`;
        }
        
        html += `
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="d-flex align-items-center">
                    ${imageHtml}
                    <div>
                        <h6 class="mb-0">${item.nom}</h6>
                        <small>${item.quantity} x ${item.prix} FCFA</small>
                    </div>
                </div>
                <div class="text-end">
                    <div class="fw-bold">${itemTotal} FCFA</div>
                    <button class="btn btn-sm btn-danger" onclick="removeFromCart(${id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    document.getElementById('cartItems').innerHTML = html;
    document.getElementById('cartTotal').textContent = `${total} FCFA`;
}

function removeFromCart(id) {
    cart.delete(id);
    updateCartDisplay();
    showMessage('Produit retiré du panier', 'warning');
}

function validateCart() {
    if(cart.size === 0) {
        showMessage('Le panier est vide', 'warning');
        return;
    }
    
    const clientModal = new bootstrap.Modal(document.getElementById('clientModal'));
    clientModal.show();
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('searchInput').addEventListener('input', filterProducts);
    document.getElementById('categorieFilter').addEventListener('change', filterProducts);
    document.getElementById('searchClient').addEventListener('input', function(e) {
        if(e.target.value.length >= 2) {
            searchClients();
        }
    });
});
</script>
</body>
</html>

<?php
// Configuration initiale
global $conn;
session_name('client_session');
session_start();
require_once '../../config/database.php';

// Vérification de l'authentification client
if (!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    header("Location: ../../login.php");
    exit();
}

// Récupération du nombre de notifications
$id_client = $_SESSION['user']['id_utilisateur'];
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM commande WHERE id_utilisateur = ? AND statutcommande IN ('en attente', 'en cours')");
$stmt->execute([$id_client]);
$pending_orders = $stmt->fetch()['count'];

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messagerie WHERE id_utilisateur = ? AND statutmessage = 'non lu'");
$stmt->execute([$id_client]);
$unread_messages = $stmt->fetch()['count'];

// Traitement de la soumission de commande
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    header('Content-Type: application/json');
    
    try {
        $conn->beginTransaction();
        
        // Gestion de l'upload de l'ordonnance si présente
        $ordonnance_path = null;
        if (isset($_FILES['ordonnance']) && $_FILES['ordonnance']['size'] > 0) {
            $upload_dir = '../../uploads/ordonnances/';
            $file_extension = pathinfo($_FILES['ordonnance']['name'], PATHINFO_EXTENSION);
            $file_name = uniqid() . '.' . $file_extension;
            move_uploaded_file($_FILES['ordonnance']['tmp_name'], $upload_dir . $file_name);
            $ordonnance_path = 'uploads/ordonnances/' . $file_name;
        }

        // Création de la commande
        $stmt = $conn->prepare("INSERT INTO commande (id_utilisateur, modeachat, statutcommande, methode_paiement, total, ordonnance_path) 
                               VALUES (?, 'en ligne', 'en attente', ?, ?, ?)");
        $stmt->execute([
            $_SESSION['user']['id_utilisateur'],
            $_POST['methode_paiement'],
            $_POST['total'],
            $ordonnance_path
        ]);
        $id_commande = $conn->lastInsertId();
        
        // Ajout des détails de la commande
        foreach (json_decode($_POST['produits'], true) as $product) {
            $stmt = $conn->prepare("INSERT INTO detailscommande (id_commande, id_produit, quantite, totalcommande) 
                                  VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $id_commande,
                $product['id'],
                $product['quantity'],
                $product['price'] * $product['quantity']
            ]);
        }

        // Création de l'enregistrement de livraison avec coordonnées GPS
        $stmt = $conn->prepare("INSERT INTO livraison (id_commande, modelivraison, statutlivraison, latitude, longitude) 
                       VALUES (?, ?, 'en attente', ?, ?)");
        $stmt->execute([
            $id_commande,
            $_POST['modelivraison'],
            $_POST['latitude'] ?? null,
            $_POST['longitude'] ?? null
        ]);
        
        // Création d'un enregistrement de paiement
        if ($_POST['methode_paiement'] !== 'Espèces') {
            $stmt = $conn->prepare("INSERT INTO paiement (id_commande, montant, date_paiement, methode_paiement, statut_paiement, reference_transaction) 
                           VALUES (?, ?, NOW(), ?, 'En attente', ?)");
            $stmt->execute([
                $id_commande,
                $_POST['total'],
                $_POST['methode_paiement'],
                isset($_POST['reference_transaction']) ? $_POST['reference_transaction'] : uniqid('PAY-')
            ]);
        }
        
        $conn->commit();
        echo json_encode(['success' => true, 'orderId' => $id_commande]);
        exit;
        
    } catch (Exception $e) {
        $conn->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        exit;
    }
}

// Récupération des produits en stock avec info ordonnance
$stmt = $conn->prepare("SELECT p.*, c.nomcategorie 
                       FROM produit p 
                       JOIN categorieproduit c ON p.id_categorie = c.id_categorie 
                       WHERE p.quantite_stock > 0
                       ORDER BY p.nomproduit");
$stmt->execute();
$produits = $stmt->fetchAll();

// Récupération des catégories
$stmt = $conn->prepare("SELECT * FROM categorieproduit ORDER BY nomcategorie");
$stmt->execute();
$categories = $stmt->fetchAll();

// Récupération des paramètres de livraison
$stmt = $conn->prepare("SELECT * FROM parametres_systeme WHERE parametre IN 
    ('pharmacie_latitude', 'pharmacie_longitude', 'prix_livraison_km')");
$stmt->execute();
$parametres = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

// Ajoutons des valeurs par défaut si non définies
$parametres['prix_livraison_km'] = $parametres['prix_livraison_km'] ?? 200;
$parametres['pharmacie_latitude'] = $parametres['pharmacie_latitude'] ?? 3.8667;
$parametres['pharmacie_longitude'] = $parametres['pharmacie_longitude'] ?? 11.5167;

// Récupération des informations client
$stmt = $conn->prepare("SELECT * FROM utilisateur WHERE id_utilisateur = ?");
$stmt->execute([$_SESSION['user']['id_utilisateur']]);
$client = $stmt->fetch();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Commander - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet-control-geocoder/dist/Control.Geocoder.css" />
    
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
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
        .cart-sidebar {
            position: sticky;
            top: 20px;
        }
        .quantity-control {
            width: 120px;
            border-radius: 20px;
            overflow: hidden;
        }
        #map {
            height: 300px;
            width: 100%;
            border-radius: 8px;
        }
        .delivery-preview {
            background: #e9ecef;
            padding: 10px;
            border-radius: 5px;
            margin-top: 10px;
        }
        .ordonnance-required {
            color: #dc3545;
            font-size: 0.875rem;
        }
        .price-update {
            transition: all 0.3s ease;
        }
        .product-image {
            height: 150px;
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
        .payment-logo {
            height: 30px;
            margin-right: 10px;
        }
        .payment-option {
            border: 1px solid #dee2e6;
            border-radius: 8px;
            padding: 10px;
            margin-bottom: 10px;
            cursor: pointer;
            transition: all 0.2s;
        }
        .payment-option:hover, .payment-option.selected {
            border-color: #198754;
            background-color: rgba(25, 135, 84, 0.05);
        }
        .payment-form {
            display: none;
            padding: 15px;
            background-color: #f8f9fa;
            border-radius: 8px;
            margin-top: 10px;
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="row">
            <!-- Section des produits -->
            <div class="col-md-8">
                <div class="card mb-4">
                    <div class="card-header bg-white">
                        <div class="row g-3">
                            <div class="col-md-5">
                                <div class="input-group">
                                    <span class="input-group-text"><i class="bi bi-search"></i></span>
                                    <input type="text" class="form-control" id="searchInput" placeholder="Rechercher...">
                                </div>
                            </div>
                            <div class="col-md-4">
                                <select class="form-select" id="categorieFilter">
                                    <option value="">Toutes les catégories</option>
                                    <?php foreach($categories as $cat): ?>
                                        <option value="<?= $cat['id_categorie'] ?>"><?= $cat['nomcategorie'] ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                            <div class="col-md-3">
                                <select class="form-select" id="sortProducts">
                                    <option value="name">Nom</option>
                                    <option value="price-asc">Prix croissant</option>
                                    <option value="price-desc">Prix décroissant</option>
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
                                     data-prix="<?= $produit['prixunitaire'] ?>"
                                     data-ordonnance="<?= $produit['ordonnance_requise'] ?>">
                                    <div class="card h-100">
                                        <div class="card-body text-center">
                                            <?php if(!empty($produit['image_path'])): ?>
                                                <img src="../../<?= $produit['image_path'] ?>" class="product-image" alt="<?= $produit['nomproduit'] ?>">
                                            <?php else: ?>
                                                <img src="../../assets/img/no-image.png" class="product-image" alt="No Image">
                                            <?php endif; ?>
                                            <h5 class="card-title">
                                                <?= $produit['nomproduit'] ?>
                                                <?php if($produit['ordonnance_requise']): ?>
                                                    <span class="badge bg-warning" title="Ordonnance requise">
                                                        <i class="bi bi-file-medical"></i>
                                                    </span>
                                                <?php endif; ?>
                                            </h5>
                                            <p class="card-text">
                                                <span class="badge bg-light text-success"><?= $produit['nomcategorie'] ?></span>
                                                <?php if($produit['ordonnance_requise']): ?>
                                                    <span class="ordonnance-required d-block mt-1">
                                                        <i class="bi bi-exclamation-triangle"></i> Ordonnance requise
                                                    </span>
                                                <?php endif; ?>
                                            </p>
                                            <p class="card-text fw-bold text-success">
                                                <?= number_format($produit['prixunitaire'], 2) ?> FCFA
                                            </p>
                                            <div class="d-flex justify-content-between align-items-center">
                                                <div class="quantity-control bg-light">
                                                    <button class="btn" onclick="decrementQuantity(<?= $produit['id_produit'] ?>)">-</button>
                                                    <input type="number" class="form-control text-center" 
                                                           id="qty_<?= $produit['id_produit'] ?>" 
                                                           value="1" min="1" max="<?= $produit['quantite_stock'] ?>">
                                                    <button class="btn" onclick="incrementQuantity(<?= $produit['id_produit'] ?>)">+</button>
                                                </div>
                                                <button class="btn btn-success rounded-pill" 
                                                        onclick="addToCart(<?= $produit['id_produit'] ?>, 
                                                                         '<?= $produit['nomproduit'] ?>', 
                                                                         <?= $produit['prixunitaire'] ?>,
                                                                         <?= $produit['ordonnance_requise'] ?>,
                                                                         '<?= $produit['image_path'] ?? '' ?>')">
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
            <!-- Section du panier et livraison -->
            <div class="col-md-4">
                <div class="card cart-sidebar">
                    <div class="card-header bg-white">
                        <h5 class="mb-0">
                            <i class="bi bi-cart3"></i> Panier
                            <span class="badge bg-success" id="cartCount">0</span>
                        </h5>
                    </div>
                    <div class="card-body">
                        <div id="cartItems" class="mb-3"></div>
                        <hr>
                        <div class="mb-3">
                            <label class="form-label">Mode de livraison</label>
                            <select class="form-select" id="modeLivraison" onchange="toggleLocationMap()">
                                <option value="retrait en pharmacie">Retrait en pharmacie</option>
                                <option value="livraison">Livraison à domicile</option>
                            </select>
                            <div id="locationSection" style="display:none;">
                            <div class="mt-3">
                                    <input type="text" class="form-control" id="searchAddress" placeholder="Rechercher une adresse">
                                </div>
                                <div id="map" class="mt-3"></div>
                                <div class="delivery-preview mt-2">
                                    <p class="text-muted mb-1">Distance: <span id="deliveryDistance">0</span> km</p>
                                    <p class="text-muted mb-0" id="deliveryFeePreview">Prix de livraison estimé: 0 FCFA</p>
                                </div>
                                <input type="hidden" id="selectedLat">
                                <input type="hidden" id="selectedLng">
                            </div>
                            <small class="text-muted d-block mt-2">
                                Livraison gratuite à partir de <?= number_format($parametres['seuil_livraison_gratuite'] ?? 0) ?> FCFA
                            </small>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Mode de paiement</label>
                            
                            <div class="payment-option" data-method="Espèces">
                                <div class="d-flex align-items-center">
                                    <img src="../../assets/img/cash.png" alt="Espèces" class="payment-logo">
                                    <div>
                                        <strong>Espèces</strong>
                                        <p class="mb-0 small text-muted">Paiement à la livraison</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="payment-option" data-method="Orange Money">
                                <div class="d-flex align-items-center">
                                    <img src="../../assets/img/orange-money.png" alt="Orange Money" class="payment-logo">
                                    <div>
                                        <strong>Orange Money</strong>
                                        <p class="mb-0 small text-muted">Paiement mobile</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="payment-option" data-method="MTN Mobile Money">
                                <div class="d-flex align-items-center">
                                    <img src="../../assets/img/mtn-momo.png" alt="MTN Mobile Money" class="payment-logo">
                                    <div>
                                        <strong>MTN Mobile Money</strong>
                                        <p class="mb-0 small text-muted">Paiement mobile</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div id="orangeMoneyForm" class="payment-form">
                                <div class="mb-3">
                                    <label class="form-label">Numéro Orange Money</label>
                                    <input type="tel" class="form-control" id="orangeMoneyNumber" placeholder="Ex: 697123456">
                                </div>
                                <div class="alert alert-info small">
                                    <i class="bi bi-info-circle"></i> Vous recevrez un code de confirmation sur votre téléphone.
                                </div>
                            </div>
                            
                            <div id="mtnMomoForm" class="payment-form">
                                <div class="mb-3">
                                    <label class="form-label">Numéro MTN MoMo</label>
                                    <input type="tel" class="form-control" id="mtnMomoNumber" placeholder="Ex: 671123456">
                                </div>
                                <div class="alert alert-info small">
                                    <i class="bi bi-info-circle"></i> Vous recevrez un code de confirmation sur votre téléphone.
                                </div>
                            </div>
                            
                            <input type="hidden" id="methodePaiement" value="Espèces">
                            <input type="hidden" id="referenceTransaction" value="">
                        </div>
                        <div class="mb-3" id="ordonnanceSection" style="display: none;">
                            <label class="form-label">Ordonnance</label>
                            <input type="file" class="form-control" id="ordonnance" accept=".pdf,.jpg,.jpeg,.png">
                            <small class="text-muted" id="ordonnanceMessage"></small>
                        </div>
                        <div class="card bg-light mb-3">
                            <div class="card-body">
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Sous-total:</span>
                                    <span id="subtotal">0 FCFA</span>
                                </div>
                                <div class="d-flex justify-content-between mb-2">
                                    <span>Frais de livraison:</span>
                                    <span id="deliveryFee">0 FCFA</span>
                                </div>
                                <div class="d-flex justify-content-between fw-bold">
                                    <span>Total:</span>
                                    <span id="cartTotal">0 FCFA</span>
                                </div>
                            </div>
                        </div>
                        <div class="d-grid">
                            <button class="btn btn-success" id="validateCartBtn">
                                <i class="bi bi-check-circle"></i> Valider la commande
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</main>

<!-- Modal de paiement mobile -->
<div class="modal fade" id="paymentModal" tabindex="-1">
    <div class="modal-dialog">
    <div class="alert alert-info small py-2 text-muted" id="simulationAlert" style="display: none; font-size: 0.8rem; opacity: 0.8;">
    <i class="bi bi-info-circle-fill"></i> Code de simulation généré automatiquement pour cette démonstration.
</div>
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Confirmation de paiement</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="text-center mb-4">
                    <img src="" id="paymentMethodLogo" alt="Payment Method" height="60">
                    <h4 class="mt-3" id="paymentMethodTitle"></h4>
                </div>
                
                <div class="alert alert-info">
                    <p class="mb-0">Un code de confirmation a été envoyé au numéro <span id="phoneNumberDisplay"></span>.</p>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Code de confirmation</label>
                    <input type="text" class="form-control" id="confirmationCode" placeholder="Entrez le code reçu">
                </div>
                
                <div class="d-flex justify-content-between">
                    <div>
                        <p class="mb-0"><strong>Montant:</strong></p>
                        <h4 class="text-success" id="paymentAmount"></h4>
                    </div>
                    <div>
                        <p class="mb-0"><strong>Référence:</strong></p>
                        <p id="paymentReference"></p>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                <button type="button" class="btn btn-success" id="confirmPaymentBtn">Confirmer le paiement</button>
            </div>
        </div>
    </div>
</div>

<div id="toastContainer" class="toast-container position-fixed top-0 end-0 p-3"></div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="https://unpkg.com/leaflet-control-geocoder/dist/Control.Geocoder.js"></script>

<script>
let cart = new Map();
let map, marker, pharmacyLocation;

// Initialisation des coordonnées de la pharmacie depuis la base de données
const PHARMACY_LAT = <?= $parametres['pharmacie_latitude'] ?>;
const PHARMACY_LNG = <?= $parametres['pharmacie_longitude'] ?>;
const PRICE_PER_KM = <?= $parametres['prix_livraison_km'] ?>;

// Gestion des produits
document.getElementById('searchInput').addEventListener('input', filterProducts);
document.getElementById('categorieFilter').addEventListener('change', filterProducts);
document.getElementById('sortProducts').addEventListener('change', sortProducts);

// Gestion des options de paiement
document.querySelectorAll('.payment-option').forEach(option => {
    option.addEventListener('click', function() {
        // Retirer la classe selected de toutes les options
        document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
        
        // Ajouter la classe selected à l'option cliquée
        this.classList.add('selected');
        
        // Mettre à jour la méthode de paiement
        const method = this.dataset.method;
        document.getElementById('methodePaiement').value = method;
        
        // Cacher tous les formulaires de paiement
        document.querySelectorAll('.payment-form').forEach(form => form.style.display = 'none');
        
        // Afficher le formulaire correspondant
        if (method === 'Orange Money') {
            document.getElementById('orangeMoneyForm').style.display = 'block';
        } else if (method === 'MTN Mobile Money') {
            document.getElementById('mtnMomoForm').style.display = 'block';
        }
    });
});

// Sélectionner Espèces par défaut
document.querySelector('.payment-option[data-method="Espèces"]').classList.add('selected');

function filterProducts() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const categorie = document.getElementById('categorieFilter').value;
    
    document.querySelectorAll('.product-card').forEach(card => {
        const matchSearch = card.dataset.nom.includes(search);
        const matchCategorie = !categorie || card.dataset.categorie === categorie;
        card.style.display = matchSearch && matchCategorie ? '' : 'none';
    });
}

function sortProducts() {
    const sortBy = document.getElementById('sortProducts').value;
    const container = document.getElementById('productsContainer');
    const products = [...container.getElementsByClassName('product-card')];
    
    products.sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.dataset.nom.localeCompare(b.dataset.nom);
            case 'price-asc':
                return parseFloat(a.dataset.prix) - parseFloat(b.dataset.prix);
            case 'price-desc':
                return parseFloat(b.dataset.prix) - parseFloat(a.dataset.prix);
        }
    });
    
    products.forEach(product => container.appendChild(product));
}

// Gestion des quantités et du panier
function incrementQuantity(productId) {
    const input = document.getElementById(`qty_${productId}`);
    const max = parseInt(input.max);
    const currentValue = parseInt(input.value);
    if (currentValue < max) {
        input.value = currentValue + 1;
    }
}

function decrementQuantity(productId) {
    const input = document.getElementById(`qty_${productId}`);
    const currentValue = parseInt(input.value);
    if (currentValue > 1) {
        input.value = currentValue - 1;
    }
}

function addToCart(id, nom, prix, ordonnanceRequise, imagePath) {
    const quantity = parseInt(document.getElementById(`qty_${id}`).value);
    if (quantity <= 0) {
        showNotification('Quantité invalide', 'warning');
        return;
    }
    
    const item = cart.get(id) || { nom, prix, quantity: 0, ordonnanceRequise, imagePath };
    item.quantity += quantity;
    cart.set(id, item);
    updateCartDisplay();
    updateOrdonnanceRequirement();
    showNotification(`${nom} ajouté au panier`, 'success');
}

function removeFromCart(id) {
    cart.delete(id);
    updateCartDisplay();
    updateOrdonnanceRequirement();
    showNotification('Produit retiré du panier', 'warning');
}

function updateCartDisplay() {
    let html = '';
    let subtotal = 0;
    
    cart.forEach((item, id) => {
        const itemTotal = item.prix * item.quantity;
        subtotal += itemTotal;
        
        let imageHtml = '';
        if (item.imagePath) {
            imageHtml = `<img src="../../${item.imagePath}" class="cart-product-image" alt="${item.nom}">`;
        } else {
            imageHtml = `<img src="../../assets/img/no-image.png" class="cart-product-image" alt="No Image">`;
        }
        
        html += `
            <div class="card mb-2">
                <div class="card-body p-2">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="d-flex align-items-center">
                            ${imageHtml}
                            <div>
                                <h6 class="mb-0">
                                    ${item.nom}
                                    ${item.ordonnanceRequise ? '<i class="bi bi-file-medical text-warning"></i>' : ''}
                                </h6>
                                <small class="text-muted">${item.quantity} x ${item.prix} FCFA</small>
                            </div>
                        </div>
                        <div class="d-flex align-items-center">
                            <span class="me-2">${itemTotal} FCFA</span>
                            <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    document.getElementById('cartItems').innerHTML = html;
    document.getElementById('cartCount').textContent = cart.size;
    updateTotal();
}

function updateOrdonnanceRequirement() {
    const ordonnanceRequired = Array.from(cart.values()).some(item => item.ordonnanceRequise);
    const ordonnanceSection = document.getElementById('ordonnanceSection');
    const ordonnanceMessage = document.getElementById('ordonnanceMessage');
    
    if (ordonnanceRequired) {
        ordonnanceSection.style.display = 'block';
        ordonnanceMessage.textContent = 'Une ordonnance est requise pour certains produits du panier';
        ordonnanceMessage.className = 'text-danger';
    } else {
        ordonnanceSection.style.display = 'none';
        ordonnanceMessage.textContent = '';
    }
}

// Gestion de la carte et calcul de livraison
function initMap() {
    pharmacyLocation = [PHARMACY_LAT, PHARMACY_LNG];
    
    map = L.map('map').setView(pharmacyLocation, 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Marqueur de la pharmacie
    L.marker(pharmacyLocation, {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41]
        })
    }).addTo(map).bindPopup('Notre Pharmacie');

// Marqueur mobile pour la livraison
marker = L.marker(pharmacyLocation, {draggable: true}).addTo(map);

// Contrôle de recherche d'adresse
const geocoder = L.Control.geocoder({
    defaultMarkGeocode: false
})
.on('markgeocode', function(e) {
    const latlng = e.geocode.center;
    marker.setLatLng(latlng);
    map.setView(latlng, 16);
    updateDeliveryFee(latlng);
})
.addTo(map);

marker.on('drag', function() {
    updateDeliveryFee(marker.getLatLng());
});
}

function toggleLocationMap() {
const locationSection = document.getElementById('locationSection');
locationSection.style.display = 
    document.getElementById('modeLivraison').value === 'livraison' ? 'block' : 'none';

if (locationSection.style.display === 'block' && !map) {
    initMap();
    setTimeout(() => {
        map.invalidateSize();
    }, 100);
}
updateTotal();
}

function calculateDistance(lat1, lon1, lat2, lon2) {
const R = 6371; // Rayon de la Terre en km
const dLat = (lat2 - lat1) * Math.PI / 180;
const dLon = (lon2 - lon1) * Math.PI / 180;
const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
return R * c;
}

function updateDeliveryFee(latlng) {
const distance = calculateDistance(
    PHARMACY_LAT,
    PHARMACY_LNG,
    latlng.lat,
    latlng.lng
);

document.getElementById('deliveryDistance').textContent = distance.toFixed(2);

const deliveryFee = Math.min(Math.round(distance * PRICE_PER_KM), 3000);

document.getElementById('selectedLat').value = latlng.lat;
document.getElementById('selectedLng').value = latlng.lng;

document.getElementById('deliveryFeePreview').textContent = 
    `Prix de livraison estimé: ${deliveryFee} FCFA`;

updateTotal(deliveryFee);
}

function updateTotal(deliveryFee = 0) {
let subtotal = 0;
cart.forEach(item => subtotal += item.prix * item.quantity);

const total = document.getElementById('modeLivraison').value === 'livraison' ? 
    subtotal + deliveryFee : subtotal;

document.getElementById('subtotal').textContent = `${subtotal} FCFA`;
document.getElementById('deliveryFee').textContent = `${deliveryFee} FCFA`;
document.getElementById('cartTotal').textContent = `${total} FCFA`;
}

// Simulation de paiement mobile
function simulateMobilePayment(method, phoneNumber, amount) {
    return new Promise((resolve, reject) => {
        // Générer une référence de transaction
        const reference = method.substring(0, 3).toUpperCase() + '-' + Date.now().toString().substring(7);
        
        // Générer un code de confirmation aléatoire à 4 chiffres
        const confirmationCode = Math.floor(1000 + Math.random() * 9000).toString();
        
        // Afficher le modal de paiement
        const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        
        // Mettre à jour les informations dans le modal
        document.getElementById('paymentMethodTitle').textContent = method;
        document.getElementById('phoneNumberDisplay').textContent = phoneNumber;
        document.getElementById('paymentAmount').textContent = amount + ' FCFA';
        document.getElementById('paymentReference').textContent = reference;
        
        // Définir le logo selon la méthode
        if (method === 'Orange Money') {
            document.getElementById('paymentMethodLogo').src = '../../assets/img/orange-money.png';
        } else if (method === 'MTN Mobile Money') {
            document.getElementById('paymentMethodLogo').src = '../../assets/img/mtn-momo.png';
        }
        
        // Stocker la référence pour l'utiliser lors de la validation
        document.getElementById('referenceTransaction').value = reference;
        
        // Afficher le modal
        paymentModal.show();
        
        // Afficher le code de confirmation pour la simulation
        setTimeout(() => {
            document.getElementById('confirmationCode').value = confirmationCode;
            document.getElementById('simulationAlert').style.display = 'block';
        }, 1500);
        
        // Gérer la confirmation du paiement
        document.getElementById('confirmPaymentBtn').onclick = function() {
            const code = document.getElementById('confirmationCode').value;
            
            if (!code || code.length < 4) {
                showNotification('Veuillez entrer un code de confirmation valide', 'warning');
                return;
            }
            
            // Simuler une vérification du code
            if (code === confirmationCode) {
                paymentModal.hide();
                resolve(reference);
            } else {
                showNotification('Code de confirmation incorrect', 'danger');
            }
        };
        
        // Gérer l'annulation
        document.getElementById('paymentModal').addEventListener('hidden.bs.modal', function () {
            reject(new Error('Paiement annulé'));
        }, { once: true });
    });
}



// Validation du panier
document.getElementById('validateCartBtn').addEventListener('click', validateCart);

function validateCart() {
if (cart.size === 0) {
    showNotification('Le panier est vide', 'warning');
    return;
}

// Vérification de l'ordonnance si nécessaire
const ordonnanceRequired = Array.from(cart.values()).some(item => item.ordonnanceRequise);
if (ordonnanceRequired) {
    const ordonnanceFile = document.getElementById('ordonnance').files[0];
    if (!ordonnanceFile) {
        showNotification('Une ordonnance est requise pour certains produits', 'warning');
        return;
    }
}

// Vérification du mode de paiement
const paymentMethod = document.getElementById('methodePaiement').value;

// Si paiement mobile, vérifier le numéro de téléphone
if (paymentMethod === 'Orange Money' || paymentMethod === 'MTN Mobile Money') {
    let phoneNumber;
    
    if (paymentMethod === 'Orange Money') {
    phoneNumber = document.getElementById('orangeMoneyNumber').value;
    if (!phoneNumber || !phoneNumber.match(/^6[5-9][0-9]{7}$/)) {
        showNotification('Veuillez entrer un numéro Orange Money valide (commençant par 65-69)', 'warning');
        return;
    }
} else if (paymentMethod === 'MTN Mobile Money') {
    phoneNumber = document.getElementById('mtnMomoNumber').value;
    if (!phoneNumber || !phoneNumber.match(/^6[7-8][0-9]{7}$/)) {
        showNotification('Veuillez entrer un numéro MTN MoMo valide (commençant par 67-68)', 'warning');
        return;
    }
}
    
    // Simuler le paiement mobile
    const amount = document.getElementById('cartTotal').textContent.replace(' FCFA', '');
    
    simulateMobilePayment(paymentMethod, phoneNumber, amount)
        .then(reference => {
            // Paiement réussi, soumettre la commande
            submitOrder(reference);
        })
        .catch(error => {
            showNotification(error.message, 'warning');
        });
} else {
    // Paiement en espèces, soumettre directement la commande
    submitOrder();
}
}

function submitOrder(referenceTransaction = null) {
const formData = new FormData();
formData.append('action', 'commander');
formData.append('modelivraison', document.getElementById('modeLivraison').value);
formData.append('methode_paiement', document.getElementById('methodePaiement').value);
formData.append('total', document.getElementById('cartTotal').textContent.replace(' FCFA', ''));

if (referenceTransaction) {
    formData.append('reference_transaction', referenceTransaction);
}

if (document.getElementById('modeLivraison').value === 'livraison') {
    formData.append('latitude', document.getElementById('selectedLat').value);
    formData.append('longitude', document.getElementById('selectedLng').value);
}

if (document.getElementById('ordonnanceSection').style.display === 'block') {
    formData.append('ordonnance', document.getElementById('ordonnance').files[0]);
}

const products = [];
cart.forEach((item, id) => {
    products.push({
        id: id,
        quantity: item.quantity,
        price: item.prix
    });
});
formData.append('produits', JSON.stringify(products));

fetch(window.location.href, {
    method: 'POST',
    body: formData
})
.then(response => response.json())
.then(data => {
    if (data.success) {
        showNotification('Commande enregistrée avec succès', 'success');
        setTimeout(() => {
            cart.clear();
            updateCartDisplay();
            window.location.href = `confirmation.php?order=${data.orderId}`;
        }, 2000);
    } else {
        showNotification('Erreur: ' + data.message, 'danger');
    }
})
.catch(error => {
    showNotification('Erreur système: ' + error, 'danger');
});
}

function showNotification(message, type) {
const toast = document.createElement('div');
toast.className = `toast align-items-center text-white bg-${type} border-0 show`;
toast.setAttribute('role', 'alert');
toast.innerHTML = `
    <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
`;

const container = document.getElementById('toastContainer');
container.appendChild(toast);

setTimeout(() => toast.remove(), 3000);
}

// Initialisation
updateOrdonnanceRequirement();
</script>
</body>
</html>

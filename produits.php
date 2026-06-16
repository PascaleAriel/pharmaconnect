<?php
session_start();
require_once 'config/database.php';

// Récupération des produits avec leurs catégories
$sql = "SELECT p.*, cp.nomcategorie 
        FROM produit p 
        LEFT JOIN categorieproduit cp ON p.id_categorie = cp.id_categorie
        WHERE p.quantite_stock > 0
        ORDER BY p.nomproduit";
$stmt = $conn->prepare($sql);
$stmt->execute();
$produits = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Récupération des catégories pour le filtre
$sql = "SELECT * FROM categorieproduit ORDER BY nomcategorie";
$stmt = $conn->prepare($sql);
$stmt->execute();
$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nos Produits - Pharmacie</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <style>
        .product-card {
            transition: transform 0.3s;
        }
        .product-card:hover {
            transform: translateY(-5px);
        }
        .card-img-top {
            height: 200px;
            object-fit: contain;
            padding: 15px;
        }
        .product-badge {
            position: absolute;
            top: 10px;
            right: 10px;
            z-index: 10;
        }
    </style>
</head>
<body>
    <nav class="navbar navbar-expand-lg navbar-dark bg-success">
        <div class="container">
            <a class="navbar-brand" href="index.php">Pharmacie</a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarNav">
                <ul class="navbar-nav me-auto">
                    <li class="nav-item">
                        <a class="nav-link" href="index.php">Accueil</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link active" href="produits.php">Produits</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="contact.php">Contact</a>
                    </li>
                </ul>
                <ul class="navbar-nav">
                    <?php if(isset($_SESSION['user_id'])): ?>
                        <li class="nav-item">
                            <a class="nav-link" href="panier.php">
                                <i class="fas fa-shopping-cart"></i> Panier
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="profile.php">Mon Profil</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="config/logout.php">Déconnexion</a>
                        </li>
                    <?php else: ?>
                        <li class="nav-item">
                            <a class="nav-link" href="login.php">Connexion</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="signup.php">Inscription</a>
                        </li>
                    <?php endif; ?>
                </ul>
            </div>
        </div>
    </nav>

    <div class="container mt-5">
        <h1 class="text-center mb-4">Nos Produits Pharmaceutiques</h1>

        <!-- Filtres -->
        <div class="row mb-4">
            <div class="col-md-6">
                <select class="form-select" id="categorie-filter">
                    <option value="">Toutes les catégories</option>
                    <?php foreach($categories as $categorie): ?>
                        <option value="<?php echo $categorie['id_categorie']; ?>">
                            <?php echo htmlspecialchars($categorie['nomcategorie']); ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-md-6">
                <input type="text" class="form-control" id="search-input" placeholder="Rechercher un produit...">
            </div>
        </div>

        <!-- Liste des produits -->
        <div class="row" id="products-container">
            <?php foreach($produits as $produit): ?>
                <div class="col-md-4 mb-4 product-card" 
                     data-categorie="<?php echo $produit['id_categorie']; ?>"
                     data-nom="<?php echo strtolower($produit['nomproduit']); ?>">
                    <div class="card h-100 position-relative">
                        <?php if($produit['ordonnance_requise']): ?>
                            <span class="badge bg-danger product-badge">
                                <i class="fas fa-prescription"></i> Ordonnance requise
                            </span>
                        <?php endif; ?>
                        
                        <?php if(!empty($produit['image_path'])): ?>
                            <img src="<?php echo $produit['image_path']; ?>" class="card-img-top" alt="<?php echo htmlspecialchars($produit['nomproduit']); ?>">
                        <?php else: ?>
                            <img src="assets/img/no-image.png" class="card-img-top" alt="No Image">
                        <?php endif; ?>
                        
                        <div class="card-body">
                            <h5 class="card-title"><?php echo htmlspecialchars($produit['nomproduit']); ?></h5>
                            <p class="card-text">
                                <small class="text-muted"><?php echo htmlspecialchars($produit['nomcategorie']); ?></small>
                            </p>
                            <p class="card-text">
                                <strong>Prix: </strong><?php echo number_format($produit['prixunitaire'], 0, ',', ' '); ?> FCFA
                            </p>
                            <p class="card-text">
                                <strong>Stock: </strong><?php echo $produit['quantite_stock']; ?> unités
                            </p>
                            <p class="card-text">
                                <strong> <?php echo $produit['description']; ?></strong>
                            </p>
                            
                            <?php if(isset($_SESSION['user_id'])): ?>
                                <button class="btn btn-success add-to-cart" 
                                        data-id="<?php echo $produit['id_produit']; ?>">
                                    <i class="fas fa-cart-plus"></i> Ajouter au panier
                                </button>
                            <?php else: ?>
                                <a href="login.php" class="btn btn-outline-success">
                                    <i class="fas fa-sign-in-alt"></i> Connectez-vous pour commander
                                </a>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>

    <footer class="bg-dark text-white mt-5 py-4">
        <div class="container">
            <div class="row">
                <div class="col-md-12 text-center">
                    <p>© 2024 PharmaCare. Tous droits réservés.</p>
                </div>
            </div>
        </div>
    </footer>

    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        // Filtrage par catégorie et recherche
        function filterProducts() {
            const categorieValue = document.getElementById('categorie-filter').value;
            const searchValue = document.getElementById('search-input').value.toLowerCase();
            const products = document.getElementsByClassName('product-card');

            Array.from(products).forEach(product => {
                const productCategorie = product.dataset.categorie;
                const productNom = product.dataset.nom;
                const matchCategorie = !categorieValue || productCategorie === categorieValue;
                const matchSearch = !searchValue || productNom.includes(searchValue);
                
                product.style.display = matchCategorie && matchSearch ? 'block' : 'none';
            });
        }

        document.getElementById('categorie-filter').addEventListener('change', filterProducts);
        document.getElementById('search-input').addEventListener('input', filterProducts);

        // Gestion du panier
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.dataset.id;
                fetch('add_to_cart.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: 'product_id=' + productId
                })
                .then(response => response.json())
                .then(data => {
                    if(data.success) {
                        alert('Produit ajouté au panier avec succès');
                    } else {
                        alert('Erreur lors de l\'ajout au panier');
                    }
                })
                .catch(error => {
                    console.error('Erreur:', error);
                    alert('Une erreur est survenue');
                });
            });
        });
    </script>
</body>
</html>

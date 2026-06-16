<?php
session_start();
require_once 'config/database.php';

// Récupérer les zones de livraison
$sql = "SELECT * FROM parametres_systeme WHERE parametre IN ('frais_livraison', 'seuil_livraison_gratuite')";
$stmt = $conn->prepare($sql);
$stmt->execute();
$params = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Service de Livraison - Pharmacie</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <style>
        .feature-card {
            border: none;
            transition: transform 0.3s;
            margin-bottom: 20px;
        }
        .feature-card:hover {
            transform: translateY(-5px);
        }
        .feature-icon {
            font-size: 2.5rem;
            color: #198754;
            margin-bottom: 1rem;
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
                        <a class="nav-link" href="produits.php">Produits</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="contact.php">Contact</a>
                    </li>
                </ul>
                <ul class="navbar-nav">
                    <?php if(isset($_SESSION['user_id'])): ?>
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
        <h1 class="text-center mb-5">Notre Service de Livraison</h1>

        <!-- Informations principales -->
        <div class="row mb-5">
            <div class="col-md-6">
                <h2>Livraison à Domicile</h2>
                <p class="lead">Nous livrons vos médicaments directement chez vous en toute sécurité.</p>
                <ul class="list-unstyled">
                <strong>
                    <li><i class="fas fa-check text-success me-2"></i> Livraison rapide sous 24h</li>
                    <li><i class="fas fa-check text-success me-2"></i> Frais de livraison : <?php echo $params['frais_livraison'] ?? '1000'; ?> FCFA</li>
                    <li><i class="fas fa-check text-success me-2"></i> Livraison gratuite à partir de <?php echo $params['seuil_livraison_gratuite'] ?? '10000'; ?> FCFA d'achat</li>
                </strong>
                </ul>
            </div>
            <div class="col-md-6">
                <div class="card">
                    <div class="card-body">
                        <h3>Zones de Livraison</h3>
                        <ul class="list-group list-group-flush">
                            <li class="list-group-item">Yaoundé Centre</li>
                            <li class="list-group-item">Bastos</li>
                            <li class="list-group-item">Mvan</li>
                            <li class="list-group-item">Nsam</li>
                            <li class="list-group-item">Mvog-Mbi</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>

        <!-- Caractéristiques -->
        <div class="row mb-5">
            <div class="col-md-4">
                <div class="card feature-card text-center">
                    <div class="card-body">
                        <i class="fas fa-truck feature-icon"></i>
                        <h4>Livraison Express</h4>
                        <p>Livraison rapide et sécurisée de vos médicaments dans les meilleurs délais.</p>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card feature-card text-center">
                    <div class="card-body">
                        <i class="fas fa-shield-alt feature-icon"></i>
                        <h4>Sécurité Garantie</h4>
                        <p>Transport sécurisé avec respect de la chaîne du froid pour vos médicaments.</p>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card feature-card text-center">
                    <div class="card-body">
                        <i class="fas fa-map-marked-alt feature-icon"></i>
                        <h4>Suivi en Temps Réel</h4>
                        <p>Suivez votre livraison en temps réel depuis votre espace client.</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Comment ça marche -->
        <div class="card mb-5">
            <div class="card-body">
                <h3 class="card-title text-center mb-4">Comment ça marche ?</h3>
                <div class="row">
                    <div class="col-md-3 text-center">
                        <div class="h1 text-success">1</div>
                        <h5>Commandez</h5>
                        <p>Passez votre commande en ligne</p>
                    </div>
                    <div class="col-md-3 text-center">
                        <div class="h1 text-success">2</div>
                        <h5>Validation</h5>
                        <p>Nous validons votre ordonnance</p>
                    </div>
                    <div class="col-md-3 text-center">
                        <div class="h1 text-success">3</div>
                        <h5>Préparation</h5>
                        <p>Nous préparons votre commande</p>
                    </div>
                    <div class="col-md-3 text-center">
                        <div class="h1 text-success">4</div>
                        <h5>Livraison</h5>
                        <p>Nous livrons à votre adresse</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Call to Action -->
        <div class="text-center mb-5">
            <h3>Prêt à commander ?</h3>
            <p>Découvrez notre gamme de produits et profitez de notre service de livraison.</p>
            <a href="produits.php" class="btn btn-success btn-lg">
                <i class="fas fa-shopping-cart"></i> Commander maintenant
            </a>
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

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>

<?php
session_start();
require_once 'config/database.php';
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pharmacie - Accueil</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="assets/css/style.css">
<style>
    :root {
        --transition-speed: 0.3s;
    }
    .logo-container {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        overflow: hidden;
        border: 2px solid rgba(255, 255, 255, 0.5);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all var(--transition-speed) ease;
        background-color: rgb(255, 255, 255);
    }
    .logo-container:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    }
    .logo-img {
        width: 80%;
        height: 80%;
        object-fit: cover;
        transition: all var(--transition-speed) ease;
    }
    .welcome-image {
        max-width: 100%;
        height: auto;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        margin: 20px 0 40px 0;
    }
    .brand-text {
        font-size: 1.4rem;
        letter-spacing: 0.5px;
    }
    </style>
</head>
<body>
    <nav class="navbar navbar-expand-lg navbar-dark bg-success">
        <div class="container">
        <a class="navbar-brand d-flex align-items-center" href="index.php">
            <div class="logo-container me-2">
                <img src="assets/img/PC.png" alt="Pharmacie" class="logo-img">
            </div>
            <span class="brand-text fw-bold">Phama<span class="text-muted">Care</span></span>
        </a>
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
                        <a class="nav-link" href="pharmapages/client/consultation.php">Consultations</a>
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
        <div class="row">
            <div class="col-md-12 text-center mb-3">
                <h1>Bienvenue Dans notre Pharmacie</h1>
                <p class="lead">Votre santé, notre priorité</p>
                <img src="assets/img/PC.png" alt="Bienvenue à la Pharmacie" class="welcome-image">
            </div>
        </div>

        <div class="row mb-5">
            <div class="col-md-4">
                <div class="card h-100 shadow-sm">
                    <div class="card-body text-center">
                        <h3>Nos Produits</h3>
                        <p>Découvrez notre large gamme de produits pharmaceutiques.</p>
                        <a href="produits.php" class="btn btn-success">Voir les produits</a>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card h-100 shadow-sm">
                    <div class="card-body text-center">
                        <h3>Consultation</h3>
                        <p>Consultez nos pharmaciens en ligne pour des conseils.</p>
                        <!--<a href="pharmapages/client/consultation.php" class="btn btn-success">Prendre rendez-vous</a>-->
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card h-100 shadow-sm">
                    <div class="card-body text-center">
                        <h3>Livraison</h3>
                        <p>Livraison rapide et sécurisée de vos médicaments.</p>
                        <a href="livraison.php" class="btn btn-success">En savoir plus</a>
                    </div>
                </div>
            </div>
        </div>

<footer class="bg-dark text-white mt-5 py-4">
<center>
        <div class="row">
            <div class="col-md-6">
                <h2>Horaires d'ouverture</h2>
                <ul class="list-unstyled">
                    <li>Lundi - Vendredi : 8h00 - 20h00</li>
                    <li>Samedi : 9h00 - 18h00</li>
                    <li>Dimanche : 10h00 - 13h00</li>
                </ul>
            </div>
            <div class="col-md-6">
                <h2>Contact d'urgence</h2>
                <p>Téléphone : +237 656 774 288</p>
                <p>Email : contact@pharmacare.com</p>
            </div>
        </div>
    </div>
    </center>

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

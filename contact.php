<?php
session_start();
require_once 'config/database.php';

// Récupérer les informations de contact depuis les paramètres
$sql = "SELECT * FROM parametres_systeme WHERE parametre IN ('adresse_pharmacie', 'telephone_pharmacie', 'email_pharmacie', 'horaires')";
$stmt = $conn->prepare($sql);
$stmt->execute();
$params = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

// Traitement du formulaire de contact
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nom = $_POST['nom'];
    $email = $_POST['email'];
    $sujet = $_POST['sujet'];
    $message = $_POST['message'];

    $sql = "INSERT INTO messages_contact (nom, email, sujet, message, date_envoi) 
            VALUES (:nom, :email, :sujet, :message, NOW())";
    $stmt = $conn->prepare($sql);
    $success = $stmt->execute([
        ':nom' => $nom,
        ':email' => $email,
        ':sujet' => $sujet,
        ':message' => $message
    ]);

    if ($success) {
        $message_success = "Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.";
    }
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact - Pharmacie</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <style>
        .contact-info {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
        }
        .contact-icon {
            font-size: 2rem;
            color: #198754;
            margin-bottom: 1rem;
        }
        .map-container {
            height: 400px;
            width: 100%;
            border-radius: 10px;
            overflow: hidden;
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
                        <a class="nav-link active" href="contact.php">Contact</a>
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
        <h1 class="text-center mb-5">Contactez-nous</h1>

        <?php if(isset($message_success)): ?>
            <div class="alert alert-success text-center">
                <?php echo $message_success; ?>
            </div>
        <?php endif; ?>

        <div class="row mb-5">
            <!-- Informations de contact -->
            <div class="col-md-4">
                <div class="contact-info">
                    <div class="text-center mb-4">
                        <i class="fas fa-map-marker-alt contact-icon"></i>
                        <h4>Adresse</h4>
                        <p><?php echo $params['adresse_pharmacie'] ?? '123 Rue Example'; ?></p>
                    </div>
                    <div class="text-center mb-4">
                        <i class="fas fa-phone contact-icon"></i>
                        <h4>Téléphone</h4>
                        <p><?php echo $params['telephone_pharmacie'] ?? '+237 656 774 288'; ?></p>
                    </div>
                    <div class="text-center mb-4">
                        <i class="fas fa-envelope contact-icon"></i>
                        <h4>Email</h4>
                        <p><?php echo $params['email_pharmacie'] ?? 'contact@pharmacare.com'; ?></p>
                    </div>
                    <div class="text-center">
                        <i class="fas fa-clock contact-icon"></i>
                        <h4>Horaires d'ouverture</h4>
                        <p><?php echo nl2br($params['horaires'] ?? "Lun-Ven: 8h-20h\nSam: 9h-18h\nDim: 10h-13h"); ?></p>
                    </div>
                </div>
            </div>

            <!-- Formulaire de contact -->
            <div class="col-md-8">
                <div class="card">
                    <div class="card-body">
                        <form method="POST" action="">
                            <div class="mb-3">
                                <label for="nom" class="form-label">Nom complet</label>
                                <input type="text" class="form-control" id="nom" name="nom" required>
                            </div>
                            <div class="mb-3">
                                <label for="email" class="form-label">Email</label>
                                <input type="email" class="form-control" id="email" name="email" required>
                            </div>
                            <div class="mb-3">
                                <label for="sujet" class="form-label">Sujet</label>
                                <input type="text" class="form-control" id="sujet" name="sujet" required>
                            </div>
                            <div class="mb-3">
                                <label for="message" class="form-label">Message</label>
                                <textarea class="form-control" id="message" name="message" rows="5" required></textarea>
                            </div>
                            <button type="submit" class="btn btn-success w-100">
                                <i class="fas fa-paper-plane"></i> Envoyer le message
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>

        <!-- Carte Google Maps -->
        <div class="map-container mb-5">
            <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.7457453243897!2d11.5141!3d3.8667!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zM8KwNTInMDAuMCJOIDExwrAzMCc0OC4wIkU!5e0!3m2!1sfr!2scm!4v1635789012345!5m2!1sfr!2scm"
                width="100%" 
                height="100%" 
                style="border:0;" 
                allowfullscreen="" 
                loading="lazy">
            </iframe>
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

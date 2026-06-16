<?php
global $conn;
session_start();
require 'config/database.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $nom = trim($_POST['nom']);
    $prenom = trim($_POST['prenom']);
    $email = trim($_POST['email']);
    $password = trim($_POST['motdepasse']);
    $confirm_password = trim($_POST['confirm_motdepasse']);
    $telephone = trim($_POST['telephone']);
    $adresse = trim($_POST['adresse']);
    $genre = $_POST['genre'];
    $date_naissance = $_POST['date_naissance'];
    $idrole = 4; // Client par défaut

    if (empty($nom) || empty($prenom) || empty($email) || empty($password) || empty($telephone) || empty($adresse)) {
        $error = "Veuillez remplir tous les champs obligatoires.";
    } elseif ($password !== $confirm_password) {
        $error = "Les mots de passe ne correspondent pas.";
    } elseif (strlen($password) < 8) {
        $error = "Le mot de passe doit contenir au moins 8 caractères.";
    } else {
        $stmt = $conn->prepare('SELECT * FROM utilisateur WHERE email = :email');
        $stmt->execute(['email' => $email]);
        $exist = $stmt->fetch();

        if ($exist) {
            $error = "Cette adresse email est déjà utilisée.";
        } else {
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $conn->prepare("INSERT INTO utilisateur(nom, prenom, email, motdepasse, telephone, adresse, idrole, genre, date_naissance, datecreation) VALUES (:nom, :prenom, :email, :motdepasse, :telephone, :adresse, :idrole, :genre, :date_naissance, NOW())");
            
            try {
                $stmt->execute([
                    'nom' => $nom,
                    'prenom' => $prenom,
                    'email' => $email,
                    'motdepasse' => $hashedPassword,
                    'telephone' => $telephone,
                    'adresse' => $adresse,
                    'idrole' => $idrole,
                    'genre' => $genre,
                    'date_naissance' => $date_naissance
                ]);
                header("Location:index.php");
                $success = "Inscription réussie ! Vous pouvez maintenant vous connecter.";
                
            } catch(PDOException $e) {
                $error = "Une erreur est survenue lors de l'inscription.";
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inscription - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        body {
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            font-family: 'Poppins', sans-serif;
            padding: 20px 0;
        }
        .auth-wrapper {
            width: 100%;
            max-width: 700px;
            margin: 0 auto;
            padding: 15px;
        }
        .auth-card {
            border: none;
            border-radius: 15px;
            box-shadow: 0 10px 20px rgba(0,0,0,0.1);
            background: rgba(255,255,255,0.9);
        }
        .auth-card .card-header {
            background: none;
            border-bottom: 1px solid rgba(0,0,0,0.1);
            color: #198754;
        }
        .form-control, .form-select {
            border-radius: 8px;
            padding: 12px;
            border: 1px solid #dce7f1;
        }
        .form-control:focus, .form-select:focus {
            border-color: #198754;
            box-shadow: 0 0 0 0.2rem rgba(25,135,84,0.25);
        }
        .btn-success {
            padding: 12px;
            border-radius: 8px;
            font-weight: 500;
        }
        .fade-in {
            animation: fadeIn 0.5s ease-in;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    </style>
</head>
<body>
<div class="auth-wrapper">
    <div class="auth-card card fade-in">
        <div class="card-header text-center py-4">
            <h3 class="mb-0">Pharmacare - Créer un compte</h3>
        </div>
        <div class="card-body p-4">
            <?php if (isset($error)): ?>
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    <?php echo $error; ?>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            <?php endif; ?>
            
            <?php if (isset($success)): ?>
                <div class="alert alert-success alert-dismissible fade show" role="alert">
                    <i class="bi bi-check-circle-fill me-2"></i>
                    <?php echo $success; ?>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            <?php endif; ?>

            <form method="post" action="" class="needs-validation" novalidate>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label for="nom" class="form-label">
                            <i class="bi bi-person-fill me-2"></i>Nom
                        </label>
                        <input type="text" class="form-control" id="nom" name="nom" required>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label for="prenom" class="form-label">
                            <i class="bi bi-person-fill me-2"></i>Prénom
                        </label>
                        <input type="text" class="form-control" id="prenom" name="prenom" required>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label for="email" class="form-label">
                            <i class="bi bi-envelope-fill me-2"></i>Email
                        </label>
                        <input type="email" class="form-control" id="email" name="email" required>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label for="telephone" class="form-label">
                            <i class="bi bi-telephone-fill me-2"></i>Téléphone
                        </label>
                        <input type="tel" class="form-control" id="telephone" name="telephone" required>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label for="motdepasse" class="form-label">
                            <i class="bi bi-lock-fill me-2"></i>Mot de passe
                        </label>
                        <input type="password" class="form-control" id="motdepasse" name="motdepasse" required>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label for="confirm_motdepasse" class="form-label">
                            <i class="bi bi-lock-fill me-2"></i>Confirmer le mot de passe
                        </label>
                        <input type="password" class="form-control" id="confirm_motdepasse" name="confirm_motdepasse" required>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-6 mb-3">
                        <label for="genre" class="form-label">
                            <i class="bi bi-gender-ambiguous me-2"></i>Genre
                        </label>
                        <select class="form-select" id="genre" name="genre" required>
                            <option value="">Choisir...</option>
                            <option value="Homme">Homme</option>
                            <option value="Femme">Femme</option>
                            <option value="Autre">Autre</option>
                        </select>
                    </div>
                    <div class="col-md-6 mb-3">
                        <label for="date_naissance" class="form-label">
                            <i class="bi bi-calendar-fill me-2"></i>Date de naissance
                        </label>
                        <input type="date" class="form-control" id="date_naissance" name="date_naissance" required>
                    </div>
                </div>

                <div class="mb-3">
                    <label for="adresse" class="form-label">
                        <i class="bi bi-geo-alt-fill me-2"></i>Adresse
                    </label>
                    <textarea class="form-control" id="adresse" name="adresse" rows="2" required></textarea>
                </div>

                <div class="mb-3 form-check">
                    <input type="checkbox" class="form-check-input" id="terms" required>
                    <label class="form-check-label" for="terms">
                        J'accepte les conditions d'utilisation et la politique de confidentialité
                    </label>
                </div>

                <div class="d-grid gap-2">
                    <button type="submit" class="btn btn-success">
                        <i class="bi bi-person-plus-fill me-2"></i>Créer mon compte
                    </button>
                </div>
            </form>
        </div>
        <div class="card-footer text-center py-3 bg-light">
            <p class="mb-0">Déjà inscrit ? 
                <a href="login.php" class="text-success">Se connecter</a>
            </p>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
(function () {
    'use strict'
    const forms = document.querySelectorAll('.needs-validation')
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', event => {
            if (!form.checkValidity()) {
                event.preventDefault()
                event.stopPropagation()
            }
            form.classList.add('was-validated')
        }, false)
    })
})()
</script>
</body>
</html>

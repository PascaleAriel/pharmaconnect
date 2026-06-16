<?php
global $conn;
require 'config/database.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $email = trim($_POST['email']);
    $motdepasse = trim($_POST['motdepasse']);

    if (empty($email) || empty($motdepasse)) {
        $error = "Veuillez remplir tous les champs";
    } else {
        $stmt = $conn->prepare('SELECT * FROM utilisateur WHERE email = :email AND statut_compte = "Actif"');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if ($user && password_verify($motdepasse, $user['motdepasse'])) {
            // Définir le nom de session en fonction du rôle
            switch ($user['idrole']) {
                case 1: session_name('admin_session'); break;
                case 2: session_name('pharma_session'); break;
                case 3: session_name('comptable_session'); break;
                case 4: session_name('client_session'); break;
            }
            session_start();

            // Enregistrement de la connexion
            $ip = $_SERVER['REMOTE_ADDR'];
            $stmt = $conn->prepare('INSERT INTO historique_connexion (id_utilisateur, date_connexion, adresse_ip) VALUES (:id, NOW(), :ip)');
            $stmt->execute(['id' => $user['id_utilisateur'], 'ip' => $ip]);

            $_SESSION['user'] = [
                'id_utilisateur' => $user['id_utilisateur'],
                'nom' => $user['nom'],
                'prenom' => $user['prenom'],
                'email' => $user['email'],
                'idrole' => $user['idrole'],
            ];

            // Mise à jour last_active
            $stmt = $conn->prepare('UPDATE utilisateur SET last_active = NOW() WHERE id_utilisateur = :id');
            $stmt->execute(['id' => $user['id_utilisateur']]);

            switch ($user['idrole']) {
                case 1: header("Location: pharmapages/administrateur/indexadministrateur.php"); break;
                case 2: header('Location: pharmapages/pharmacien/indexpharmacien.php'); break;
                case 3: header('Location: pharmapages/comptable/indexcomptable.php'); break;
                case 4: header('Location: pharmapages/client/indexclient.php'); break;
            }
            exit;
        } else {
            $error = "Email ou mot de passe incorrects.";
        }
    }
}

?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Connexion - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        body {
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            font-family: 'Poppins', sans-serif;
        }
        .auth-wrapper {
            width: 100%;
            max-width: 450px;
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
        .form-control {
            border-radius: 8px;
            padding: 12px;
            border: 1px solid #dce7f1;
        }
        .form-control:focus {
            border-color: #198754;
            box-shadow: 0 0 0 0.2rem rgba(25,135,84,0.25);
        }
        .btn-primary {
            background-color: #198754;
            border: none;
            padding: 12px;
            border-radius: 8px;
            font-weight: 500;
        }
        .btn-primary:hover {
            background-color: #146c43;
        }
        .fade-in {
            animation: fadeIn 0.5s ease-in;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .password-toggle {
            position: relative;
        }
        .password-toggle i {
            position: absolute;
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            cursor: pointer;
        }
    </style>
</head>
<body>
<div class="auth-wrapper">
    <div class="auth-card card fade-in">
        <div class="card-header text-center py-4">
            <h3 class="mb-0">Pharmacare - Connexion</h3>
        </div>
        <div class="card-body p-4">
            <?php if (isset($error)): ?>
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    <?php echo $error; ?>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            <?php endif; ?>

            <form method="post" action="" class="needs-validation" novalidate>
                <div class="mb-4">
                    <label for="email" class="form-label">
                        <i class="bi bi-envelope-fill me-2"></i>Adresse e-mail
                    </label>
                    <input type="email" class="form-control" id="email" name="email" required>
                    <div class="invalid-feedback">Veuillez entrer une adresse email valide.</div>
                </div>

                <div class="mb-4">
                    <label for="motdepasse" class="form-label">
                        <i class="bi bi-lock-fill me-2"></i>Mot de passe
                    </label>
                    <div class="password-toggle">
                        <input type="password" class="form-control" id="motdepasse" name="motdepasse" required>
                        <i class="bi bi-eye-slash" id="togglePassword"></i>
                    </div>
                    <div class="invalid-feedback">Veuillez entrer votre mot de passe.</div>
                </div>

                <div class="mb-4 form-check">
                    <input type="checkbox" class="form-check-input" id="remember">
                    <label class="form-check-label" for="remember">Se souvenir de moi</label>
                </div>

                <div class="d-grid gap-2">
                    <button type="submit" class="btn btn-primary">
                        <i class="bi bi-box-arrow-in-right me-2"></i>Se connecter
                    </button>
                </div>
            </form>
        </div>
        <div class="card-footer text-center py-3 bg-light">
            <p class="mb-0">Vous n'avez pas de compte ? 
                <a href="signup.php" class="text-success">S'inscrire</a>
            </p>
            <p class="mt-2 mb-0">
                <a href="forgot-password.php" class="text-muted">Mot de passe oublié ?</a>
            </p>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
document.getElementById('togglePassword').addEventListener('click', function() {
    const password = document.getElementById('motdepasse');
    const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
    password.setAttribute('type', type);
    this.classList.toggle('bi-eye');
    this.classList.toggle('bi-eye-slash');
});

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

<?php
require_once '../../config/database.php';
$user_id = $_SESSION['user']['id_utilisateur'];

// Get user details with role
$sql = "SELECT u.*, r.role 
        FROM utilisateur u 
        JOIN role r ON u.idrole = r.idrole 
        WHERE u.id_utilisateur = ?";
$stmt = $conn->prepare($sql);
$stmt->execute([$user_id]);
$user = $stmt->fetch();

// Handle profile update
if(isset($_POST['action']) && $_POST['action'] == 'update_profile') {
    $sql = "UPDATE utilisateur SET 
            nom = ?,
            prenom = ?,
            email = ?,
            telephone = ?,
            adresse = ?,
            date_naissance = ?,
            genre = ?
            WHERE id_utilisateur = ?";
            
    $stmt = $conn->prepare($sql);
    $stmt->execute([
        $_POST['nom'],
        $_POST['prenom'],
        $_POST['email'],
        $_POST['telephone'],
        $_POST['adresse'],
        $_POST['date_naissance'],
        $_POST['genre'],
        $user_id
    ]);
    
    header("Location: profil_admin.php?success=1");
    exit();
}

// Handle password update
if(isset($_POST['action']) && $_POST['action'] == 'update_password') {
    if(password_verify($_POST['current_password'], $user['motdepasse'])) {
        if($_POST['new_password'] === $_POST['confirm_password']) {
            $new_password = password_hash($_POST['new_password'], PASSWORD_DEFAULT);
            
            $sql = "UPDATE utilisateur SET motdepasse = ? WHERE id_utilisateur = ?";
            $stmt = $conn->prepare($sql);
            $stmt->execute([$new_password, $user_id]);
            
            header("Location: profil_admin.php?success=2");
            exit();
        } else {
            header("Location: profil_admin.php?error=2"); // Passwords don't match
        }
    } else {
        header("Location: profil_admin.php?error=1"); // Wrong current password
    }
}
?>

    <style>
        .profile-header {
            background: #00827F;
            color: white;
            padding: 2rem 0;
            margin-bottom: 2rem;
        }
        .profile-image {
            width: 150px;
            height: 150px;
            border-radius: 50%;
            background: rgba(255,255,255,0.2);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1rem;
        }
        .card {
            border: none;
            box-shadow: 0 0 15px rgba(0,0,0,0.1);
        }
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 20px;
        }
    </style>
        <main class="col-md-9 ms-sm-auto col-lg-10 px-md-4">
            <div class="profile-header">
                <div class="container text-center">
                    <div class="profile-image">
                        <i class="bi bi-person-circle" style="font-size: 4rem;"></i>
                    </div>
                    <h2><?= htmlspecialchars($user['prenom'] . ' ' . $user['nom']) ?></h2>
                    <p class="mb-0"><?= htmlspecialchars($user['role']) ?></p>
                </div>
            </div>

            <div class="container pb-5">
                <div class="row justify-content-center">
                    <div class="col-md-8">
                        <?php if(isset($_GET['success'])): ?>
                            <div class="alert alert-success alert-dismissible fade show">
                                <?php if($_GET['success'] == 1): ?>
                                    Profil mis à jour avec succès
                                <?php elseif($_GET['success'] == 2): ?>
                                    Mot de passe modifié avec succès
                                <?php endif; ?>
                                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                            </div>
                        <?php endif; ?>

                        <?php if(isset($_GET['error'])): ?>
                            <div class="alert alert-danger alert-dismissible fade show">
                                <?php if($_GET['error'] == 1): ?>
                                    Mot de passe actuel incorrect
                                <?php elseif($_GET['error'] == 2): ?>
                                    Les nouveaux mots de passe ne correspondent pas
                                <?php endif; ?>
                                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                            </div>
                        <?php endif; ?>

                        <div class="card mb-4">
                            <div class="card-header bg-white">
                                <h5 class="mb-0">Informations personnelles</h5>
                            </div>
                            <div class="card-body">
                                <form method="POST" action="">
                                    <input type="hidden" name="action" value="update_profile">
                                    
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">Nom</label>
                                            <input type="text" class="form-control" name="nom" value="<?= htmlspecialchars($user['nom']) ?>" required>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">Prénom</label>
                                            <input type="text" class="form-control" name="prenom" value="<?= htmlspecialchars($user['prenom']) ?>" required>
                                        </div>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">Email</label>
                                        <input type="email" class="form-control" name="email" value="<?= htmlspecialchars($user['email']) ?>" required>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">Téléphone</label>
                                        <input type="tel" class="form-control" name="telephone" value="<?= htmlspecialchars($user['telephone']) ?>">
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">Adresse</label>
                                        <textarea class="form-control" name="adresse" rows="2"><?= htmlspecialchars($user['adresse']) ?></textarea>
                                    </div>

                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">Date de naissance</label>
                                            <input type="date" class="form-control" name="date_naissance" value="<?= $user['date_naissance'] ?>">
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">Genre</label>
                                            <select class="form-select" name="genre">
                                                <option value="Homme" <?= $user['genre'] == 'Homme' ? 'selected' : '' ?>>Homme</option>
                                                <option value="Femme" <?= $user['genre'] == 'Femme' ? 'selected' : '' ?>>Femme</option>
                                                <option value="Autre" <?= $user['genre'] == 'Autre' ? 'selected' : '' ?>>Autre</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div class="d-flex justify-content-between">
                                        <a href="indexadministrateur.php" class="btn btn-outline-secondary">
                                            <i class="bi bi-arrow-left"></i> Retour
                                        </a>
                                        <button type="submit" class="btn btn-success">
                                            <i class="bi bi-check-circle"></i> Enregistrer les modifications
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        <div class="card">
                            <div class="card-header bg-white">
                                <h5 class="mb-0">Changer le mot de passe</h5>
                            </div>
                            <div class="card-body">
                                <form method="POST" action="">
                                    <input type="hidden" name="action" value="update_password">
                                    
                                    <div class="mb-3">
                                        <label class="form-label">Mot de passe actuel</label>
                                        <input type="password" class="form-control" name="current_password" required>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">Nouveau mot de passe</label>
                                        <input type="password" class="form-control" name="new_password" required>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">Confirmer le nouveau mot de passe</label>
                                        <input type="password" class="form-control" name="confirm_password" required>
                                    </div>

                                    <button type="submit" class="btn btn-warning">
                                        <i class="bi bi-lock"></i> Changer le mot de passe
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

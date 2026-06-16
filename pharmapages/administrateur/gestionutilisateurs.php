<?php
require_once('../../config/database.php');

//if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
//    redirectTo('../../index.php');
//    exit();
//}

// Fetch all users with their roles
$sql = "SELECT u.*, r.role 
        FROM utilisateur u 
        JOIN role r ON u.idrole = r.idrole 
        ORDER BY u.datecreation DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$users = $stmt->fetchAll();

// Fetch all roles for the add/edit form
$sql_roles = "SELECT * FROM role";
$stmt = $conn->prepare($sql_roles);
$stmt->execute();
$roles = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <div class="card shadow-sm">
        <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
                <!--<div>
                    <h4 class="mb-0">Gestion des Utilisateurs</h4>
                    <nav aria-label="breadcrumb">
                        <ol class="breadcrumb mb-0 small">
                            <li class="breadcrumb-item"><a href="#">Dashboard</a></li>
                            <li class="breadcrumb-item active">Utilisateurs</li>
                        </ol>
                    </nav>
                </div>-->
                <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addUserModal">
                    <i class="fas fa-plus me-2"></i>Nouvel Utilisateur
                </button>
            </div>
        </div>
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nom</th>
                            <th>Prénom</th>
                            <th>Email</th>
                            <th>Rôle</th>
                            <th>Statut</th>
                            <th>Date création</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach($users as $user): ?>
                            <tr>
                                <td><?php echo $user['id_utilisateur']; ?></td>
                                <td><?php echo $user['nom']; ?></td>
                                <td><?php echo $user['prenom']; ?></td>
                                <td><?php echo $user['email']; ?></td>
                                <td>
                                    <span class="badge bg-<?php echo getRoleBadgeClass($user['role']); ?>">
                                        <?php echo $user['role']; ?>
                                    </span>
                                </td>
                                <td>
                                    <span class="badge bg-<?php echo getStatusBadgeClass($user['statut_compte']); ?>">
                                        <?php echo $user['statut_compte']; ?>
                                    </span>
                                </td>
                                <td><?php echo date('d/m/Y', strtotime($user['datecreation'])); ?></td>
                                <td>
                                    <div class="btn-group">
                                        <button class="btn btn-sm btn-outline-primary" 
                                                onclick="editUser(<?php echo htmlspecialchars(json_encode($user)); ?>)">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-sm btn-outline-danger" 
                                                onclick="deleteUser(<?php echo $user['id_utilisateur']; ?>)">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
    <!-- Add User Modal -->
    <div class="modal fade" id="addUserModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Nouvel Utilisateur</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <form id="addUserForm">
                    <div class="modal-body">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label class="form-label">Nom</label>
                                <input type="text" class="form-control" name="nom" required>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">Prénom</label>
                                <input type="text" class="form-control" name="prenom" required>
                            </div>
                            <div class="col-12">
                                <label class="form-label">Email</label>
                                <input type="email" class="form-control" name="email" required>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">Rôle</label>
                                <select class="form-select" name="idrole" required>
                                    <?php foreach($roles as $role): ?>
                                        <option value="<?php echo $role['idrole']; ?>">
                                            <?php echo $role['role']; ?>
                                        </option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">Mot de passe</label>
                                <input type="password" class="form-control" name="motdepasse" required>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                        <button type="submit" class="btn btn-primary">Enregistrer</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <?php
    function getRoleBadgeClass($role) {
        switch($role) {
            case 'Administrateur': return 'danger';
            case 'Pharmacien': return 'success';
            case 'Comptable': return 'info';
            case 'Client': return 'primary';
            default: return 'secondary';
        }
    }

    function getStatusBadgeClass($status) {
        switch($status) {
            case 'Actif': return 'success';
            case 'Inactif': return 'warning';
            case 'Suspendu': return 'danger';
            default: return 'secondary';
        }
    }
    ?>
    <div class="modal fade" id="editUserModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Modifier l'utilisateur</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <form id="editUserForm">
                    <input type="hidden" name="id_utilisateur" id="edit_id_utilisateur">
                    <div class="modal-body">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label class="form-label">Nom</label>
                                <input type="text" class="form-control" name="nom" id="edit_nom" required>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">Prénom</label>
                                <input type="text" class="form-control" name="prenom" id="edit_prenom" required>
                            </div>
                            <div class="col-12">
                                <label class="form-label">Email</label>
                                <input type="email" class="form-control" name="email" id="edit_email" required>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">Rôle</label>
                                <select class="form-select" name="idrole" id="edit_idrole" required>
                                    <?php foreach($roles as $role): ?>
                                        <option value="<?php echo $role['idrole']; ?>">
                                            <?php echo $role['role']; ?>
                                        </option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <label class="form-label">Statut</label>
                                <select class="form-select" name="statut_compte" id="edit_statut_compte">
                                    <option value="Actif">Actif</option>
                                    <option value="Inactif">Inactif</option>
                                    <option value="Suspendu">Suspendu</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                        <button type="submit" class="btn btn-primary">Enregistrer</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script>
    function editUser(user) {
        // Fill the edit form with user data
        document.getElementById('edit_id_utilisateur').value = user.id_utilisateur;
        document.getElementById('edit_nom').value = user.nom;
        document.getElementById('edit_prenom').value = user.prenom;
        document.getElementById('edit_email').value = user.email;
        document.getElementById('edit_idrole').value = user.idrole;
        document.getElementById('edit_statut_compte').value = user.statut_compte;
        
        // Show the modal
        new bootstrap.Modal(document.getElementById('editUserModal')).show();
    }

    function deleteUser(userId) {
        if(confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
            fetch('../../api/delete_user.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: userId
                })
            })
            .then(response => response.json())
            .then(data => {
                if(data.success) {
                    location.reload();
                } else {
                    alert('Erreur lors de la suppression');
                }
            });
        }
    }

    document.getElementById('addUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        
        fetch('../../api/add_user.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                location.reload();
            } else {
                alert('Erreur lors de l\'ajout de l\'utilisateur');
            }
        });
    });

    document.getElementById('editUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());
        
        fetch('../../api/edit_user.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                location.reload();
            } else {
                alert('Erreur lors de la modification de l\'utilisateur');
            }
        });
    });
    </script>

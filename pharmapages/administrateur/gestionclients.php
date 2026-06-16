<?php
require_once('../../config/database.php');

//if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
//    redirectTo('../../index.php');
//    exit();
//}
// Handle AJAX requests
if(isset($_POST['action'])) {
    $response = ['success' => false, 'message' => ''];
    
    switch($_POST['action']) {
        case 'ajouter':
            try {
                $sql = "INSERT INTO utilisateur (nom, prenom, email, telephone, adresse, idrole, motdepasse) 
                        VALUES (:nom, :prenom, :email, :telephone, :adresse, 4, :motdepasse)";
                $stmt = $conn->prepare($sql);
                $motdepasse = password_hash($_POST['motdepasse'], PASSWORD_DEFAULT);
                
                $stmt->execute([
                    'nom' => $_POST['nom'],
                    'prenom' => $_POST['prenom'],
                    'email' => $_POST['email'],
                    'telephone' => $_POST['telephone'],
                    'adresse' => $_POST['adresse'],
                    'motdepasse' => $motdepasse
                ]);
                
                echo json_encode(['success' => true, 'message' => 'Client ajouté avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'modifier':
            try {
                $sql = "UPDATE utilisateur SET 
                        nom = :nom,
                        prenom = :prenom,
                        email = :email,
                        telephone = :telephone,
                        adresse = :adresse,
                        statut_compte = :statut
                        WHERE id_utilisateur = :id";
                
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    'nom' => $_POST['nom'],
                    'prenom' => $_POST['prenom'],
                    'email' => $_POST['email'],
                    'telephone' => $_POST['telephone'],
                    'adresse' => $_POST['adresse'],
                    'statut' => $_POST['statut'],
                    'id' => $_POST['id']
                ]);
                
                echo json_encode(['success' => true, 'message' => 'Client modifié avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'supprimer':
            try {
                $sql = "DELETE FROM utilisateur WHERE id_utilisateur = :id AND idrole = 4";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                
                echo json_encode(['success' => true, 'message' => 'Client supprimé avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'details':
            try {
                $sql = "SELECT * FROM utilisateur WHERE id_utilisateur = :id AND idrole = 4";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                $client = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode(['success' => true, 'data' => $client]);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;
    }
}

// Récupération des clients
$sql = "SELECT u.*, r.role 
        FROM utilisateur u 
        JOIN role r ON u.idrole = r.idrole 
        WHERE r.idrole = 4 
        ORDER BY u.datecreation DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$clients = $stmt->fetchAll();
?>

<!-- HTML Content -->
<div class="container-fluid px-4">
    <div class="row mb-4">
        <div class="col">
            <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#ajoutClientModal">
                <i class="fas fa-plus"></i> Ajouter un client
            </button>
        </div>
    </div>

    <div class="card mb-4">
        <div class="card-header">
            <i class="fas fa-table me-1"></i>
            Liste des clients
        </div>
        <div class="card-body">
            <table class="table table-striped table-hover">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nom</th>
                        <th>Prénom</th>
                        <th>Email</th>
                        <th>Téléphone</th>
                        <th>Date création</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach($clients as $client): ?>
                    <tr>
                        <td><?php echo $client['id_utilisateur']; ?></td>
                        <td><?php echo $client['nom']; ?></td>
                        <td><?php echo $client['prenom']; ?></td>
                        <td><?php echo $client['email']; ?></td>
                        <td><?php echo $client['telephone']; ?></td>
                        <td><?php echo date('d/m/Y', strtotime($client['datecreation'])); ?></td>
                        <td>
                            <span class="badge <?php echo $client['statut_compte'] == 'Actif' ? 'bg-success' : 'bg-danger'; ?>">
                                <?php echo $client['statut_compte']; ?>
                            </span>
                        </td>
                        <td>
                            <button class="btn btn-sm btn-info" onclick="voirClient(<?php echo $client['id_utilisateur']; ?>)">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="modifierClient(<?php echo $client['id_utilisateur']; ?>)">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="supprimerClient(<?php echo $client['id_utilisateur']; ?>)">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</div>

<!-- Modals -->
<!-- Modal Ajout Client -->
<div class="modal fade" id="ajoutClientModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Ajouter un nouveau client</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formAjoutClient">
                    <div class="mb-3">
                        <label class="form-label">Nom</label>
                        <input type="text" class="form-control" name="nom" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Prénom</label>
                        <input type="text" class="form-control" name="prenom" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" name="email" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Mot de passe</label>
                        <input type="password" class="form-control" name="motdepasse" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Téléphone</label>
                        <input type="tel" class="form-control" name="telephone">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Adresse</label>
                        <textarea class="form-control" name="adresse"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Enregistrer</button>
                </form>
            </div>
        </div>
    </div>
</div>

<!-- Modal Détails Client -->
<div class="modal fade" id="detailsClientModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <!-- Contenu dynamique -->
        </div>
    </div>
</div>

<!-- Modal Modifier Client -->
<div class="modal fade" id="modifierClientModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Modifier le client</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formModifClient">
                    <input type="hidden" id="modifId" name="id">
                    <div class="mb-3">
                        <label class="form-label">Nom</label>
                        <input type="text" class="form-control" id="modifNom" name="nom" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Prénom</label>
                        <input type="text" class="form-control" id="modifPrenom" name="prenom" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" id="modifEmail" name="email" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Téléphone</label>
                        <input type="tel" class="form-control" id="modifTelephone" name="telephone">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Adresse</label>
                        <textarea class="form-control" id="modifAdresse" name="adresse"></textarea>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Statut</label>
                        <select class="form-control" name="statut" id="modifStatut">
                            <option value="Actif">Actif</option>
                            <option value="Inactif">Inactif</option>
                            <option value="Suspendu">Suspendu</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary">Enregistrer les modifications</button>
                </form>
            </div>
        </div>
    </div>
</div>

<script>
// Fonctions JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Gestion du formulaire d'ajout
    document.getElementById('formAjoutClient').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'ajouter');

        fetch('gestionclients.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                alert(data.message);
                location.reload();
            } else {
                alert(data.message);
            }
        });
    });

    // Gestion du formulaire de modification
    document.getElementById('formModifClient').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'modifier');

        fetch('gestionclients.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                alert(data.message);
                location.reload();
            } else {
                alert(data.message);
            }
        });
    });
});

function voirClient(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestionclients.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const client = data.data;
            const modalContent = `
                <div class="modal-header">
                    <h5 class="modal-title">Détails du client</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <p><strong>Nom:</strong> ${client.nom}</p>
                    <p><strong>Prénom:</strong> ${client.prenom}</p>
                    <p><strong>Email:</strong> ${client.email}</p>
                    <p><strong>Téléphone:</strong> ${client.telephone}</p>
                    <p><strong>Adresse:</strong> ${client.adresse}</p>
                    <p><strong>Date d'inscription:</strong> ${client.datecreation}</p>
                    <p><strong>Statut:</strong> ${client.statut_compte}</p>
                </div>
            `;
            
            const detailsModal = new bootstrap.Modal(document.getElementById('detailsClientModal'));
            document.querySelector('#detailsClientModal .modal-content').innerHTML = modalContent;
            detailsModal.show();
        }
    });
}

function modifierClient(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestionclients.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const client = data.data;
            document.getElementById('modifId').value = client.id_utilisateur;
            document.getElementById('modifNom').value = client.nom;
            document.getElementById('modifPrenom').value = client.prenom;
            document.getElementById('modifEmail').value = client.email;
            document.getElementById('modifTelephone').value = client.telephone;
            document.getElementById('modifAdresse').value = client.adresse;
            document.getElementById('modifStatut').value = client.statut_compte;
            
            const modifModal = new bootstrap.Modal(document.getElementById('modifierClientModal'));
            modifModal.show();
        }
    });
}

function supprimerClient(id) {
    if(confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
        const formData = new FormData();
        formData.append('action', 'supprimer');
        formData.append('id', id);

        fetch('gestionclients.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                alert(data.message);
                location.reload();
            } else {
                alert(data.message);
            }
        });
    }
}
</script>


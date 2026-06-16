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
                        VALUES (:nom, :prenom, :email, :telephone, :adresse, 5, :motdepasse)";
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
                
                echo json_encode(['success' => true, 'message' => 'Coursier ajouté avec succès']);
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
                
                echo json_encode(['success' => true, 'message' => 'Coursier modifié avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'supprimer':
            try {
                $sql = "DELETE FROM utilisateur WHERE id_utilisateur = :id AND idrole = 5";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                
                echo json_encode(['success' => true, 'message' => 'Coursier supprimé avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'details':
            try {
                $sql = "SELECT u.*, COUNT(l.id_livraison) as total_livraisons 
                        FROM utilisateur u 
                        LEFT JOIN livraison l ON u.id_utilisateur = l.id_livreur 
                        WHERE u.id_utilisateur = :id AND u.idrole = 5 
                        GROUP BY u.id_utilisateur";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                $coursier = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode(['success' => true, 'data' => $coursier]);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;
    }
}

// Récupération des coursiers
$sql = "SELECT u.*, COUNT(l.id_livraison) as total_livraisons 
        FROM utilisateur u 
        LEFT JOIN livraison l ON u.id_utilisateur = l.id_livreur 
        WHERE u.idrole = 5 
        GROUP BY u.id_utilisateur, u.nom
        ORDER BY u.datecreation DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$coursiers = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <div class="row mb-4">
        <div class="col">
            <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#ajoutCoursierModal">
                <i class="fas fa-plus"></i> Ajouter un coursier
            </button>
        </div>
    </div>

    <div class="card mb-4">
        <div class="card-header">
            <i class="fas fa-motorcycle me-1"></i>
            Liste des coursiers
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
                        <th>Livraisons effectuées</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach($coursiers as $coursier): ?>
                    <tr>
                        <td><?php echo $coursier['id_utilisateur']; ?></td>
                        <td><?php echo $coursier['nom']; ?></td>
                        <td><?php echo $coursier['prenom']; ?></td>
                        <td><?php echo $coursier['email']; ?></td>
                        <td><?php echo $coursier['telephone']; ?></td>
                        <td><?php echo $coursier['total_livraisons']; ?></td>
                        <td>
                            <span class="badge <?php echo $coursier['statut_compte'] == 'Actif' ? 'bg-success' : 'bg-danger'; ?>">
                                <?php echo $coursier['statut_compte']; ?>
                            </span>
                        </td>
                        <td>
                            <button class="btn btn-sm btn-info" onclick="voirCoursier(<?php echo $coursier['id_utilisateur']; ?>)">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="modifierCoursier(<?php echo $coursier['id_utilisateur']; ?>)">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="supprimerCoursier(<?php echo $coursier['id_utilisateur']; ?>)">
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

<!-- Modal Ajout Coursier -->
<div class="modal fade" id="ajoutCoursierModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Ajouter un nouveau coursier</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formAjoutCoursier">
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
                        <input type="tel" class="form-control" name="telephone" required>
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

<!-- Modal Détails Coursier -->
<div class="modal fade" id="detailsCoursierModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <!-- Contenu dynamique -->
        </div>
    </div>
</div>

<!-- Modal Modifier Coursier -->
<div class="modal fade" id="modifierCoursierModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Modifier le coursier</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formModifCoursier">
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
                        <input type="tel" class="form-control" id="modifTelephone" name="telephone" required>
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
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary">Enregistrer les modifications</button>
                </form>
            </div>
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', function() {
    // Gestion du formulaire d'ajout
    document.getElementById('formAjoutCoursier').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'ajouter');

        fetch('gestioncoursiers.php', {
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
    document.getElementById('formModifCoursier').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'modifier');

        fetch('gestioncoursiers.php', {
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

function voirCoursier(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestioncoursiers.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const coursier = data.data;
            const modalContent = `
                <div class="modal-header">
                    <h5 class="modal-title">Détails du coursier</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <p><strong>Nom:</strong> ${coursier.nom}</p>
                    <p><strong>Prénom:</strong> ${coursier.prenom}</p>
                    <p><strong>Email:</strong> ${coursier.email}</p>
                    <p><strong>Téléphone:</strong> ${coursier.telephone}</p>
                    <p><strong>Adresse:</strong> ${coursier.adresse}</p>
                    <p><strong>Date d'inscription:</strong> ${coursier.datecreation}</p>
                    <p><strong>Livraisons effectuées:</strong> ${coursier.total_livraisons}</p>
                    <p><strong>Statut:</strong> ${coursier.statut_compte}</p>
                </div>
            `;
            
            const detailsModal = new bootstrap.Modal(document.getElementById('detailsCoursierModal'));
            document.querySelector('#detailsCoursierModal .modal-content').innerHTML = modalContent;
            detailsModal.show();
        }
    });
}

function modifierCoursier(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestioncoursiers.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const coursier = data.data;
            document.getElementById('modifId').value = coursier.id_utilisateur;
            document.getElementById('modifNom').value = coursier.nom;
            document.getElementById('modifPrenom').value = coursier.prenom;
            document.getElementById('modifEmail').value = coursier.email;
            document.getElementById('modifTelephone').value = coursier.telephone;
            document.getElementById('modifAdresse').value = coursier.adresse;
            document.getElementById('modifStatut').value = coursier.statut_compte;
            
            const modifModal = new bootstrap.Modal(document.getElementById('modifierCoursierModal'));
            modifModal.show();
        }
    });
}

function supprimerCoursier(id) {
    if(confirm('Êtes-vous sûr de vouloir supprimer ce coursier ?')) {
        const formData = new FormData();
        formData.append('action', 'supprimer');
        formData.append('id', id);

        fetch('gestioncoursiers.php', {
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

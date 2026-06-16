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
                        VALUES (:nom, :prenom, :email, :telephone, :adresse, 6, :motdepasse)";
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
                
                echo json_encode(['success' => true, 'message' => 'Fournisseur ajouté avec succès']);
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
                
                echo json_encode(['success' => true, 'message' => 'Fournisseur modifié avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'supprimer':
            try {
                $sql = "DELETE FROM utilisateur WHERE id_utilisateur = :id AND idrole = 6";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                
                echo json_encode(['success' => true, 'message' => 'Fournisseur supprimé avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'details':
            try {
                $sql = "SELECT u.* FROM utilisateur u 
                        WHERE u.id_utilisateur = :id AND u.idrole = 6";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                $fournisseur = $stmt->fetch(PDO::FETCH_ASSOC);
                
                // Get products supplied by this supplier
                $sql = "SELECT p.* FROM produit p 
                        WHERE p.fabricant = :fournisseur_id";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['fournisseur_id' => $_POST['id']]);
                $produits = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                $fournisseur['produits'] = $produits;
                
                echo json_encode(['success' => true, 'data' => $fournisseur]);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;
    }
}

// Récupération des fournisseurs
$sql = "SELECT u.*, COUNT(p.id_produit) as total_produits 
        FROM utilisateur u 
        LEFT JOIN produit p ON u.id_utilisateur = p.fabricant 
        WHERE u.idrole = 6 
        GROUP BY u.id_utilisateur 
        ORDER BY u.datecreation DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$fournisseurs = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <div class="row mb-4">
        <div class="col">
            <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#ajoutFournisseurModal">
                <i class="fas fa-plus"></i> Ajouter un fournisseur
            </button>
        </div>
    </div>

    <div class="card mb-4">
        <div class="card-header">
            <i class="fas fa-truck me-1"></i>
            Liste des fournisseurs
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
                        <th>Produits fournis</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach($fournisseurs as $fournisseur): ?>
                    <tr>
                        <td><?php echo $fournisseur['id_utilisateur']; ?></td>
                        <td><?php echo $fournisseur['nom']; ?></td>
                        <td><?php echo $fournisseur['prenom']; ?></td>
                        <td><?php echo $fournisseur['email']; ?></td>
                        <td><?php echo $fournisseur['telephone']; ?></td>
                        <td><?php echo $fournisseur['total_produits']; ?></td>
                        <td>
                            <span class="badge <?php echo $fournisseur['statut_compte'] == 'Actif' ? 'bg-success' : 'bg-danger'; ?>">
                                <?php echo $fournisseur['statut_compte']; ?>
                            </span>
                        </td>
                        <td>
                            <button class="btn btn-sm btn-info" onclick="voirFournisseur(<?php echo $fournisseur['id_utilisateur']; ?>)">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="modifierFournisseur(<?php echo $fournisseur['id_utilisateur']; ?>)">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="supprimerFournisseur(<?php echo $fournisseur['id_utilisateur']; ?>)">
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

<!-- Modal Ajout Fournisseur -->
<div class="modal fade" id="ajoutFournisseurModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Ajouter un nouveau fournisseur</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formAjoutFournisseur">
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

<!-- Modal Détails Fournisseur -->
<div class="modal fade" id="detailsFournisseurModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <!-- Contenu dynamique -->
        </div>
    </div>
</div>

<!-- Modal Modifier Fournisseur -->
<div class="modal fade" id="modifierFournisseurModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Modifier le fournisseur</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formModifFournisseur">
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
    document.getElementById('formAjoutFournisseur').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'ajouter');

        fetch('gestionfournisseurs.php', {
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
     document.getElementById('formModifFournisseur').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'modifier');

        fetch('gestionfournisseurs.php', {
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

function voirFournisseur(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestionfournisseurs.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const fournisseur = data.data;
            const produitsHtml = fournisseur.produits.map(produit => `
                <tr>
                    <td>${produit.nomproduit}</td>
                    <td>${produit.quantite_stock}</td>
                    <td>${produit.prixunitaire} FCFA</td>
                    <td>${produit.date_expiration}</td>
                </tr>
            `).join('');

            const modalContent = `
                <div class="modal-header">
                    <h5 class="modal-title">Détails du fournisseur</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <h6>Informations générales</h6>
                            <p><strong>Nom:</strong> ${fournisseur.nom}</p>
                            <p><strong>Prénom:</strong> ${fournisseur.prenom}</p>
                            <p><strong>Email:</strong> ${fournisseur.email}</p>
                            <p><strong>Téléphone:</strong> ${fournisseur.telephone}</p>
                            <p><strong>Adresse:</strong> ${fournisseur.adresse}</p>
                        </div>
                        <div class="col-md-6">
                            <h6>Statistiques</h6>
                            <p><strong>Date d'inscription:</strong> ${fournisseur.datecreation}</p>
                            <p><strong>Nombre de produits:</strong> ${fournisseur.produits.length}</p>
                            <p><strong>Statut:</strong> ${fournisseur.statut_compte}</p>
                        </div>
                    </div>
                    
                    <h6 class="mt-4">Produits fournis</h6>
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Stock</th>
                                <th>Prix unitaire</th>
                                <th>Date d'expiration</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${produitsHtml}
                        </tbody>
                    </table>
                </div>
            `;
            
            const detailsModal = new bootstrap.Modal(document.getElementById('detailsFournisseurModal'));
            document.querySelector('#detailsFournisseurModal .modal-content').innerHTML = modalContent;
            detailsModal.show();
        }
    });
}

function modifierFournisseur(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestionfournisseurs.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const fournisseur = data.data;
            document.getElementById('modifId').value = fournisseur.id_utilisateur;
            document.getElementById('modifNom').value = fournisseur.nom;
            document.getElementById('modifPrenom').value = fournisseur.prenom;
            document.getElementById('modifEmail').value = fournisseur.email;
            document.getElementById('modifTelephone').value = fournisseur.telephone;
            document.getElementById('modifAdresse').value = fournisseur.adresse;
            document.getElementById('modifStatut').value = fournisseur.statut_compte;
            
            const modifModal = new bootstrap.Modal(document.getElementById('modifierFournisseurModal'));
            modifModal.show();
        }
    });
}

function supprimerFournisseur(id) {
    if(confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) {
        const formData = new FormData();
        formData.append('action', 'supprimer');
        formData.append('id', id);

        fetch('gestionfournisseurs.php', {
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

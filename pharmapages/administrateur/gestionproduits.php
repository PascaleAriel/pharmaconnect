<?php
require_once('../../config/database.php');

// Créer le dossier d'upload s'il n'existe pas
$uploadDir = '../../uploads/produits/';
if (!file_exists($uploadDir)) {
    if (!mkdir($uploadDir, 0777, true)) {
        error_log("Impossible de créer le dossier d'upload: " . $uploadDir);
    } else {
        // S'assurer que les permissions sont correctes
        chmod($uploadDir, 0777);
    }
}

// Handle AJAX requests
if(isset($_POST['action'])) {
    $response = ['success' => false, 'message' => ''];
    
    switch($_POST['action']) {
        case 'ajouter':
            try {
                // Gérer l'upload de l'image
                if(isset($_FILES['image']) && $_FILES['image']['error'] == 0) {
                    $fileName = time() . '_' . basename($_FILES['image']['name']);
                    $targetFilePath = $uploadDir . $fileName;
                    
                    // Vérifier le type de fichier
                    $fileType = pathinfo($targetFilePath, PATHINFO_EXTENSION);
                    $allowTypes = array('jpg', 'png', 'jpeg', 'gif' , 'webp');
                    
                    if(in_array(strtolower($fileType), $allowTypes)) {
                        // Upload le fichier
                        if(move_uploaded_file($_FILES['image']['tmp_name'], $targetFilePath)) {
                            $imagePath = 'uploads/produits/' . $fileName;
                        } else {
                            $uploadError = error_get_last();
                            throw new Exception("Erreur lors de l'upload de l'image: " . 
                                               (isset($uploadError['message']) ? $uploadError['message'] : 'Raison inconnue') . 
                                               ". Vérifiez les permissions du dossier.");
                        }
                    } else {
                        throw new Exception("Seuls les fichiers JPG, JPEG, PNG et GIF sont autorisés.");
                    }
                }
                
                $sql = "INSERT INTO produit (nomproduit, description, prixunitaire, quantite_stock, 
                        seuil_reapprovisionnement, id_categorie, code_barre, date_expiration, 
                        fabricant, ordonnance_requise, image_path) 
                        VALUES (:nom, :description, :prix, :stock, :seuil, :categorie, 
                        :code_barre, :expiration, :fabricant, :ordonnance, :image_path)";
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    'nom' => $_POST['nom'],
                    'description' => $_POST['description'],
                    'prix' => $_POST['prix'],
                    'stock' => $_POST['stock'],
                    'seuil' => $_POST['seuil'],
                    'categorie' => $_POST['categorie'],
                    'code_barre' => $_POST['code_barre'],
                    'expiration' => $_POST['expiration'],
                    'fabricant' => $_POST['fabricant'],
                    'ordonnance' => isset($_POST['ordonnance']) ? 1 : 0,
                    'image_path' => $imagePath
                ]);
                
                echo json_encode(['success' => true, 'message' => 'Produit ajouté avec succès']);
                exit;
            } catch(Exception $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'modifier':
            try {
                // Gérer l'upload de l'image
                $imagePath = null;
                if(isset($_FILES['image']) && $_FILES['image']['error'] == 0) {
                    $fileName = time() . '_' . basename($_FILES['image']['name']);
                    $targetFilePath = $uploadDir . $fileName;
                    
                    // Vérifier le type de fichier
                    $fileType = pathinfo($targetFilePath, PATHINFO_EXTENSION);
                    $allowTypes = array('jpg', 'png', 'jpeg', 'gif');
                    
                    if(in_array(strtolower($fileType), $allowTypes)) {
                        // Upload le fichier
                        if(move_uploaded_file($_FILES['image']['tmp_name'], $targetFilePath)) {
                            $imagePath = 'uploads/produits/' . $fileName;
                            
                            // Supprimer l'ancienne image si elle existe
                            $stmt = $conn->prepare("SELECT image_path FROM produit WHERE id_produit = :id");
                            $stmt->execute(['id' => $_POST['id']]);
                            $oldImage = $stmt->fetchColumn();
                            
                            if($oldImage && file_exists('../../' . $oldImage)) {
                                unlink('../../' . $oldImage);
                            }
                        } else {
                            throw new Exception("Erreur lors de l'upload de l'image.");
                        }
                    } else {
                        throw new Exception("Seuls les fichiers JPG, JPEG, PNG et GIF sont autorisés.");
                    }
                }
                
                // Préparer la requête SQL
                if($imagePath) {
                    $sql = "UPDATE produit SET 
                            nomproduit = :nom,
                            description = :description,
                            prixunitaire = :prix,
                            quantite_stock = :stock,
                            seuil_reapprovisionnement = :seuil,
                            id_categorie = :categorie,
                            code_barre = :code_barre,
                            date_expiration = :expiration,
                            fabricant = :fabricant,
                            ordonnance_requise = :ordonnance,
                            image_path = :image_path
                            WHERE id_produit = :id";
                    $params = [
                        'nom' => $_POST['nom'],
                        'description' => $_POST['description'],
                        'prix' => $_POST['prix'],
                        'stock' => $_POST['stock'],
                        'seuil' => $_POST['seuil'],
                        'categorie' => $_POST['categorie'],
                        'code_barre' => $_POST['code_barre'],
                        'expiration' => $_POST['expiration'],
                        'fabricant' => $_POST['fabricant'],
                        'ordonnance' => isset($_POST['ordonnance']) ? 1 : 0,
                        'image_path' => $imagePath,
                        'id' => $_POST['id']
                    ];
                } else {
                    $sql = "UPDATE produit SET 
                            nomproduit = :nom,
                            description = :description,
                            prixunitaire = :prix,
                            quantite_stock = :stock,
                            seuil_reapprovisionnement = :seuil,
                            id_categorie = :categorie,
                            code_barre = :code_barre,
                            date_expiration = :expiration,
                            fabricant = :fabricant,
                            ordonnance_requise = :ordonnance
                            WHERE id_produit = :id";
                    $params = [
                        'nom' => $_POST['nom'],
                        'description' => $_POST['description'],
                        'prix' => $_POST['prix'],
                        'stock' => $_POST['stock'],
                        'seuil' => $_POST['seuil'],
                        'categorie' => $_POST['categorie'],
                        'code_barre' => $_POST['code_barre'],
                        'expiration' => $_POST['expiration'],
                        'fabricant' => $_POST['fabricant'],
                        'ordonnance' => isset($_POST['ordonnance']) ? 1 : 0,
                        'id' => $_POST['id']
                    ];
                }
                
                $stmt = $conn->prepare($sql);
                $stmt->execute($params);
                
                echo json_encode(['success' => true, 'message' => 'Produit modifié avec succès']);
                exit;
            } catch(Exception $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'supprimer':
            try {
                // Récupérer le chemin de l'image avant de supprimer le produit
                $stmt = $conn->prepare("SELECT image_path FROM produit WHERE id_produit = :id");
                $stmt->execute(['id' => $_POST['id']]);
                $imagePath = $stmt->fetchColumn();
                
                // Supprimer le produit
                $sql = "DELETE FROM produit WHERE id_produit = :id";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                
                // Supprimer l'image si elle existe
                if($imagePath && file_exists('../../' . $imagePath)) {
                    unlink('../../' . $imagePath);
                }
                
                echo json_encode(['success' => true, 'message' => 'Produit supprimé avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'details':
            try {
                $sql = "SELECT p.*, c.nomcategorie, u.nom as fournisseur_nom 
                        FROM produit p
                        LEFT JOIN categorieproduit c ON p.id_categorie = c.id_categorie
                        LEFT JOIN utilisateur u ON p.fabricant = u.id_utilisateur
                        WHERE p.id_produit = :id";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                $produit = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode(['success' => true, 'data' => $produit]);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;
    }
}

// Get categories
$sql = "SELECT * FROM categorieproduit ORDER BY nomcategorie";
$stmt = $conn->prepare($sql);
$stmt->execute();
$categories = $stmt->fetchAll();

// Get suppliers
$sql = "SELECT * FROM utilisateur WHERE idrole = 6 AND statut_compte = 'Actif'";
$stmt = $conn->prepare($sql);
$stmt->execute();
$fournisseurs = $stmt->fetchAll();

// Get all products with related information
$sql = "SELECT p.*, c.nomcategorie, u.nom as fournisseur_nom 
        FROM produit p
        LEFT JOIN categorieproduit c ON p.id_categorie = c.id_categorie
        LEFT JOIN utilisateur u ON p.fabricant = u.id_utilisateur
        ORDER BY p.nomproduit";
$stmt = $conn->prepare($sql);
$stmt->execute();
$produits = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <div class="row mb-4">
        <div class="col">
            <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#ajoutProduitModal">
                <i class="fas fa-plus"></i> Ajouter un produit
            </button>
        </div>
    </div>

    <div class="card mb-4">
        <div class="card-header">
            <i class="fas fa-pills me-1"></i>
            Liste des produits
        </div>
        <div class="card-body">
            <table class="table table-striped table-hover">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Code</th>
                        <th>Nom</th>
                        <th>Catégorie</th>
                        <th>Prix</th>
                        <th>Stock</th>
                        <th>Expiration</th>
                        <th>Fournisseur</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach($produits as $produit): ?>
                    <tr>
                        <td>
                            <?php if(!empty($produit['image_path'])): ?>
                                <img src="../../<?php echo $produit['image_path']; ?>" alt="<?php echo $produit['nomproduit']; ?>" width="50" height="50" class="img-thumbnail">
                            <?php else: ?>
                                <img src="../../assets/img/no-image.png" alt="No Image" width="50" height="50" class="img-thumbnail">
                            <?php endif; ?>
                        </td>
                        <td><?php echo $produit['code_barre']; ?></td>
                        <td><?php echo $produit['nomproduit']; ?></td>
                        <td><?php echo $produit['nomcategorie']; ?></td>
                        <td><?php echo number_format($produit['prixunitaire'], 2); ?> FCFA</td>
                        <td>
                            <span class="badge <?php echo $produit['quantite_stock'] <= $produit['seuil_reapprovisionnement'] ? 'bg-danger' : 'bg-success'; ?>">
                                <?php echo $produit['quantite_stock']; ?>
                            </span>
                        </td>
                        <td><?php echo date('d/m/Y', strtotime($produit['date_expiration'])); ?></td>
                        <td><?php echo $produit['fournisseur_nom']; ?></td>
                        <td>
                            <button class="btn btn-sm btn-info" onclick="voirProduit(<?php echo $produit['id_produit']; ?>)">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-warning" onclick="modifierProduit(<?php echo $produit['id_produit']; ?>)">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="supprimerProduit(<?php echo $produit['id_produit']; ?>)">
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

<!-- Modal Ajout Produit -->
<div class="modal fade" id="ajoutProduitModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Ajouter un nouveau produit</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formAjoutProduit" enctype="multipart/form-data">
                    <div class="mb-3">
                        <label class="form-label">Nom du produit</label>
                        <input type="text" class="form-control" name="nom" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Description</label>
                        <textarea class="form-control" name="description"></textarea>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Prix unitaire</label>
                        <input type="number" step="0.01" class="form-control" name="prix" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Stock initial</label>
                        <input type="number" class="form-control" name="stock" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Seuil de réapprovisionnement</label>
                        <input type="number" class="form-control" name="seuil" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Catégorie</label>
                        <select class="form-select" name="categorie" required>
                            <?php foreach($categories as $categorie): ?>
                            <option value="<?php echo $categorie['id_categorie']; ?>">
                                <?php echo $categorie['nomcategorie']; ?>
                            </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Code barre</label>
                        <input type="text" class="form-control" name="code_barre">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Date d'expiration</label>
                        <input type="date" class="form-control" name="expiration" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Fournisseur</label>
                        <select class="form-select" name="fabricant">
                            <?php foreach($fournisseurs as $fournisseur): ?>
                            <option value="<?php echo $fournisseur['id_utilisateur']; ?>">
                                <?php echo $fournisseur['nom']; ?>
                            </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Image du produit</label>
                        <input type="file" class="form-control" name="image" accept="image/*">
                        <small class="text-muted">Formats acceptés: JPG, JPEG, PNG, GIF</small>
                    </div>
                    <div class="mb-3 form-check">
                        <input type="checkbox" class="form-check-input" name="ordonnance" id="ordonnance">
                        <label class="form-check-label" for="ordonnance">Ordonnance requise</label>
                    </div>
                    <button type="submit" class="btn btn-primary">Enregistrer</button>
                </form>
            </div>
        </div>
    </div>
</div>

<!-- Modal Détails Produit -->
<div class="modal fade" id="detailsProduitModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <!-- Contenu dynamique -->
        </div>
    </div>
</div>

<!-- Modal Modifier Produit -->
<div class="modal fade" id="modifierProduitModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Modifier le produit</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formModifProduit" enctype="multipart/form-data">
                    <input type="hidden" id="modifId" name="id">
                    <div class="mb-3">
                        <label class="form-label">Nom du produit</label>
                        <input type="text" class="form-control" id="modifNom" name="nom" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Description</label>
                        <textarea class="form-control" id="modifDescription" name="description"></textarea>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Prix unitaire</label>
                        <input type="number" step="0.01" class="form-control" id="modifPrix" name="prix" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Stock</label>
                        <input type="number" class="form-control" id="modifStock" name="stock" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Seuil de réapprovisionnement</label>
                        <input type="number" class="form-control" id="modifSeuil" name="seuil" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Catégorie</label>
                        <select class="form-select" id="modifCategorie" name="categorie" required>
                            <?php foreach($categories as $categorie): ?>
                            <option value="<?php echo $categorie['id_categorie']; ?>">
                                <?php echo $categorie['nomcategorie']; ?>
                            </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Code barre</label>
                        <input type="text" class="form-control" id="modifCodeBarre" name="code_barre">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Date d'expiration</label>
                        <input type="date" class="form-control" id="modifExpiration" name="expiration" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Fournisseur</label>
                        <select class="form-select" id="modifFabricant" name="fabricant">
                            <?php foreach($fournisseurs as $fournisseur): ?>
                            <option value="<?php echo $fournisseur['id_utilisateur']; ?>">
                                <?php echo $fournisseur['nom']; ?>
                            </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Image du produit</label>
                        <div id="imageActuelle" class="mb-2"></div>
                        <input type="file" class="form-control" name="image" accept="image/*">
                        <small class="text-muted">Formats acceptés: JPG, JPEG, PNG, GIF</small>
                    </div>
                    <div class="mb-3 form-check">
                        <input type="checkbox" class="form-check-input" name="ordonnance" id="modifOrdonnance">
                        <label class="form-check-label" for="modifOrdonnance">Ordonnance requise</label>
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
    document.getElementById('formAjoutProduit').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'ajouter');

        fetch('gestionproduits.php', {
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

function voirProduit(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestionproduits.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const produit = data.data;
            let imageHtml = '';
            
            if(produit.image_path) {
                imageHtml = `<div class="text-center mb-3">
                    <img src="../../${produit.image_path}" alt="${produit.nomproduit}" class="img-fluid" style="max-height: 200px;">
                </div>`;
            } else {
                imageHtml = `<div class="text-center mb-3">
                    <img src="../../assets/img/no-image.png" alt="No Image" class="img-fluid" style="max-height: 200px;">
                </div>`;
            }
            
            const modalContent = `
                <div class="modal-header">
                    <h5 class="modal-title">Détails du produit</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    ${imageHtml}
                    <div class="row">
                        <div class="col-md-6">
                            <h6>Informations générales</h6>
                            <p><strong>Nom:</strong> ${produit.nomproduit}</p>
                            <p><strong>Description:</strong> ${produit.description}</p>
                            <p><strong>Catégorie:</strong> ${produit.nomcategorie}</p>
                            <p><strong>Prix:</strong> ${produit.prixunitaire} FCFA</p>
                            <p><strong>Code barre:</strong> ${produit.code_barre}</p>
                        </div>
                        <div class="col-md-6">
                            <h6>Stock et expiration</h6>
                            <p><strong>Stock actuel:</strong> ${produit.quantite_stock}</p>
                            <p><strong>Seuil d'alerte:</strong> ${produit.seuil_reapprovisionnement}</p>
                            <p><strong>Date d'expiration:</strong> ${produit.date_expiration}</p>
                            <p><strong>Fournisseur:</strong> ${produit.fournisseur_nom}</p>
                            <p><strong>Ordonnance requise:</strong> ${produit.ordonnance_requise ? 'Oui' : 'Non'}</p>
                        </div>
                    </div>
                </div>
            `;
            
            const detailsModal = new bootstrap.Modal(document.getElementById('detailsProduitModal'));
            document.querySelector('#detailsProduitModal .modal-content').innerHTML = modalContent;
            detailsModal.show();
        }
    });
}

function modifierProduit(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestionproduits.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const produit = data.data;
            
            document.getElementById('modifId').value = produit.id_produit;
            document.getElementById('modifNom').value = produit.nomproduit;
            document.getElementById('modifDescription').value = produit.description;
            document.getElementById('modifPrix').value = produit.prixunitaire;
            document.getElementById('modifStock').value = produit.quantite_stock;
            document.getElementById('modifSeuil').value = produit.seuil_reapprovisionnement;
            document.getElementById('modifCategorie').value = produit.id_categorie;
            document.getElementById('modifCodeBarre').value = produit.code_barre;
            document.getElementById('modifExpiration').value = produit.date_expiration;
            document.getElementById('modifFabricant').value = produit.fabricant;
            document.getElementById('modifOrdonnance').checked = produit.ordonnance_requise == 1;
            
            // Afficher l'image actuelle
            const imageActuelle = document.getElementById('imageActuelle');
            if(produit.image_path) {
                imageActuelle.innerHTML = `<img src="../../${produit.image_path}" alt="${produit.nomproduit}" class="img-thumbnail" style="max-height: 100px;">
                                          <p class="small">Image actuelle</p>`;
            } else {
                imageActuelle.innerHTML = `<p class="small">Aucune image actuellement</p>`;
            }

            const modifModal = new bootstrap.Modal(document.getElementById('modifierProduitModal'));
            modifModal.show();
        }
    });
}

document.getElementById('formModifProduit').addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    formData.append('action', 'modifier');

    fetch('gestionproduits.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const toast = new bootstrap.Toast(document.getElementById('successToast'));
            toast.show();
            setTimeout(() => location.reload(), 1500);
        } else {
            document.getElementById('errorMessage').textContent = data.message;
            const errorToast = new bootstrap.Toast(document.getElementById('errorToast'));
            errorToast.show();
        }
    });
});

function supprimerProduit(id) {
    if(confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
        const formData = new FormData();
        formData.append('action', 'supprimer');
        formData.append('id', id);

        fetch('gestionproduits.php', {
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

<!-- Success Toast -->
<div class="toast-container position-fixed bottom-0 end-0 p-3">
    <div id="successToast" class="toast" role="alert">
        <div class="toast-header bg-success text-white">
            <strong class="me-auto">Succès</strong>
            <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">
            Produit modifié avec succès!
        </div>
    </div>
</div>

<!-- Error Toast -->
<div class="toast-container position-fixed bottom-0 end-0 p-3">
    <div id="errorToast" class="toast" role="alert">
        <div class="toast-header bg-danger text-white">
            <strong class="me-auto">Erreur</strong>
            <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body" id="errorMessage">
        </div>
    </div>
</div>

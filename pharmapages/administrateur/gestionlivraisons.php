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
        case 'assignerLivreur':
            try {
                $sql = "UPDATE livraison SET 
                        id_livreur = :id_livreur,
                        statutlivraison = 'en cours'
                        WHERE id_livraison = :id_livraison";
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    'id_livreur' => $_POST['id_livreur'],
                    'id_livraison' => $_POST['id_livraison']
                ]);
                
                echo json_encode(['success' => true, 'message' => 'Livreur assigné avec succès']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'updateStatut':
            try {
                $sql = "UPDATE livraison SET 
                        statutlivraison = :statut
                        WHERE id_livraison = :id";
                $stmt = $conn->prepare($sql);
                $stmt->execute([
                    'statut' => $_POST['statut'],
                    'id' => $_POST['id']
                ]);
                
                echo json_encode(['success' => true, 'message' => 'Statut mis à jour']);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;

        case 'details':
            try {
                $sql = "SELECT l.*, c.total, c.datecommande, 
                        u_client.nom as client_nom, u_client.prenom as client_prenom,
                        u_livreur.nom as livreur_nom, u_livreur.prenom as livreur_prenom
                        FROM livraison l
                        JOIN commande c ON l.id_commande = c.id_commande
                        JOIN utilisateur u_client ON c.id_utilisateur = u_client.id_utilisateur
                        LEFT JOIN utilisateur u_livreur ON l.id_livreur = u_livreur.id_utilisateur
                        WHERE l.id_livraison = :id";
                $stmt = $conn->prepare($sql);
                $stmt->execute(['id' => $_POST['id']]);
                $livraison = $stmt->fetch(PDO::FETCH_ASSOC);
                
                echo json_encode(['success' => true, 'data' => $livraison]);
                exit;
            } catch(PDOException $e) {
                echo json_encode(['success' => false, 'message' => $e->getMessage()]);
                exit;
            }
            break;
    }
}

// Get available delivery personnel
$sql = "SELECT * FROM utilisateur WHERE idrole = 5 AND statut_compte = 'Actif'";
$stmt = $conn->prepare($sql);
$stmt->execute();
$livreurs = $stmt->fetchAll();

// Get all deliveries with related information
$sql = "SELECT l.*, c.total, c.datecommande,
        u_client.nom as client_nom, u_client.prenom as client_prenom,
        u_livreur.nom as livreur_nom, u_livreur.prenom as livreur_prenom
        FROM livraison l
        JOIN commande c ON l.id_commande = c.id_commande
        JOIN utilisateur u_client ON c.id_utilisateur = u_client.id_utilisateur
        LEFT JOIN utilisateur u_livreur ON l.id_livreur = u_livreur.id_utilisateur
        ORDER BY l.datelivraison DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$livraisons = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <div class="card mb-4">
        <div class="card-header">
            <i class="fas fa-shipping-fast me-1"></i>
            Gestion des livraisons
        </div>
        <div class="card-body">
            <table class="table table-striped table-hover">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Adresse</th>
                        <th>Date prévue</th>
                        <th>Livreur</th>
                        <th>Mode</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach($livraisons as $livraison): ?>
                    <tr>
                        <td><?php echo $livraison['id_livraison']; ?></td>
                        <td><?php echo $livraison['client_nom'] . ' ' . $livraison['client_prenom']; ?></td>
                        <td><?php echo $livraison['adresselivraison']; ?></td>
                        <td><?php echo isset($livraison['datelivraison']) && !empty($livraison['datelivraison'])
                         ?date('d/m/Y H:i', strtotime($livraison['datelivraison'])) : 'non defini'; ?></td>
                        <td>
                            <?php if($livraison['id_livreur']): ?>
                                <?php echo $livraison['livreur_nom'] . ' ' . $livraison['livreur_prenom']; ?>
                            <?php else: ?>
                                <button class="btn btn-sm btn-primary" onclick="assignerLivreur(<?php echo $livraison['id_livraison']; ?>)">
                                    Assigner
                                </button>
                            <?php endif; ?>
                        </td>
                        <td><?php echo $livraison['modelivraison']; ?></td>
                        <td>
                            <select class="form-select form-select-sm" 
                                    onchange="updateStatut(<?php echo $livraison['id_livraison']; ?>, this.value)"
                                    <?php echo $livraison['statutlivraison'] == 'livrée' ? 'disabled' : ''; ?>>
                                <option value="en attente" <?php echo $livraison['statutlivraison'] == 'en attente' ? 'selected' : ''; ?>>En attente</option>
                                <option value="en cours" <?php echo $livraison['statutlivraison'] == 'en cours' ? 'selected' : ''; ?>>En cours</option>
                                <option value="livrée" <?php echo $livraison['statutlivraison'] == 'livrée' ? 'selected' : ''; ?>>Livrée</option>
                            </select>
                        </td>
                        <td>
                            <button class="btn btn-sm btn-info" onclick="voirDetails(<?php echo $livraison['id_livraison']; ?>)">
                                <i class="fas fa-eye"></i>
                            </button>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</div>

<!-- Modal Assigner Livreur -->
<div class="modal fade" id="assignerLivreurModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Assigner un livreur</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="formAssignerLivreur">
                    <input type="hidden" id="livraisonId" name="id_livraison">
                    <div class="mb-3">
                        <label class="form-label">Sélectionner un livreur</label>
                        <select class="form-select" name="id_livreur" required>
                            <option value="">Choisir un livreur...</option>
                            <?php foreach($livreurs as $livreur): ?>
                            <option value="<?php echo $livreur['id_utilisateur']; ?>">
                                <?php echo $livreur['nom'] . ' ' . $livreur['prenom']; ?>
                            </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary">Assigner</button>
                </form>
            </div>
        </div>
    </div>
</div>

<!-- Modal Détails Livraison -->
<div class="modal fade" id="detailsLivraisonModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <!-- Contenu dynamique -->
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('formAssignerLivreur').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        formData.append('action', 'assignerLivreur');

        fetch('gestionlivraisons.php', {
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

function assignerLivreur(id) {
    document.getElementById('livraisonId').value = id;
    const modal = new bootstrap.Modal(document.getElementById('assignerLivreurModal'));
    modal.show();
}

function updateStatut(id, statut) {
    const formData = new FormData();
    formData.append('action', 'updateStatut');
    formData.append('id', id);
    formData.append('statut', statut);

    fetch('gestionlivraisons.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            location.reload();
        } else {
            alert(data.message);
        }
    });
}

function voirDetails(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('gestionlivraisons.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            const livraison = data.data;
            const modalContent = `
                <div class="modal-header">
                    <h5 class="modal-title">Détails de la livraison #${livraison.id_livraison}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <h6>Informations client</h6>
                            <p><strong>Client:</strong> ${livraison.client_nom} ${livraison.client_prenom}</p>
                            <p><strong>Adresse:</strong> ${livraison.adresselivraison}</p>
                            <p><strong>Commande:</strong> #${livraison.id_commande}</p>
                            <p><strong>Montant:</strong> ${livraison.total} FCFA</p>
                        </div>
                        <div class="col-md-6">
                            <h6>Informations livraison</h6>
                            <p><strong>Date prévue:</strong> ${new Date(livraison.datelivraison).toLocaleString()}</p>
                            <p><strong>Mode:</strong> ${livraison.modelivraison}</p>
                            <p><strong>Statut:</strong> ${livraison.statutlivraison}</p>
                            <p><strong>Livreur:</strong> ${livraison.livreur_nom ? livraison.livreur_nom + ' ' + livraison.livreur_prenom : 'Non assigné'}</p>
                        </div>
                    </div>
                </div>
            `;
            
            const detailsModal = new bootstrap.Modal(document.getElementById('detailsLivraisonModal'));
            document.querySelector('#detailsLivraisonModal .modal-content').innerHTML = modalContent;
            detailsModal.show();
        }
    });
}
</script>

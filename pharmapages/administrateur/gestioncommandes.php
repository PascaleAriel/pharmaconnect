<?php
require_once('../../config/database.php');

// Récupération des commandes
$sql = "SELECT c.*, u.nom, u.prenom 
        FROM commande c 
        JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur 
        ORDER BY c.datecommande DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$commandes = $stmt->fetchAll();

// Traitement de la requête AJAX pour les détails
if(isset($_POST['id_commande'])) {
    $sql = "SELECT dc.*, p.nomproduit, p.prixunitaire 
            FROM detailscommande dc
            JOIN produit p ON dc.id_produit = p.id_produit
            WHERE dc.id_commande = ?";
    $stmt = $conn->prepare($sql);
    $stmt->execute([$_POST['id_commande']]);
    $details = $stmt->fetchAll();
    echo json_encode($details);
    exit;
}
?>

<div class="container-fluid px-4">
    <div class="card mb-4">
        <div class="card-header d-flex justify-content-between align-items-center">
            <div><i class="fas fa-shopping-cart me-1"></i> Liste des commandes</div>
            <button class="btn btn-primary" onclick="window.print()"><i class="fas fa-print"></i> Imprimer</button>
        </div>
        <div class="card-body">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>N° Commande</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach($commandes as $commande): ?>
                    <tr>
                        <td><?= $commande['id_commande'] ?></td>
                        <td><?= $commande['nom'] . ' ' . $commande['prenom'] ?></td>
                        <td><?= date('d/m/Y H:i', strtotime($commande['datecommande'])) ?></td>
                        <td><?= number_format($commande['total'], 2) ?> FCFA</td>
                        <td><?= $commande['statutcommande'] ?></td>
                        <td>
                            <button class="btn btn-info btn-sm" onclick="voirDetails(<?= $commande['id_commande'] ?>)">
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

<!-- Modal Détails -->
<div class="modal fade" id="detailsModal">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Détails de la commande</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Produit</th>
                            <th>Quantité</th>
                            <th>Prix</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody id="detailsContent"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<script>
function voirDetails(id) {
    fetch('gestioncommandes.php', {
        method: 'POST',
        body: new URLSearchParams({id_commande: id})
    })
    .then(response => response.json())
    .then(details => {
        let html = '';
        details.forEach(item => {
            html += `<tr>
                <td>${item.nomproduit}</td>
                <td>${item.quantite}</td>
                <td>${item.prixunitaire} FCFA</td>
                <td>${item.totalcommande} FCFA</td>
            </tr>`;
        });
        document.getElementById('detailsContent').innerHTML = html;
        new bootstrap.Modal(document.getElementById('detailsModal')).show();
    });
}
</script>

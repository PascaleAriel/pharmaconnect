<?php
session_name('pharma_session');
session_start();
require_once('../../config/database.php');

// Get all sales history
$sql = "SELECT 
        c.id_commande,
        c.datecommande,
        c.modeachat,
        c.methode_paiement,
        u.nom,
        u.prenom,
        u.email,
        GROUP_CONCAT(p.nomproduit SEPARATOR ', ') as produits,
        MAX(f.statutfacture) as statutfacture,
        MAX(f.montanttotal) as montanttotal
FROM commande c
JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
JOIN detailscommande dc ON c.id_commande = dc.id_commande
JOIN produit p ON dc.id_produit = p.id_produit
LEFT JOIN facture f ON c.id_commande = f.id_commande
WHERE c.statutcommande = 'terminée'
GROUP BY c.id_commande, c.datecommande, c.modeachat, c.methode_paiement, u.nom, u.prenom, u.email
ORDER BY c.datecommande DESC";$stmt = $conn->prepare($sql);
$stmt->execute();
$ventes = $stmt->fetchAll();
?>

<div class="container mt-4">
    <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">Historique des Ventes</h5>
            <div>
                <button class="btn btn-sm btn-success" onclick="exportToExcel()">
                    <i class="fas fa-file-excel"></i> Exporter
                </button>
            </div>
        </div>
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-hover" id="ventesTable">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Client</th>
                            <th>Mode Achat</th>
                            <th>Produits</th>
                            <th>Total</th>
                            <th>Paiement</th>
                            <th>Statut Facture</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach($ventes as $vente): ?>
                            <tr>
                                <td><?php echo date('d/m/Y H:i', strtotime($vente['datecommande'])); ?></td>
                                <td><?php echo $vente['prenom'] . ' ' . $vente['nom']; ?></td>
                                <td><?php echo $vente['modeachat']; ?></td>
                                <td><?php echo $vente['produits']; ?></td>
                                <td><?php echo number_format($vente['montanttotal'], 2, ',', ' ') . ' FCFA'; ?></td>
                                <td><?php echo $vente['methode_paiement']; ?></td>
                                <td>
                                    <span class="badge <?php echo $vente['statutfacture'] == 'payée' ? 'bg-success' : 'bg-warning'; ?>">
                                        <?php echo $vente['statutfacture']; ?>
                                    </span>
                                </td>
                                <td>
                                    <button class="btn btn-sm btn-info" data-bs-toggle="modal" 
                                            data-bs-target="#viewVenteModal<?php echo $vente['id_commande']; ?>">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="btn btn-sm btn-primary" onclick="printFacture(<?php echo $vente['id_commande']; ?>)">
                                        <i class="fas fa-print"></i>
                                    </button>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<script>
function exportToExcel() {
    let table = document.getElementById("ventesTable");
    let html = table.outerHTML;
    let url = 'data:application/vnd.ms-excel,' + encodeURIComponent(html);
    let downloadLink = document.createElement("a");
    document.body.appendChild(downloadLink);
    downloadLink.href = url;
    downloadLink.download = 'historique_ventes.xls';
    downloadLink.click();
    document.body.removeChild(downloadLink);
}

function printFacture(id_commande) {
    window.open('print_facture.php?id=' + id_commande, '_blank');
}
</script>

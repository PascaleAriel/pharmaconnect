
<?php
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 1) {
    redirectTo('../../index.php');
    exit();
}

// Statistique des ventes pour l'année en cours par mois
$sql = "SELECT 
            MONTH(datecommande) as mois,
            COUNT(*) as nombre_ventes,
            SUM(total) as chiffre_affaires
        FROM commande 
        WHERE YEAR(datecommande) = YEAR(CURRENT_DATE)
        AND statutcommande = 'terminée'
        GROUP BY MONTH(datecommande)
        ORDER BY mois";
$stmt = $conn->prepare($sql);
$stmt->execute();
$ventes_mensuelles = $stmt->fetchAll();

// Les produits les plus vendus
$sql = "SELECT 
            p.nomproduit,
            SUM(d.quantite) as quantite_vendue,
            SUM(d.totalcommande) as montant_total
        FROM detailscommande d
        JOIN produit p ON d.id_produit = p.id_produit
        JOIN commande c ON d.id_commande = c.id_commande
        WHERE c.statutcommande = 'terminée'
        GROUP BY p.id_produit
        ORDER BY quantite_vendue DESC
        LIMIT 10";
$stmt = $conn->prepare($sql);
$stmt->execute();
$top_produits = $stmt->fetchAll();

// Get sales by category
$sql = "SELECT 
            cp.nomcategorie,
            COUNT(d.id_details) as nombre_ventes,
            SUM(d.totalcommande) as montant_total
        FROM detailscommande d
        JOIN produit p ON d.id_produit = p.id_produit
        JOIN categorieproduit cp ON p.id_categorie = cp.id_categorie
        JOIN commande c ON d.id_commande = c.id_commande
        WHERE c.statutcommande = 'terminée'
        GROUP BY cp.id_categorie
        ORDER BY montant_total DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$ventes_categories = $stmt->fetchAll();
?>

<div class="container-fluid px-4">
    <div class="row">
        <!-- Monthly Sales Chart -->
        <div class="col-xl-8 col-lg-7">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-chart-line me-1"></i>
                    Évolution des ventes mensuelles
                </div>
                <div class="card-body">
                    <canvas id="ventesChart"></canvas>
                </div>
            </div>
        </div>

        <!-- Sales Summary -->
        <div class="col-xl-4 col-lg-5">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-chart-pie me-1"></i>
                    Résumé des ventes
                </div>
                <div class="card-body">
                    <canvas id="categoriesChart"></canvas>
                </div>
            </div>
        </div>
    </div>

    <div class="row">
        <!-- Top Products Table -->
        <div class="col-lg-6">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-trophy me-1"></i>
                    Top 10 des produits les plus vendus
                </div>
                <div class="card-body">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Quantité vendue</th>
                                <th>Montant total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($top_produits as $produit): ?>
                            <tr>
                                <td><?php echo $produit['nomproduit']; ?></td>
                                <td><?php echo $produit['quantite_vendue']; ?></td>
                                <td><?php echo number_format($produit['montant_total'], 2); ?> FCFA</td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Sales by Category -->
        <div class="col-lg-6">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-tags me-1"></i>
                    Ventes par catégorie
                </div>
                <div class="card-body">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Catégorie</th>
                                <th>Nombre de ventes</th>
                                <th>Montant total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($ventes_categories as $categorie): ?>
                            <tr>
                                <td><?php echo $categorie['nomcategorie']; ?></td>
                                <td><?php echo $categorie['nombre_ventes']; ?></td>
                                <td><?php echo number_format($categorie['montant_total'], 2); ?> FCFA</td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
document.addEventListener('DOMContentLoaded', function() {
    // Monthly Sales Chart
    const ventesData = <?php echo json_encode($ventes_mensuelles); ?>;
    const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    
    new Chart(document.getElementById('ventesChart'), {
        type: 'line',
        data: {
            labels: ventesData.map(item => mois[item.mois - 1]),
            datasets: [{
                label: 'Chiffre d\'affaires (FCFA)',
                data: ventesData.map(item => item.chiffre_affaires),
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Categories Chart
    const categoriesData = <?php echo json_encode($ventes_categories); ?>;
    
    new Chart(document.getElementById('categoriesChart'), {
        type: 'doughnut',
        data: {
            labels: categoriesData.map(item => item.nomcategorie),
            datasets: [{
                data: categoriesData.map(item => item.montant_total),
                backgroundColor: [
                    'rgb(255, 99, 132)',
                    'rgb(54, 162, 235)',
                    'rgb(255, 205, 86)',
                    'rgb(75, 192, 192)',
                    'rgb(153, 102, 255)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
});
</script>

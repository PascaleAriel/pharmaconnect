<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header("Location: ../../login.php");
    exit();
}

// Période sélectionnée
$periode_debut = isset($_GET['debut']) ? $_GET['debut'] : date('Y-m-01');
$periode_fin = isset($_GET['fin']) ? $_GET['fin'] : date('Y-m-t');

// Statistiques de vente par période
$sql_ventes = "SELECT 
    DATE_FORMAT(c.datecommande, '%Y-%m') as periode,
    COUNT(*) as nombre_ventes,
    SUM(c.total) as total_ventes,
    COUNT(DISTINCT c.id_utilisateur) as nombre_clients
    FROM commande c
    WHERE c.datecommande BETWEEN ? AND ?
    GROUP BY DATE_FORMAT(c.datecommande, '%Y-%m')
    ORDER BY periode DESC";
$stmt = $conn->prepare($sql_ventes);
$stmt->execute([$periode_debut, $periode_fin]);
$ventes_mensuelles = $stmt->fetchAll();

// Statistiques par mode de paiement
$sql_paiements = "SELECT 
    p.methode_paiement,
    COUNT(*) as nombre_transactions,
    SUM(p.montant) as total_montant
    FROM paiement p
    WHERE p.date_paiement BETWEEN ? AND ?
    GROUP BY p.methode_paiement";
$stmt = $conn->prepare($sql_paiements);
$stmt->execute([$periode_debut, $periode_fin]);
$stats_paiements = $stmt->fetchAll();

// Top produits vendus
$sql_produits = "SELECT 
    p.nomproduit,
    SUM(dc.quantite) as quantite_vendue,
    SUM(dc.totalcommande) as total_ventes,
    COUNT(DISTINCT c.id_commande) as nombre_commandes
    FROM detailscommande dc
    JOIN produit p ON dc.id_produit = p.id_produit
    JOIN commande c ON dc.id_commande = c.id_commande
    WHERE c.datecommande BETWEEN ? AND ?
    GROUP BY p.id_produit
    ORDER BY quantite_vendue DESC
    LIMIT 10";
$stmt = $conn->prepare($sql_produits);
$stmt->execute([$periode_debut, $periode_fin]);
$top_produits = $stmt->fetchAll();

// Statistiques globales
$stats_globales = $conn->query("
    SELECT 
        COUNT(*) as total_commandes,
        COALESCE(SUM(total), 0) as ca_total,
        COALESCE(AVG(total), 0) as panier_moyen
    FROM commande 
    WHERE datecommande BETWEEN '$periode_debut' AND '$periode_fin'
")->fetch();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rapports Financiers - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" type="text/css" href="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.css" />
    <style>
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 2rem;
        }

        .stat-card {
            background: white;
            border-radius: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.05);
            transition: transform 0.3s ease;
        }

        .stat-card:hover {
            transform: translateY(-5px);
        }

        .chart-container {
            background: white;
            border-radius: 15px;
            padding: 1.5rem;
            box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h2>Rapports Financiers</h2>
            <div class="d-flex gap-2">
                <input type="text" class="form-control" id="dateRange" placeholder="Sélectionner une période">
                <button class="btn btn-primary" onclick="exportRapport()">
                    <i class="bi bi-file-earmark-excel"></i> Exporter
                </button>
                <button class="btn btn-secondary" onclick="printRapport()">
                    <i class="bi bi-printer"></i> Imprimer
                </button>
            </div>
        </div>

        <!-- Statistiques globales -->
        <div class="row mb-4">
            <div class="col-md-3">
                <div class="card bg-primary text-white">
                    <div class="card-body">
                        <h6 class="card-title">Chiffre d'affaires</h6>
                        <h3><?= number_format($stats_globales['ca_total'], 0, ',', ' ') ?> FCFA</h3>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card bg-success text-white">
                    <div class="card-body">
                        <h6 class="card-title">Commandes</h6>
                        <h3><?= $stats_globales['total_commandes'] ?></h3>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card bg-info text-white">
                    <div class="card-body">
                        <h6 class="card-title">Panier moyen</h6>
                        <h3><?= number_format($stats_globales['panier_moyen'], 0, ',', ' ') ?> FCFA</h3>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card bg-warning text-dark">
                    <div class="card-body">
                        <h6 class="card-title">Taux de conversion</h6>
                        <h3><?= number_format(($stats_globales['total_commandes'] / max(1, count($stats_paiements))) * 100, 1) ?>%</h3>
                    </div>
                </div>
            </div>
        </div>

        <div class="row">
            <!-- Graphique évolution des ventes -->
            <div class="col-md-8 mb-4">
                <div class="card">
                    <div class="card-header">
                        <h5 class="card-title mb-0">Évolution des ventes</h5>
                    </div>
                    <div class="card-body">
                        <div class="chart-container">
                            <canvas id="ventesChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Répartition des paiements -->
            <div class="col-md-4 mb-4">
                <div class="card">
                    <div class="card-header">
                        <h5 class="card-title mb-0">Modes de paiement</h5>
                    </div>
                    <div class="card-body">
                        <div class="chart-container">
                            <canvas id="paiementsChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Top produits -->
        <div class="card">
            <div class="card-header">
                <h5 class="card-title mb-0">Top 10 des produits</h5>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Quantité vendue</th>
                                <th>Nombre de commandes</th>
                                <th>Total des ventes</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($top_produits as $produit): ?>
                            <tr>
                                <td><?= $produit['nomproduit'] ?></td>
                                <td><?= $produit['quantite_vendue'] ?></td>
                                <td><?= $produit['nombre_commandes'] ?></td>
                                <td><?= number_format($produit['total_ventes'], 0, ',', ' ') ?> FCFA</td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</main>

<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script type="text/javascript" src="https://cdn.jsdelivr.net/momentjs/latest/moment.min.js"></script>
<script type="text/javascript" src="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

<script>
// Configuration du sélecteur de dates
$('#dateRange').daterangepicker({
    startDate: moment('<?= $periode_debut ?>'),
    endDate: moment('<?= $periode_fin ?>'),
    locale: {
        format: 'DD/MM/YYYY',
        applyLabel: 'Appliquer',
        cancelLabel: 'Annuler',
        fromLabel: 'Du',
        toLabel: 'Au',
        customRangeLabel: 'Période personnalisée',
        daysOfWeek: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
        monthNames: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
    }
}, function(start, end) {
    window.location.href = `rapports.php?debut=${start.format('YYYY-MM-DD')}&fin=${end.format('YYYY-MM-DD')}`;
});

// Graphique des ventes
new Chart(document.getElementById('ventesChart'), {
    type: 'line',
    data: {
        labels: <?= json_encode(array_column($ventes_mensuelles, 'periode')) ?>,
        datasets: [{
            label: 'Ventes (FCFA)',
            data: <?= json_encode(array_column($ventes_mensuelles, 'total_ventes')) ?>,
            borderColor: '#198754',
            tension: 0.1
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function(value) {
                        return value.toLocaleString() + ' FCFA';
                    }
                }
            }
        }
    }
});

// Graphique des paiements
new Chart(document.getElementById('paiementsChart'), {
    type: 'doughnut',
    data: {
        labels: <?= json_encode(array_column($stats_paiements, 'methode_paiement')) ?>,
        datasets: [{
            data: <?= json_encode(array_column($stats_paiements, 'total_montant')) ?>,
            backgroundColor: ['#198754', '#0d6efd', '#ffc107', '#dc3545']
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom'
            }
        }
    }
});

function exportRapport() {
    window.location.href = `export_rapport.php?debut=${moment('<?= $periode_debut ?>').format('YYYY-MM-DD')}&fin=${moment('<?= $periode_fin ?>').format('YYYY-MM-DD')}`;
}

function printRapport() {
    window.print();
}
</script>

</body>
</html>

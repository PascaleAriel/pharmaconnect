<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

// Vérification de la connexion et du rôle
if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header("Location: ../../login.php");
    exit();
}

// Période par défaut : mois en cours
$periode_debut = isset($_GET['debut']) ? $_GET['debut'] : date('Y-m-01');
$periode_fin = isset($_GET['fin']) ? $_GET['fin'] : date('Y-m-t');

// Statistiques globales
try {
    $stats = [
        'ventes' => $conn->query("
            SELECT 
                COUNT(*) as total_ventes,
                COALESCE(SUM(total), 0) as ca_total,
                COALESCE(AVG(total), 0) as panier_moyen,
                COUNT(CASE WHEN statutcommande = 'terminée' THEN 1 END) as ventes_terminees,
                COUNT(CASE WHEN statutcommande = 'en cours' THEN 1 END) as ventes_en_cours
            FROM commande 
            WHERE datecommande BETWEEN '$periode_debut' AND '$periode_fin'
        ")->fetch(PDO::FETCH_ASSOC),
        
        'factures' => $conn->query("
            SELECT 
                COUNT(*) as total_factures,
                COUNT(CASE WHEN statutfacture = 'non payée' THEN 1 END) as factures_impayees,
                COALESCE(SUM(CASE WHEN statutfacture = 'non payée' THEN montanttotal ELSE 0 END), 0) as montant_impayes
            FROM facture
            WHERE datefacture BETWEEN '$periode_debut' AND '$periode_fin'
        ")->fetch(PDO::FETCH_ASSOC),
        
        'paiements' => $conn->query("
            SELECT 
                COUNT(*) as total_paiements,
                COALESCE(SUM(montant), 0) as montant_total,
                COUNT(DISTINCT methode_paiement) as nb_methodes
            FROM paiement
            WHERE date_paiement BETWEEN '$periode_debut' AND '$periode_fin'
        ")->fetch(PDO::FETCH_ASSOC),
        
        'evolution_quotidienne' => $conn->query("
            SELECT 
                DATE(datecommande) as date,
                COUNT(*) as nombre_ventes,
                COALESCE(SUM(total), 0) as montant_total
            FROM commande
            WHERE datecommande BETWEEN '$periode_debut' AND '$periode_fin'
            GROUP BY DATE(datecommande)
            ORDER BY date
        ")->fetchAll(PDO::FETCH_ASSOC),
        
        'top_produits' => $conn->query("
            SELECT 
                p.nomproduit,
                COUNT(*) as nombre_ventes,
                SUM(dc.quantite) as quantite_totale,
                SUM(dc.quantite * p.prixunitaire) as montant_total
            FROM detailscommande dc
            JOIN produit p ON dc.id_produit = p.id_produit
            JOIN commande c ON dc.id_commande = c.id_commande
            WHERE c.datecommande BETWEEN '$periode_debut' AND '$periode_fin'
            GROUP BY p.id_produit, p.nomproduit
            ORDER BY montant_total DESC
            LIMIT 5
        ")->fetchAll(PDO::FETCH_ASSOC)
    ];

    // Répartition des paiements par méthode
    $paiements_methodes = $conn->query("
        SELECT 
            methode_paiement,
            COUNT(*) as nombre,
            COALESCE(SUM(montant), 0) as montant_total,
            ROUND(COUNT(*) * 100.0 / (
                SELECT COUNT(*) FROM paiement 
                WHERE date_paiement BETWEEN '$periode_debut' AND '$periode_fin'
            ), 2) as pourcentage
        FROM paiement
        WHERE date_paiement BETWEEN '$periode_debut' AND '$periode_fin'
        GROUP BY methode_paiement
        ORDER BY montant_total DESC
    ")->fetchAll(PDO::FETCH_ASSOC);

    // Dernières transactions
    $transactions = $conn->query("
    SELECT 
        c.*,
        u.nom, u.prenom, u.email, u.telephone,
        f.statutfacture, f.id_facture, f.montanttotal,
        p.date_paiement, p.methode_paiement, p.statut_paiement
    FROM commande c
    LEFT JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
    LEFT JOIN facture f ON c.id_commande = f.id_commande
    LEFT JOIN paiement p ON f.id_facture = p.id_facture
    LEFT JOIN detailscommande dc ON c.id_commande = dc.id_commande
    LEFT JOIN produit pr ON dc.id_produit = pr.id_produit
    GROUP BY c.id_commande, f.statutfacture, f.id_facture, f.montanttotal, 
             p.date_paiement, p.methode_paiement, p.statut_paiement,
             u.nom, u.prenom, u.email, u.telephone
    ORDER BY c.datecommande DESC
    LIMIT 10
")->fetchAll(PDO::FETCH_ASSOC);


} catch(PDOException $e) {
    die("Erreur de base de données : " . $e->getMessage());
}

// Traitement des paiements
if(isset($_POST['action']) && $_POST['action'] === 'register_payment') {
    try {
        $conn->beginTransaction();
        
        // Vérification du montant et de la facture
        $stmt = $conn->prepare("SELECT montanttotal, statutfacture FROM facture WHERE id_facture = ?");
        $stmt->execute([$_POST['facture_id']]);
        $facture = $stmt->fetch();
        
        if(!$facture) {
            throw new Exception("Facture introuvable");
        }
        
        if($facture['statutfacture'] === 'payée') {
            throw new Exception("Cette facture a déjà été payée");
        }
        
        if($_POST['montant'] != $facture['montanttotal']) {
            throw new Exception("Le montant ne correspond pas au total de la facture");
        }

        // Enregistrement du paiement
        $stmt = $conn->prepare("
            INSERT INTO paiement (
                id_facture, 
                montant, 
                methode_paiement, 
                statut_paiement,
                date_paiement
            ) VALUES (?, ?, ?, 'Approuvé', NOW())
        ");
        $stmt->execute([
            $_POST['facture_id'],
            $_POST['montant'],
            $_POST['methode_paiement']
        ]);

        // Mise à jour du statut de la facture
        $stmt = $conn->prepare("
            UPDATE facture 
            SET statutfacture = 'payée' 
            WHERE id_facture = ?
        ");
        $stmt->execute([$_POST['facture_id']]);

        $conn->commit();
        echo json_encode(['success' => true]);
    } catch(Exception $e) {
        $conn->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
    exit;
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tableau de Bord Comptable - PharmaCare</title>
    
    <!-- CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.css" rel="stylesheet">
    
    <style>
        :root {
            --primary-color: #198754;
            --secondary-color: #6c757d;
            --sidebar-width: 280px;
        }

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
        @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
.spin {
    animation: spin 1s linear infinite;
    display: inline-block;
}
.toast-container {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 1060;
}
        
    </style>
</head>
<body>
    <?php include 'side.php'; ?>

    <!-- Contenu Principal -->
    <main class="main-content">
        <!-- En-tête avec filtres -->
        <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
                <h1 class="h3 mb-0">Tableau de bord</h1>
                <p class="text-muted">Vue d'ensemble des activités financières</p>
            </div>
            <div class="d-flex gap-2">
                <div class="input-group">
                    <input type="text" class="form-control" id="dateRange" placeholder="Sélectionner une période">
                    <button class="btn btn-outline-secondary" type="button" id="refreshStats">
                        <i class="bi bi-arrow-clockwise"></i>
                    </button>
                </div>
                <div class="d-flex gap-2">
    <div class="input-group">
        <input type="text" class="form-control" id="dateRange" placeholder="Sélectionner une période">
        <button class="btn btn-outline-secondary" type="button" id="refreshStats">
            <i class="bi bi-arrow-clockwise"></i>
        </button>
    </div>
    <div class="dropdown">
        <button class="btn btn-primary dropdown-toggle" type="button" id="exportDropdown" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="bi bi-download me-2"></i>Exporter
        </button>
        <ul class="dropdown-menu" aria-labelledby="exportDropdown">
            <li><h6 class="dropdown-header">Choisir le type de données</h6></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('transactions', 'csv')">Transactions (CSV)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('transactions', 'excel')">Transactions (Excel)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('transactions', 'pdf')">Transactions (PDF)</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('ventes', 'csv')">Statistiques ventes (CSV)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('ventes', 'excel')">Statistiques ventes (Excel)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('ventes', 'pdf')">Statistiques ventes (PDF)</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('produits', 'csv')">Top produits (CSV)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('produits', 'excel')">Top produits (Excel)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('produits', 'pdf')">Top produits (PDF)</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('paiements', 'csv')">Méthodes paiement (CSV)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('paiements', 'excel')">Méthodes paiement (Excel)</a></li>
            <li><a class="dropdown-item" href="#" onclick="exportData('paiements', 'pdf')">Méthodes paiement (PDF)</a></li>
        </ul>
    </div>
</div>

            </div>
        </div>

        <!-- Cartes statistiques -->
        <div class="row g-4 mb-4">
            <!-- Ventes -->
            <div class="col-md-3">
                <div class="stat-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <p class="text-muted mb-2">Total Ventes</p>
                            <h3 class="mb-0"><?= number_format($stats['ventes']['total_ventes']) ?></h3>
                            <small class="text-success">
                                <i class="bi bi-graph-up"></i> 
                                <?= number_format($stats['ventes']['ca_total']) ?> FCFA
                            </small>
                        </div>
                        <div class="stat-icon">
                            <i class="bi bi-cart-check"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Factures -->
            <div class="col-md-3">
                <div class="stat-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <p class="text-muted mb-2">Factures Impayées</p>
                            <h3 class="mb-0"><?= number_format($stats['factures']['factures_impayees']) ?></h3>
                            <small class="text-warning">
                                <i class="bi bi-exclamation-triangle"></i>
                                <?= number_format($stats['factures']['montant_impayes']) ?> FCFA
                            </small>
                        </div>
                        <div class="stat-icon">
                            <i class="bi bi-file-earmark-text"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Paiements -->
            <div class="col-md-3">
                <div class="stat-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <p class="text-muted mb-2">Paiements du jour</p>
                            <h3 class="mb-0"><?= number_format($stats['paiements']['total_paiements']) ?></h3>
                            <small class="text-primary">
                                <i class="bi bi-cash"></i>
                                <?= number_format($stats['paiements']['montant_total']) ?> FCFA
                            </small>
                        </div>
                        <div class="stat-icon">
                            <i class="bi bi-credit-card"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Panier Moyen -->
            <div class="col-md-3">
                <div class="stat-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <p class="text-muted mb-2">Panier Moyen</p>
                            <h3 class="mb-0"><?= number_format($stats['ventes']['panier_moyen']) ?> FCFA</h3>
                            <small class="text-info">
                                <i class="bi bi-basket"></i>
                                Par transaction
                            </small>
                        </div>
                        <div class="stat-icon">
                            <i class="bi bi-calculator"></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>
                <!-- Graphiques -->
        <div class="row mb-4">
            <!-- Évolution des ventes -->
            <div class="col-md-8">
                <div class="chart-container">
                    <h5 class="card-title mb-3">Évolution des ventes</h5>
                    <canvas id="salesChart"></canvas>
                </div>
            </div>

            <!-- Répartition des paiements -->
            <div class="col-md-4">
                <div class="chart-container">
                    <h5 class="card-title mb-3">Méthodes de paiement</h5>
                    <canvas id="paymentMethodsChart"></canvas>
                </div>
            </div>
        </div>

        <!-- Tableau des transactions -->
        <div class="transactions-table p-4">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h5 class="card-title mb-0">Dernières transactions</h5>
                <div class="d-flex gap-2">
                    <input type="text" class="form-control" id="searchTransaction" placeholder="Rechercher...">
                    <select class="form-select" id="filterStatus">
                        <option value="">Tous les statuts</option>
                        <option value="payée">Payée</option>
                        <option value="non payée">Non payée</option>
                    </select>
                </div>
            </div>
            
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Référence</th>
                            <th>Client</th>
                            <th>Date</th>
                            <th>Montant</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach($transactions as $trans): ?>
                            <tr>
                                <td>#<?= $trans['id_commande'] ?></td>
                                <td>
                                    <div class="d-flex align-items-center">
                                        <div>
                                            <div class="fw-bold"><?= $trans['nom'] . ' ' . $trans['prenom'] ?></div>
                                            <small class="text-muted"><?= $trans['email'] ?></small>
                                        </div>
                                    </div>
                                </td>
                                <td><?= date('d/m/Y H:i', strtotime($trans['datecommande'])) ?></td>
                                <td>
                                    <div class="fw-bold"><?= number_format($trans['total']) ?> FCFA</div>
                                </td>
                                <td>
                                    <?php
                                    $statusClass = match($trans['statutfacture']) {
                                        'payée' => 'success',
                                        'non payée' => 'warning',
                                        default => 'secondary'
                                    };
                                    ?>
                                    <span class="badge bg-<?= $statusClass ?>-subtle text-<?= $statusClass ?>">
                                         <?= $trans['statutfacture'] ? ucfirst($trans['statutfacture']) : 'En attente' ?>
                                    </span>
                                </td>
                                <td>
                                    <div class="btn-group">
                                        <button class="btn btn-sm btn-outline-primary" onclick="viewDetails(<?= $trans['id_commande'] ?>)">
                                            <i class="bi bi-eye"></i>
                                        </button>
                                        <button class="btn btn-sm btn-outline-success" onclick="printInvoice(<?= $trans['id_facture'] ?>)">
                                            <i class="bi bi-printer"></i>
                                        </button>
                                        <?php if($trans['statutfacture'] === 'non payée'): ?>
                                            <button class="btn btn-sm btn-outline-warning" 
                                                    onclick="registerPayment(<?= $trans['id_facture'] ?>, <?= $trans['montanttotal'] ?>)">
                                                <i class="bi bi-cash"></i>
                                            </button>
                                        <?php endif; ?>
                                    </div>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </main>
    <!-- Modals -->
<div class="modal fade" id="detailsModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Détails de la Transaction</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="detailsModalContent"></div>
        </div>
    </div>
</div>

<div class="modal fade" id="paymentModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Enregistrer un Paiement</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="paymentForm">
                    <input type="hidden" id="factureId" name="facture_id">
                    <input type="hidden" name="action" value="register_payment">
                    
                    <div class="mb-3">
                        <label class="form-label">Montant à payer</label>
                        <div class="input-group">
                            <input type="number" class="form-control" id="montantAPayer" name="montant" readonly>
                            <span class="input-group-text">FCFA</span>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label">Méthode de paiement</label>
                        <select class="form-select" name="methode_paiement" required>
                            <option value="Carte">Carte bancaire</option>
                            <option value="Espèces">Espèces</option>
                            <option value="Virement">Virement bancaire</option>
                            <option value="Assurance">Assurance</option>
                        </select>
                    </div>
                    
                    <button type="submit" class="btn btn-success w-100">
                        <i class="bi bi-check-circle me-2"></i>Valider le paiement
                    </button>
                </form>
            </div>
        </div>
    </div>
</div>

<!-- Scripts -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="https://cdn.jsdelivr.net/npm/moment/moment.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/daterangepicker/daterangepicker.min.js"></script>

<script>
// Configuration du graphique des ventes
const salesChart = new Chart(document.getElementById('salesChart'), {
    type: 'line',
    data: {
        labels: <?= json_encode(array_column($stats['evolution_quotidienne'], 'date')) ?>,
        datasets: [{
            label: 'Ventes',
            data: <?= json_encode(array_column($stats['evolution_quotidienne'], 'montant_total')) ?>,
            borderColor: '#198754',
            backgroundColor: 'rgba(25,135,84,0.1)',
            tension: 0.3,
            fill: true
        }]
    },
    options: {
        responsive: true,
        plugins: {
            title: {
                display: true,
                text: 'Évolution des ventes'
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Montant (FCFA)'
                }
            }
        }
    }
});

// Configuration du graphique des paiements
const paymentMethodsChart = new Chart(document.getElementById('paymentMethodsChart'), {
    type: 'pie',
    data: {
        labels: <?= json_encode(array_column($paiements_methodes, 'methode_paiement')) ?>,
        datasets: [{
            data: <?= json_encode(array_column($paiements_methodes, 'montant_total')) ?>,
            backgroundColor: ['#198754', '#0d6efd', '#ffc107', '#dc3545']
        }]
    },
    options: {
        responsive: true,
        plugins: {
            title: {
                display: true,
                text: 'Répartition des paiements'
            },
            legend: {
                position: 'bottom'
            }
        }
    }
});


// Initialisation du sélecteur de dates
$('#dateRange').daterangepicker({
    startDate: moment('<?= $periode_debut ?>'),
    endDate: moment('<?= $periode_fin ?>'),
    locale: {
        format: 'DD/MM/YYYY',
        applyLabel: 'Appliquer',
        cancelLabel: 'Annuler',
        customRangeLabel: 'Période personnalisée'
    },
    ranges: {
        'Aujourd\'hui': [moment(), moment()],
        'Hier': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
        'Les 7 derniers jours': [moment().subtract(6, 'days'), moment()],
        'Les 30 derniers jours': [moment().subtract(29, 'days'), moment()],
        'Ce mois': [moment().startOf('month'), moment().endOf('month')],
        'Le mois dernier': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
    }
}, function(start, end) {
    window.location.href = `indexcomptable.php?debut=${start.format('YYYY-MM-DD')}&fin=${end.format('YYYY-MM-DD')}`;
});

// Fonctions utilitaires
function viewDetails(id) {
    fetch(`get_transaction_details.php?id=${id}`)
        .then(response => response.json())
        .then(data => {
            document.getElementById('detailsModalContent').innerHTML = generateDetailsHTML(data);
            new bootstrap.Modal(document.getElementById('detailsModal')).show();
        });
}

function generateDetailsHTML(data) {
    return `
        <div class="transaction-details">
            <div class="client-info mb-4">
                <h6 class="text-muted mb-2">Information client</h6>
                <p class="mb-1"><strong>Nom:</strong> ${data.client.nom} ${data.client.prenom}</p>
                <p class="mb-1"><strong>Email:</strong> ${data.client.email}</p>
                <p class="mb-1"><strong>Téléphone:</strong> ${data.client.telephone}</p>
            </div>
            
            <div class="products-list mb-4">
                <h6 class="text-muted mb-2">Produits commandés</h6>
                <div class="table-responsive">
                    <table class="table table-sm">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Quantité</th>
                                <th>Prix unitaire</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.products.map(p => `
                                <tr>
                                    <td>${p.name}</td>
                                    <td>${p.quantity}</td>
                                    <td>${p.price} FCFA</td>
                                    <td>${p.total} FCFA</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div class="payment-info">
                <h6 class="text-muted mb-2">Information de paiement</h6>
                <p class="mb-1"><strong>Méthode:</strong> ${data.payment.method}</p>
                <p class="mb-1"><strong>Statut:</strong> ${data.payment.status}</p>
                <p class="mb-1"><strong>Date:</strong> ${data.payment.date}</p>
            </div>
        </div>
    `;
}

function registerPayment(id, montant) {
    document.getElementById('factureId').value = id;
    document.getElementById('montantAPayer').value = montant;
    new bootstrap.Modal(document.getElementById('paymentModal')).show();
}

document.getElementById('paymentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    
    fetch('indexcomptable.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            location.reload();
        } else {
            alert('Erreur: ' + data.message);
        }
    });
});

function printInvoice(id) {
    window.open(`print_invoice.php?id=${id}`, '_blank');
}

function exportData(type, format) {
    // Récupérer les dates de la période sélectionnée
    const dateRange = $('#dateRange').data('daterangepicker');
    const debut = dateRange.startDate.format('YYYY-MM-DD');
    const fin = dateRange.endDate.format('YYYY-MM-DD');
    
    // Créer l'URL d'exportation avec les paramètres
    const exportUrl = `export_data.php?type=${type}&format=${format}&debut=${debut}&fin=${fin}`;
    
    // Créer un toast pour afficher le statut
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
    
    const toastElement = document.createElement('div');
    toastElement.className = 'toast align-items-center text-white bg-info';
    toastElement.setAttribute('role', 'alert');
    toastElement.setAttribute('aria-live', 'assertive');
    toastElement.setAttribute('aria-atomic', 'true');
    toastElement.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="bi bi-arrow-repeat spin me-2"></i>
                Préparation de l'export en cours...
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
    `;
    toastContainer.appendChild(toastElement);
    
    const toast = new bootstrap.Toast(toastElement, {
        autohide: false
    });
    toast.show();
    
    // Télécharger le fichier
    setTimeout(() => {
        window.location.href = exportUrl;
        
        // Mettre à jour le toast après un délai
        setTimeout(() => {
            toastElement.className = 'toast align-items-center text-white bg-success';
            toastElement.innerHTML = `
                <div class="d-flex">
                    <div class="toast-body">
                        <i class="bi bi-check-circle me-2"></i>
                        Export terminé avec succès!
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            `;
            
            // Fermer automatiquement après 3 secondes
            setTimeout(() => {
                toast.hide();
                // Supprimer l'élément après la fermeture
                toastElement.addEventListener('hidden.bs.toast', function () {
                    toastContainer.remove();
                });
            }, 3000);
        }, 2000);
    }, 500);
}


// Filtrage des transactions
document.getElementById('searchTransaction').addEventListener('input', filterTransactions);
document.getElementById('filterStatus').addEventListener('change', filterTransactions);

function filterTransactions() {
    const search = document.getElementById('searchTransaction').value.toLowerCase();
    const status = document.getElementById('filterStatus').value.toLowerCase();
    
    document.querySelectorAll('tbody tr').forEach(row => {
        const text = row.textContent.toLowerCase();
        const rowStatus = row.querySelector('.badge').textContent.toLowerCase();
        const matchSearch = text.includes(search);
        const matchStatus = status === '' || rowStatus === status;
        
        row.style.display = matchSearch && matchStatus ? '' : 'none';
    });
}
</script>
</body>
</html>

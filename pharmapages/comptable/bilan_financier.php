<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

// Période par défaut (mois en cours)
$debut = date('Y-m-01');
$fin = date('Y-m-t');

if(isset($_POST['debut']) && isset($_POST['fin'])) {
    $debut = $_POST['debut'];
    $fin = $_POST['fin'];
}

// Chiffre d'affaires
$sql = "SELECT SUM(montanttotalvente) as ca 
        FROM vente 
        WHERE datevente BETWEEN ? AND ?";
$stmt = $conn->prepare($sql);
$stmt->execute([$debut, $fin]);
$ca = $stmt->fetch()['ca'] ?? 0;

// Dépenses (réapprovisionnements)
$sql = "SELECT SUM(r.quantitereap * p.prixunitaire) as depenses
        FROM reapprovisionnement r
        JOIN produit p ON r.id_produit = p.id_produit
        WHERE r.date BETWEEN ? AND ?
        AND r.statut = 'validé'";
$stmt = $conn->prepare($sql);
$stmt->execute([$debut, $fin]);
$depenses = $stmt->fetch()['depenses'] ?? 0;

// Factures impayées
$sql = "SELECT COUNT(*) as nb, SUM(montanttotal) as total
        FROM facture
        WHERE statutfacture = 'non payée'
        AND datefacture BETWEEN ? AND ?";
$stmt = $conn->prepare($sql);
$stmt->execute([$debut, $fin]);
$impayes = $stmt->fetch();
?>

<div class="container-fluid px-4">
<div class="d-flex justify-content-end mb-3 gap-2">
    <button class="btn btn-primary" onclick="printBilan()">
        <i class="fas fa-print"></i> Imprimer le bilan
    </button>
    <button class="btn btn-success" onclick="exportPDF()">
        <i class="fas fa-file-pdf"></i> Exporter en PDF
    </button>
</div>
    <!-- Sélecteur de période -->
    <div class="card mb-4">
        <div class="card-header">
            <i class="fas fa-calendar me-1"></i>
            Sélectionner la période
        </div>
        <div class="card-body">
            <form method="post" class="row g-3">
                <div class="col-md-4">
                    <label class="form-label">Date début</label>
                    <input type="date" class="form-control" name="debut" value="<?php echo $debut; ?>">
                </div>
                <div class="col-md-4">
                    <label class="form-label">Date fin</label>
                    <input type="date" class="form-control" name="fin" value="<?php echo $fin; ?>">
                </div>
                <div class="col-md-4">
                    <label class="form-label"> </label>
                    <button type="submit" class="btn btn-primary d-block">Actualiser</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Résumé financier -->
    <div class="row">
        <div class="col-xl-3 col-md-6">
            <div class="card bg-primary text-white mb-4">
                <div class="card-body">
                    <h4><?php echo number_format($ca, 2, ',', ' '); ?> €</h4>
                    <div>Chiffre d'affaires</div>
                </div>
            </div>
        </div>
        <div class="col-xl-3 col-md-6">
            <div class="card bg-warning text-white mb-4">
                <div class="card-body">
                    <h4><?php echo number_format($depenses, 2, ',', ' '); ?> €</h4>
                    <div>Dépenses</div>
                </div>
            </div>
        </div>
        <div class="col-xl-3 col-md-6">
            <div class="card bg-success text-white mb-4">
                <div class="card-body">
                    <h4><?php echo number_format($ca - $depenses, 2, ',', ' '); ?> €</h4>
                    <div>Résultat</div>
                </div>
            </div>
        </div>
        <div class="col-xl-3 col-md-6">
            <div class="card bg-danger text-white mb-4">
                <div class="card-body">
                    <h4><?php echo number_format($impayes['total'], 2, ',', ' '); ?> €</h4>
                    <div>Impayés (<?php echo $impayes['nb']; ?>)</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Graphique d'évolution -->
    <div class="card mb-4">
        <div class="card-header">
            <i class="fas fa-chart-area me-1"></i>
            Évolution CA vs Dépenses
        </div>
        <div class="card-body">
            <canvas id="evolutionChart"></canvas>
        </div>
    </div>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
// Données pour le graphique d'évolution
const evolutionData = {
    labels: ['CA', 'Dépenses', 'Résultat'],
    datasets: [{
        data: [<?php echo $ca; ?>, <?php echo $depenses; ?>, <?php echo $ca - $depenses; ?>],
        backgroundColor: [
            'rgba(0, 123, 255, 0.5)',
            'rgba(255, 193, 7, 0.5)',
            'rgba(40, 167, 69, 0.5)'
        ],
        borderColor: [
            'rgb(0, 123, 255)',
            'rgb(255, 193, 7)',
            'rgb(40, 167, 69)'
        ],
        borderWidth: 1
    }]
};

new Chart(document.getElementById('evolutionChart'), {
    type: 'bar',
    data: evolutionData,
    options: {
        responsive: true,
        plugins: {
            legend: {
                display: false
            },
            title: {
                display: true,
                text: 'Bilan financier de la période'
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    }
});

function printBilan() {
    let printContent = document.createElement('div');
    printContent.innerHTML = `
        <h2 class="text-center mb-4">Bilan Financier - Période du ${new Date(document.querySelector('input[name="debut"]').value).toLocaleDateString()} au ${new Date(document.querySelector('input[name="fin"]').value).toLocaleDateString()}</h2>
        <div class="row">
            <div class="col-12 mb-4">
                ${document.querySelector('.row').outerHTML}
            </div>
            <div class="col-12">
                ${document.getElementById('evolutionChart').outerHTML}
            </div>
        </div>
    `;

    let originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContent;
    
    initializeCharts();
}

function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text('Bilan Financier', 105, 15, { align: 'center' });
    
    // Add period
    doc.setFontSize(12);
    doc.text(`Période: ${document.querySelector('input[name="debut"]').value} au ${document.querySelector('input[name="fin"]').value}`, 105, 25, { align: 'center' });
    
    // Add financial data
    doc.setFontSize(11);
    let y = 40;
    doc.text(`Chiffre d'affaires: ${document.querySelector('.bg-primary h4').textContent}`, 20, y);
    doc.text(`Dépenses: ${document.querySelector('.bg-warning h4').textContent}`, 20, y + 10);
    doc.text(`Résultat: ${document.querySelector('.bg-success h4').textContent}`, 20, y + 20);
    doc.text(`Impayés: ${document.querySelector('.bg-danger h4').textContent}`, 20, y + 30);
    
    // Add charts as images
    html2canvas(document.getElementById('evolutionChart')).then(canvas => {
        doc.addImage(canvas.toDataURL('image/png'), 'PNG', 15, y + 40, 180, 100);
        doc.save('bilan-financier.pdf');
    });
}

</script>

<?php
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2 || !isset($_GET['id'])) {
    header("Location: ../../login.php");
    exit();
}

$id_facture = $_GET['id'];

// Récupération des informations de la facture
$sql = "SELECT f.*, c.*, u.*, 
        GROUP_CONCAT(
            CONCAT(p.nomproduit, ' x', d.quantite, ' = ', d.totalcommande, ' FCFA') 
            SEPARATOR '<br>'
        ) as details_produits
        FROM facture f
        JOIN commande c ON f.id_commande = c.id_commande
        JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
        JOIN detailscommande d ON c.id_commande = d.id_commande
        JOIN produit p ON d.id_produit = p.id_produit
        WHERE f.id_facture = ?
        GROUP BY f.id_facture";
        
$stmt = $conn->prepare($sql);
$stmt->execute([$id_facture]);
$facture = $stmt->fetch();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture #<?php echo $id_facture; ?></title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
        }
        .facture {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .info-client {
            margin-bottom: 20px;
        }
        .produits {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        .produits th, .produits td {
            padding: 10px;
            border: 1px solid #ddd;
            text-align: left;
        }
        .total {
            text-align: right;
            margin-top: 20px;
        }
        @media print {
            .no-print {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="facture">
        <div class="header">
            <h1>PharmaCare</h1>
            <p>Facture #<?php echo $id_facture; ?></p>
            <p>Date: <?php echo date('d/m/Y H:i', strtotime($facture['datefacture'])); ?></p>
        </div>

        <div class="info-client">
            <h3>Informations client</h3>
            <p>Nom: <?php echo $facture['nom'] . ' ' . $facture['prenom']; ?></p>
            <p>Adresse: <?php echo $facture['adresse']; ?></p>
            <p>Téléphone: <?php echo $facture['telephone']; ?></p>
            <p>Email: <?php echo $facture['email']; ?></p>
        </div>

        <div class="details">
            <h3>Détails de la commande</h3>
            <div class="produits">
                <?php echo $facture['details_produits']; ?>
            </div>
        </div>

        <div class="total">
            <h3>Total: <?php echo number_format($facture['montanttotal'], 0, ',', ' '); ?> FCFA</h3>
            <p>Mode de paiement: <?php echo $facture['methode_paiement']; ?></p>
            <p>Statut: <?php echo $facture['statutfacture']; ?></p>
        </div>

        <button class="no-print" onclick="window.print()">Imprimer</button>
    </div>
</body>
</html>

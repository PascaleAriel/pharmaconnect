<?php
require_once '../../config/database.php';
session_name('client_session');
session_start();

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    header('HTTP/1.1 403 Forbidden');
    exit('Accès non autorisé');
}

if(isset($_GET['id_commande'])) {
    $id_commande = $_GET['id_commande'];
    $id_client = $_SESSION['user']['id_utilisateur'];
    
    // Vérification que la facture appartient bien au client
    $stmt = $conn->prepare("
        SELECT c.*, u.nom, u.prenom, u.adresse, f.id_facture, f.datefacture,
        dc.*, p.nomproduit, p.prixunitaire
        FROM commande c
        JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
        JOIN detailscommande dc ON c.id_commande = dc.id_commande
        JOIN produit p ON dc.id_produit = p.id_produit
        JOIN facture f ON c.id_commande = f.id_commande
        WHERE c.id_commande = ? AND c.id_utilisateur = ?
    ");
    
    $stmt->execute([$id_commande, $id_client]);
    $details = $stmt->fetchAll();
    
    if($details) {
        $commande = $details[0];
        $total = array_sum(array_column($details, 'totalcommande'));
        
        header('Content-Type: text/html; charset=utf-8');
        ?>
        <!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Facture #<?= $commande['id_facture'] ?></title>
    <style>
        :root {
            --primary-color: #2c3e50;
            --secondary-color: #34495e;
            --accent-color: #3498db;
        }
        
        body {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f8f9fa;
        }
        
        .invoice-container {
            max-width: 800px;
            margin: 40px auto;
            padding: 40px;
            background: white;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
            border-radius: 8px;
        }
        
        .invoice-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 2px solid var(--accent-color);
        }
        
        .company-info {
            flex: 1;
        }
        
        .invoice-title {
            color: var(--primary-color);
            font-size: 2em;
            margin-bottom: 10px;
        }
        
        .invoice-details {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 6px;
            margin-bottom: 30px;
        }
        
        .client-info {
            margin-bottom: 30px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 6px;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
        }
        
        th {
            background: var(--primary-color);
            color: white;
            padding: 12px;
            text-align: left;
        }
        
        td {
            padding: 12px;
            border-bottom: 1px solid #ddd;
        }
        
        .total-section {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid var(--accent-color);
            text-align: right;
        }
        
        .total-amount {
            font-size: 1.2em;
            color: var(--primary-color);
            font-weight: bold;
        }
        
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            text-align: center;
            color: #666;
        }
        
        @media print {
            .invoice-container {
                box-shadow: none;
                margin: 0;
                padding: 20px;
            }
            
            .no-print {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="invoice-header">
            <div class="company-info">
                <h1>Pharmie</h1>
                <p>Awae<br>
                Cameroun<br>
                Tél: +237 692 042 589</p>
            </div>
            <div>
                <h2 class="invoice-title">FACTURE</h2>
                <p>N° <?= $commande['id_facture'] ?><br>
                Date: <?= date('d/m/Y', strtotime($commande['datefacture'])) ?></p>
            </div>
        </div>

        <div class="client-info">
            <h3>Facturé à:</h3>
            <p><strong><?= $commande['prenom'] ?> <?= $commande['nom'] ?></strong><br>
            <?= $commande['adresse'] ?></p>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Quantité</th>
                    <th>Prix unitaire</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach($details as $detail): ?>
                <tr>
                    <td><?= $detail['nomproduit'] ?></td>
                    <td><?= $detail['quantite'] ?></td>
                    <td><?= number_format($detail['prixunitaire'], 0, ',', ' ') ?> FCFA</td>
                    <td><?= number_format($detail['totalcommande'], 0, ',', ' ') ?> FCFA</td>
                </tr>
                <?php endforeach; ?>
            </tbody>
        </table>

        <div class="total-section">
            <p>Sous-total: <?= number_format($total, 0, ',', ' ') ?> FCFA</p>
            <p>TVA (20%): <?= number_format($total * 0.2, 0, ',', ' ') ?> FCFA</p>
            <p class="total-amount">Total: <?= number_format($total * 1.2, 0, ',', ' ') ?> FCFA</p>
        </div>

        <div class="footer">
            <p>Merci de votre confiance!</p>
            <p>Pour toute question concernant cette facture, veuillez nous contacter.</p>
        </div>

        <div class="no-print" style="margin-top: 20px; text-align: center;">
            <button onclick="window.print()" style="padding: 10px 20px; margin-right: 10px;">Imprimer</button>
            <button onclick="window.close()" style="padding: 10px 20px;">Fermer</button>
        </div>
    </div>
</body>
</html>
        <?php
    } else {
        echo 'Facture non trouvée ou accès non autorisé';
    }
} else {
    echo 'Paramètre manquant';
}
?>
<?php
session_name('client_session');
session_start();
require_once '../../config/database.php';

// Activer l'affichage des erreurs
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Vérification de l'authentification
if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    header("Location: ../../login.php");
    exit();
}

// Vérification du paramètre
if(!isset($_GET['id'])) {
    die("ID de commande manquant");
}

$id_commande = $_GET['id'];
$id_client = $_SESSION['user']['id_utilisateur'];

// Vérification que la commande appartient bien au client
$stmt = $conn->prepare("SELECT c.*, u.nom, u.prenom, u.adresse, u.telephone, u.email 
                       FROM commande c 
                       JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur 
                       WHERE c.id_commande = ? AND c.id_utilisateur = ?");
$stmt->execute([$id_commande, $id_client]);
$commande = $stmt->fetch();

if(!$commande) {
    die("Commande non trouvée ou accès non autorisé");
}

// Récupération des détails de la commande
$stmt = $conn->prepare("SELECT d.*, p.nomproduit, p.prixunitaire 
                       FROM detailscommande d 
                       JOIN produit p ON d.id_produit = p.id_produit 
                       WHERE d.id_commande = ?");
$stmt->execute([$id_commande]);
$produits = $stmt->fetchAll();

// Récupération des informations de livraison
$stmt = $conn->prepare("SELECT * FROM livraison WHERE id_commande = ?");
$stmt->execute([$id_commande]);
$livraison = $stmt->fetch();

// Récupération des informations de paiement
$stmt = $conn->prepare("SELECT * FROM paiement WHERE id_commande = ? ORDER BY date_paiement DESC LIMIT 1");
$stmt->execute([$id_commande]);
$paiement = $stmt->fetch();

// Récupération des paramètres de la pharmacie
$stmt = $conn->prepare("SELECT * FROM parametres_systeme WHERE parametre IN ('nom_pharmacie', 'adresse_pharmacie', 'telephone_pharmacie', 'email_pharmacie')");
$stmt->execute();
$parametres = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Facture #<?= $id_commande ?></title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #333;
        }
        .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            border: 1px solid #ddd;
            padding: 30px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .header h1 {
            margin: 0;
            color: #198754;
        }
        .invoice-details {
            margin-bottom: 30px;
        }
        .invoice-details h2 {
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
            margin-top: 30px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        th, td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background-color: #f8f9fa;
        }
        .total {
            text-align: right;
            font-weight: bold;
            font-size: 1.2em;
        }
        .footer {
            margin-top: 50px;
            text-align: center;
            font-size: 0.8em;
            color: #777;
        }
        @media print {
            body {
                padding: 0;
            }
            .invoice-container {
                box-shadow: none;
                border: none;
            }
            .print-button {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="header">
            <h1><?= $parametres['nom_pharmacie'] ?? 'PharmaCare' ?></h1>
            <p><?= $parametres['adresse_pharmacie'] ?? '' ?></p>
            <p>Tél: <?= $parametres['telephone_pharmacie'] ?? '' ?></p>
            <p>Email: <?= $parametres['email_pharmacie'] ?? '' ?></p>
        </div>
        
        <div class="invoice-details">
            <h2>FACTURE #<?= $id_commande ?></h2>
            <p><strong>Date:</strong> <?= date('d/m/Y', strtotime($commande['datecommande'])) ?></p>
            
            <h3>Informations du client</h3>
            <p><strong>Nom:</strong> <?= $commande['nom'] . ' ' . $commande['prenom'] ?></p>
            <p><strong>Adresse:</strong> <?= $commande['adresse'] ?></p>
            <p><strong>Téléphone:</strong> <?= $commande['telephone'] ?></p>
            <p><strong>Email:</strong> <?= $commande['email'] ?></p>
            
            <h3>Détails de la commande</h3>
            <table>
                <thead>
                    <tr>
                        <th>Produit</th>
                        <th>Prix unitaire</th>
                        <th>Quantité</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach($produits as $produit): ?>
                        <tr>
                            <td><?= $produit['nomproduit'] ?></td>
                            <td><?= number_format($produit['prixunitaire'], 2) ?> FCFA</td>
                            <td><?= $produit['quantite'] ?></td>
                            <td><?= number_format($produit['totalcommande'], 2) ?> FCFA</td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" class="total">Total</td>
                        <td class="total"><?= number_format($commande['total'], 2) ?> FCFA</td>
                    </tr>
                </tfoot>
            </table>
            
            <?php if($livraison): ?>
                <h3>Informations de livraison</h3>
                <p><strong>Mode de livraison:</strong> <?= $livraison['modelivraison'] ?></p>
                <p><strong>Statut:</strong> <?= $livraison['statutlivraison'] ?></p>
            <?php endif; ?>
            
            <?php if($paiement): ?>
                <h3>Informations de paiement</h3>
                <p><strong>Méthode de paiement:</strong> <?= $commande['methode_paiement'] ?></p>
                <p><strong>Statut du paiement:</strong> <?= $paiement['statut_paiement'] ?></p>
                <?php if($paiement['reference_transaction']): ?>
                    <p><strong>Référence transaction:</strong> <?= $paiement['reference_transaction'] ?></p>
                <?php endif; ?>
            <?php endif; ?>
        </div>
        
        <div class="footer">
            <p>Merci pour votre confiance. Pour toute question concernant cette facture, veuillez nous contacter.</p>
        </div>
        
        <div class="print-button" style="text-align: center; margin-top: 30px;">
            <button onclick="window.print()" style="padding: 10px 20px; background-color: #198754; color: white; border: none; border-radius: 5px; cursor: pointer;">
                Imprimer la facture
            </button>
        </div>
    </div>
</body>
</html>

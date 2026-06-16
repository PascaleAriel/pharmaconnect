<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header('HTTP/1.1 403 Forbidden');
    exit('Non autorisé');
}

// Récupération de la période
$debut = isset($_GET['debut']) ? $_GET['debut'] : date('Y-m-01');
$fin = isset($_GET['fin']) ? $_GET['fin'] : date('Y-m-t');

// En-têtes pour le téléchargement
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename=rapport_financier_' . date('Y-m-d') . '.csv');

// Création du fichier CSV
$output = fopen('php://output', 'w');

// En-tête du rapport
fputcsv($output, ['Rapport Financier - Période du ' . date('d/m/Y', strtotime($debut)) . ' au ' . date('d/m/Y', strtotime($fin))]);
fputcsv($output, ['']);

// Statistiques globales
$stats_globales = $conn->query("
    SELECT 
        COUNT(*) as total_commandes,
        COALESCE(SUM(total), 0) as ca_total,
        COALESCE(AVG(total), 0) as panier_moyen
    FROM commande 
    WHERE datecommande BETWEEN '$debut' AND '$fin'
")->fetch();

fputcsv($output, ['Statistiques Globales']);
fputcsv($output, ['Chiffre d\'affaires', number_format($stats_globales['ca_total'], 0, ',', ' ') . ' FCFA']);
fputcsv($output, ['Nombre de commandes', $stats_globales['total_commandes']]);
fputcsv($output, ['Panier moyen', number_format($stats_globales['panier_moyen'], 0, ',', ' ') . ' FCFA']);
fputcsv($output, ['']);

// Ventes mensuelles
$ventes_mensuelles = $conn->query("
    SELECT 
        DATE_FORMAT(datecommande, '%Y-%m') as periode,
        COUNT(*) as nombre_ventes,
        SUM(total) as total_ventes
    FROM commande
    WHERE datecommande BETWEEN '$debut' AND '$fin'
    GROUP BY DATE_FORMAT(datecommande, '%Y-%m')
    ORDER BY periode
")->fetchAll();

fputcsv($output, ['Ventes Mensuelles']);
fputcsv($output, ['Période', 'Nombre de ventes', 'Total des ventes']);
foreach($ventes_mensuelles as $vente) {
    fputcsv($output, [
        $vente['periode'],
        $vente['nombre_ventes'],
        number_format($vente['total_ventes'], 0, ',', ' ') . ' FCFA'
    ]);
}
fputcsv($output, ['']);

// Répartition des paiements
$paiements = $conn->query("
    SELECT 
        methode_paiement,
        COUNT(*) as nombre_transactions,
        SUM(montant) as total_montant
    FROM paiement
    WHERE date_paiement BETWEEN '$debut' AND '$fin'
    GROUP BY methode_paiement
")->fetchAll();

fputcsv($output, ['Répartition des Paiements']);
fputcsv($output, ['Méthode', 'Nombre de transactions', 'Montant total']);
foreach($paiements as $paiement) {
    fputcsv($output, [
        $paiement['methode_paiement'],
        $paiement['nombre_transactions'],
        number_format($paiement['total_montant'], 0, ',', ' ') . ' FCFA'
    ]);
}
fputcsv($output, ['']);

// Top produits
$produits = $conn->query("
    SELECT 
        p.nomproduit,
        SUM(dc.quantite) as quantite_vendue,
        COUNT(DISTINCT c.id_commande) as nombre_commandes,
        SUM(dc.totalcommande) as total_ventes
    FROM detailscommande dc
    JOIN produit p ON dc.id_produit = p.id_produit
    JOIN commande c ON dc.id_commande = c.id_commande
    WHERE c.datecommande BETWEEN '$debut' AND '$fin'
    GROUP BY p.id_produit
    ORDER BY quantite_vendue DESC
    LIMIT 10
")->fetchAll();

fputcsv($output, ['Top 10 des Produits']);
fputcsv($output, ['Produit', 'Quantité vendue', 'Nombre de commandes', 'Total des ventes']);
foreach($produits as $produit) {
    fputcsv($output, [
        $produit['nomproduit'],
        $produit['quantite_vendue'],
        $produit['nombre_commandes'],
        number_format($produit['total_ventes'], 0, ',', ' ') . ' FCFA'
    ]);
}

// Statistiques des factures
$factures = $conn->query("
    SELECT 
        COUNT(*) as total_factures,
        COUNT(CASE WHEN statutfacture = 'payée' THEN 1 END) as factures_payees,
        COUNT(CASE WHEN statutfacture = 'non payée' THEN 1 END) as factures_impayees,
        SUM(CASE WHEN statutfacture = 'non payée' THEN montanttotal ELSE 0 END) as montant_impayes
    FROM facture
    WHERE datefacture BETWEEN '$debut' AND '$fin'
")->fetch();

fputcsv($output, ['']);
fputcsv($output, ['Statistiques des Factures']);
fputcsv($output, ['Total factures', $factures['total_factures']]);
fputcsv($output, ['Factures payées', $factures['factures_payees']]);
fputcsv($output, ['Factures impayées', $factures['factures_impayees']]);
fputcsv($output, ['Montant impayé total', number_format($factures['montant_impayes'], 0, ',', ' ') . ' FCFA']);

fclose($output);

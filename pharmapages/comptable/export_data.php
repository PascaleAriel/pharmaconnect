<?php
session_name('comptable_session');
session_start();
require_once('../../config/database.php');

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 3) {
    header('HTTP/1.1 403 Forbidden');
    exit('Non autorisé');
}

// Récupération de la période et du format
$debut = isset($_GET['debut']) ? $_GET['debut'] : date('Y-m-01');
$fin = isset($_GET['fin']) ? $_GET['fin'] : date('Y-m-t');
$format = isset($_GET['format']) ? $_GET['format'] : 'csv';
$type = isset($_GET['type']) ? $_GET['type'] : 'transactions';

// Fonction pour formater les données pour l'export
function formatNumber($number) {
    return number_format($number, 0, ',', ' ');
}

// Préparation du nom de fichier
$filename = 'pharmacare_export_' . $type . '_' . date('Y-m-d');

switch($type) {
    case 'transactions':
        // Récupération des transactions
        $stmt = $conn->prepare("
            SELECT 
                c.id_commande,
                c.datecommande,
                c.total,
                c.statutcommande,
                c.modeachat,
                u.nom,
                u.prenom,
                u.email,
                u.telephone,
                f.id_facture,
                f.statutfacture,
                f.montanttotal,
                p.methode_paiement,
                p.date_paiement,
                p.statut_paiement
            FROM commande c
            LEFT JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
            LEFT JOIN facture f ON c.id_commande = f.id_commande
            LEFT JOIN paiement p ON f.id_facture = p.id_facture
            WHERE c.datecommande BETWEEN ? AND ?
            ORDER BY c.datecommande DESC
        ");
        $stmt->execute([$debut, $fin]);
        $data = $stmt->fetchAll();
        
        // Définition des en-têtes
        $headers = [
            'N° Commande',
            'Date',
            'Client',
            'Email',
            'Téléphone',
            'Mode d\'achat',
            'Montant',
            'Statut commande',
            'N° Facture',
            'Statut facture',
            'Méthode paiement',
            'Date paiement',
            'Statut paiement'
        ];
        
        // Préparation des données
        $exportData = [];
        foreach($data as $row) {
            $exportData[] = [
                $row['id_commande'],
                date('d/m/Y H:i', strtotime($row['datecommande'])),
                $row['nom'] . ' ' . $row['prenom'],
                $row['email'],
                $row['telephone'],
                $row['modeachat'],
                formatNumber($row['total']),
                $row['statutcommande'],
                $row['id_facture'],
                $row['statutfacture'],
                $row['methode_paiement'],
                $row['date_paiement'] ? date('d/m/Y H:i', strtotime($row['date_paiement'])) : 'N/A',
                $row['statut_paiement'] ?: 'N/A'
            ];
        }
        break;
        
    case 'ventes':
        // Récupération des statistiques de ventes par jour
        $stmt = $conn->prepare("
            SELECT 
                DATE(c.datecommande) as date,
                COUNT(*) as nombre_ventes,
                SUM(c.total) as montant_total,
                COUNT(CASE WHEN c.statutcommande = 'terminée' THEN 1 END) as ventes_terminees,
                COUNT(CASE WHEN c.statutcommande = 'en cours' THEN 1 END) as ventes_en_cours,
                COUNT(CASE WHEN c.statutcommande = 'annulée' THEN 1 END) as ventes_annulees,
                AVG(c.total) as panier_moyen
            FROM commande c
            WHERE c.datecommande BETWEEN ? AND ?
            GROUP BY DATE(c.datecommande)
            ORDER BY date
        ");
        $stmt->execute([$debut, $fin]);
        $data = $stmt->fetchAll();
        
        // Définition des en-têtes
        $headers = [
            'Date',
            'Nombre de ventes',
            'Montant total',
            'Ventes terminées',
            'Ventes en cours',
            'Ventes annulées',
            'Panier moyen'
        ];
        
        // Préparation des données
        $exportData = [];
        foreach($data as $row) {
            $exportData[] = [
                date('d/m/Y', strtotime($row['date'])),
                $row['nombre_ventes'],
                formatNumber($row['montant_total']),
                $row['ventes_terminees'],
                $row['ventes_en_cours'],
                $row['ventes_annulees'],
                formatNumber($row['panier_moyen'])
            ];
        }
        break;
        
    case 'produits':
        // Récupération des statistiques par produit
        $stmt = $conn->prepare("
            SELECT 
                p.id_produit,
                p.nomproduit,
                p.prixunitaire,
                c.nomcategorie,
                SUM(dc.quantite) as quantite_vendue,
                SUM(dc.totalcommande) as montant_total,
                COUNT(DISTINCT dc.id_commande) as nombre_commandes
            FROM detailscommande dc
            JOIN produit p ON dc.id_produit = p.id_produit
            JOIN commande cmd ON dc.id_commande = cmd.id_commande
            JOIN categorieproduit c ON p.id_categorie = c.id_categorie
            WHERE cmd.datecommande BETWEEN ? AND ?
            GROUP BY p.id_produit, p.nomproduit, p.prixunitaire, c.nomcategorie
            ORDER BY montant_total DESC
        ");
        $stmt->execute([$debut, $fin]);
        $data = $stmt->fetchAll();
        
        // Définition des en-têtes
        $headers = [
            'ID Produit',
            'Nom du produit',
            'Catégorie',
            'Prix unitaire',
            'Quantité vendue',
            'Montant total',
            'Nombre de commandes'
        ];
        
        // Préparation des données
        $exportData = [];
        foreach($data as $row) {
            $exportData[] = [
                $row['id_produit'],
                $row['nomproduit'],
                $row['nomcategorie'],
                formatNumber($row['prixunitaire']),
                $row['quantite_vendue'],
                formatNumber($row['montant_total']),
                $row['nombre_commandes']
            ];
        }
        break;
        
    case 'paiements':
        // Récupération des statistiques par méthode de paiement
        $stmt = $conn->prepare("
            SELECT 
                p.methode_paiement,
                COUNT(*) as nombre_paiements,
                SUM(p.montant) as montant_total,
                MIN(p.date_paiement) as premier_paiement,
                MAX(p.date_paiement) as dernier_paiement,
                COUNT(CASE WHEN p.statut_paiement = 'Approuvé' THEN 1 END) as paiements_approuves
            FROM paiement p
            JOIN facture f ON p.id_facture = f.id_facture
            WHERE p.date_paiement BETWEEN ? AND ?
            GROUP BY p.methode_paiement
            ORDER BY montant_total DESC
        ");
        $stmt->execute([$debut, $fin]);
        $data = $stmt->fetchAll();
        
        // Définition des en-têtes
        $headers = [
            'Méthode de paiement',
            'Nombre de paiements',
            'Montant total',
            'Premier paiement',
            'Dernier paiement',
            'Paiements approuvés'
        ];
        
        // Préparation des données
        $exportData = [];
        foreach($data as $row) {
            $exportData[] = [
                $row['methode_paiement'],
                $row['nombre_paiements'],
                formatNumber($row['montant_total']),
                date('d/m/Y', strtotime($row['premier_paiement'])),
                date('d/m/Y', strtotime($row['dernier_paiement'])),
                $row['paiements_approuves']
            ];
        }
        break;
        
    default:
        header('HTTP/1.1 400 Bad Request');
        exit('Type d\'export non valide');
}

// Export selon le format demandé
switch($format) {
    case 'csv':
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="' . $filename . '.csv"');
        
        $output = fopen('php://output', 'w');
        
        // Ajout du BOM pour UTF-8
        fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
        
        // En-têtes
        fputcsv($output, $headers);
        
        // Données
        foreach($exportData as $row) {
            fputcsv($output, $row);
        }
        
        fclose($output);
        break;
        
    case 'excel':
        // Vérifier si PhpSpreadsheet est installé
        if (!class_exists('PhpOffice\PhpSpreadsheet\Spreadsheet')) {
            // Si non installé, on revient à l'export CSV
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename="' . $filename . '.csv"');
            
            $output = fopen('php://output', 'w');
            fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($output, $headers);
            
            foreach($exportData as $row) {
                fputcsv($output, $row);
            }
            
            fclose($output);
            break;
        }
        
        require_once '../../vendor/autoload.php';
        
        $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // En-têtes
        $col = 1;
        foreach($headers as $header) {
            $sheet->setCellValueByColumnAndRow($col++, 1, $header);
        }
        
        // Style des en-têtes
        $headerStyle = [
            'font' => [
                'bold' => true,
                'color' => ['rgb' => 'FFFFFF'],
            ],
            'fill' => [
                'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => '198754'],
            ],
        ];
        $sheet->getStyle('A1:' . \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex(count($headers)) . '1')->applyFromArray($headerStyle);
        
        // Données
        $row = 2;
        foreach($exportData as $dataRow) {
            $col = 1;
            foreach($dataRow as $value) {
                $sheet->setCellValueByColumnAndRow($col++, $row, $value);
            }
            $row++;
        }
        
        // Auto-size des colonnes
        foreach(range(1, count($headers)) as $col) {
            $sheet->getColumnDimensionByColumn($col)->setAutoSize(true);
        }
        
        // Création du fichier Excel
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment; filename="' . $filename . '.xlsx"');
        header('Cache-Control: max-age=0');
        
        $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
        $writer->save('php://output');
        break;    case 'pdf':
        // Vérifier si TCPDF est installé
        if (!class_exists('TCPDF')) {
            // Si non installé, on revient à l'export CSV
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename="' . $filename . '.csv"');
            
            $output = fopen('php://output', 'w');
            fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($output, $headers);
            
            foreach($exportData as $row) {
                fputcsv($output, $row);
            }
            
            fclose($output);
            break;
        }
        
        require_once '../../vendor/autoload.php';
        
        // Création du PDF
        $pdf = new TCPDF(PDF_PAGE_ORIENTATION, PDF_UNIT, PDF_PAGE_FORMAT, true, 'UTF-8', false);
        
        // Métadonnées
        $pdf->SetCreator('PharmaCare');
        $pdf->SetAuthor('Système PharmaCare');
        $pdf->SetTitle('Export ' . ucfirst($type) . ' - ' . date('d/m/Y'));
        
        // En-tête et pied de page
        $pdf->SetHeaderData('', 0, 'PharmaCare - Export ' . ucfirst($type), 'Période: ' . date('d/m/Y', strtotime($debut)) . ' au ' . date('d/m/Y', strtotime($fin)));
        
        // Polices
        $pdf->SetDefaultMonospacedFont(PDF_FONT_MONOSPACED);
        
        // Marges
        $pdf->SetMargins(15, 20, 15);
        $pdf->SetHeaderMargin(5);
        $pdf->SetFooterMargin(10);
        
        // Sauts de page automatiques
        $pdf->SetAutoPageBreak(true, 20);
        
        // Nouvelle page
        $pdf->AddPage();
        
        // Titre
        $pdf->SetFont('helvetica', 'B', 16);
        $pdf->Cell(0, 10, 'Export ' . ucfirst($type) . ' - ' . date('d/m/Y'), 0, 1, 'C');
        $pdf->Ln(5);
        
        // Tableau
        $pdf->SetFont('helvetica', '', 10);
        
        // Création du tableau
        $html = '<table border="1" cellpadding="5">';
        
        // En-têtes du tableau
        $html .= '<tr style="background-color:#198754;color:white;font-weight:bold;">';
        foreach($headers as $header) {
            $html .= '<th>' . $header . '</th>';
        }
        $html .= '</tr>';
        
        // Données du tableau
        $rowColor = false;
        foreach($exportData as $row) {
            $html .= '<tr' . ($rowColor ? ' style="background-color:#f9f9f9;"' : '') . '>';
            foreach($row as $cell) {
                $html .= '<td>' . $cell . '</td>';
            }
            $html .= '</tr>';
            $rowColor = !$rowColor;
        }
        
        $html .= '</table>';
        
        // Sortie du HTML
        $pdf->writeHTML($html, true, false, true, false, '');
        
        // Sortie du PDF
        $pdf->Output($filename . '.pdf', 'D');
        break;
        
    default:
        header('HTTP/1.1 400 Bad Request');
        exit('Format d\'export non valide');
}

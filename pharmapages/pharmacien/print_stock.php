<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inventaire des Stocks - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        @media print {
            body {
                font-size: 12px;
            }
            .no-print {
                display: none;
            }
            .page-break {
                page-break-after: always;
            }
            .table {
                width: 100%;
                border-collapse: collapse;
            }
            .table th, .table td {
                border: 1px solid #ddd;
                padding: 8px;
            }
            .table-sm td, .table-sm th {
                padding: 4px;
            }
            .header {
                text-align: center;
                margin-bottom: 20px;
            }
            .footer {
                text-align: center;
                margin-top: 20px;
                font-size: 10px;
            }
            .stock-warning {
                background-color: #fff3cd !important;
                color: #856404 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .stock-danger {
                background-color: #f8d7da !important;
                color: #721c24 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .stock-success {
                background-color: #d4edda !important;
                color: #155724 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .category-header {
                background-color: #f8f9fa !important;
                font-weight: bold;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .summary-box {
                border: 1px solid #ddd;
                padding: 10px;
                margin-bottom: 20px;
            }
        }
        
        .stock-warning {
            background-color: #fff3cd;
            color: #856404;
        }
        .stock-danger {
            background-color: #f8d7da;
            color: #721c24;
        }
        .stock-success {
            background-color: #d4edda;
            color: #155724;
        }
        .category-header {
            background-color: #f8f9fa;
            font-weight: bold;
        }
        .summary-box {
            border: 1px solid #ddd;
            padding: 10px;
            margin-bottom: 20px;
        }
        .product-img {
            width: 40px;
            height: 40px;
            object-fit: cover;
        }
    </style>
</head>
<body>
    <div class="container-fluid py-4">
        <div class="no-print mb-3">
            <button class="btn btn-primary" onclick="window.print()">Imprimer</button>
            <a href="stocks.php" class="btn btn-secondary">Retour</a>
        </div>
        
        <div class="header">
            <h2><?= isset($params['nom_pharmacie']) ? $params['nom_pharmacie'] : 'PharmaCare' ?></h2>
            <p><?= isset($params['adresse_pharmacie']) ? $params['adresse_pharmacie'] : '' ?></p>
            <p>Tél: <?= isset($params['telephone_pharmacie']) ? $params['telephone_pharmacie'] : '' ?></p>
            <h3>Inventaire des Stocks</h3>
            <p>Date d'impression: <?= date('d/m/Y H:i') ?></p>
        </div>
        
        <!-- Résumé des stocks -->
        <div class="row">
            <div class="col-md-4 mb-3">
                <div class="summary-box">
                    <h5>Résumé des stocks</h5>
                    <?php
                    // Calculer les statistiques
                    $totalProduits = count($produits);
                    $produitsEnRupture = 0;
                    $produitsEnAlerte = 0;
                    $produitsOk = 0;
                    $valeurTotale = 0;
                    
                    foreach($produits as $produit) {
                        $valeurTotale += $produit['prixunitaire'] * $produit['quantite_stock'];
                        
                        if($produit['quantite_stock'] <= $produit['seuil_reapprovisionnement']) {
                            $produitsEnRupture++;
                        } elseif($produit['quantite_stock'] <= ($produit['seuil_reapprovisionnement'] * 2)) {
                            $produitsEnAlerte++;
                        } else {
                            $produitsOk++;
                        }
                    }
                    ?>
                    <table class="table table-sm">
                        <tr>
                            <td>Nombre total de produits:</td>
                            <td><strong><?= $totalProduits ?></strong></td>
                        </tr>
                        <tr class="stock-danger">
                            <td>Produits en rupture:</td>
                            <td><strong><?= $produitsEnRupture ?></strong></td>
                        </tr>
                        <tr class="stock-warning">
                            <td>Produits en alerte:</td>
                            <td><strong><?= $produitsEnAlerte ?></strong></td>
                        </tr>
                        <tr class="stock-success">
                            <td>Produits en stock normal:</td>
                            <td><strong><?= $produitsOk ?></strong></td>
                        </tr>
                        <tr>
                            <td>Valeur totale du stock:</td>
                            <td><strong><?= number_format($valeurTotale, 0, ',', ' ') ?> FCFA</strong></td>
                        </tr>
                    </table>
                </div>
            </div>
        </div>
        
        <!-- Liste des produits par catégorie -->
        <h4>Liste des produits par catégorie</h4>
        
        <?php
        // Regrouper les produits par catégorie
        $produitsByCategorie = [];
        foreach($produits as $produit) {
            $categorie = $produit['nomcategorie'];
            if(!isset($produitsByCategorie[$categorie])) {
                $produitsByCategorie[$categorie] = [];
            }
            $produitsByCategorie[$categorie][] = $produit;
        }
        
        // Afficher les produits par catégorie
        foreach($produitsByCategorie as $categorie => $produitsList):
        ?>
        <div class="mb-4">
            <h5 class="category-header p-2"><?= $categorie ?></h5>
            <div class="table-responsive">
                <table class="table table-sm table-bordered">
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Code</th>
                            <th>Produit</th>
                            <th>Stock</th>
                            <th>Seuil</th>
                            <th>Prix unitaire</th>
                            <th>Valeur stock</th>
                            <th>Expiration</th>
                            <th>Fournisseur</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach($produitsList as $produit): 
                            $stockClass = '';
                            if($produit['stock_status'] == 'danger') {
                                $stockClass = 'stock-danger';
                            } elseif($produit['stock_status'] == 'warning') {
                                $stockClass = 'stock-warning';
                            } else {
                                $stockClass = 'stock-success';
                            }
                        ?>
                        <tr>
                            <td class="text-center">
                                <?php if(!empty($produit['image_path'])): ?>
                                    <img src="../../<?php echo $produit['image_path']; ?>" alt="<?php echo $produit['nomproduit']; ?>" class="product-img">
                                <?php else: ?>
                                    <img src="../../assets/img/no-image.png" alt="No Image" class="product-img">
                                <?php endif; ?>
                            </td>
                            <td><?= $produit['code_barre'] ?></td>
                            <td><?= $produit['nomproduit'] ?></td>
                            <td class="<?= $stockClass ?>"><?= $produit['quantite_stock'] ?></td>
                            <td><?= $produit['seuil_reapprovisionnement'] ?></td>
                            <td><?= number_format($produit['prixunitaire'], 0, ',', ' ') ?> FCFA</td>
                            <td><?= number_format($produit['prixunitaire'] * $produit['quantite_stock'], 0, ',', ' ') ?> FCFA</td>
                            <td><?= date('d/m/Y', strtotime($produit['date_expiration'])) ?></td>
                            <td><?= $produit['fournisseur_nom'] ?? 'Non spécifié' ?></td>
                        </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
        <?php endforeach; ?>
        
        <!-- Liste des produits en rupture ou alerte -->
        <div class="page-break"></div>
        <h4>Produits nécessitant un réapprovisionnement</h4>
        <div class="table-responsive">
            <table class="table table-sm table-bordered">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Code</th>
                        <th>Produit</th>
                        <th>Catégorie</th>
                        <th>Stock</th>
                        <th>Seuil</th>
                        <th>Prix unitaire</th>
                        <th>Expiration</th>
                        <th>Fournisseur</th>
                    </tr>
                </thead>
                <tbody>
                    <?php 
                    foreach($produits as $produit): 
                        if($produit['quantite_stock'] <= ($produit['seuil_reapprovisionnement'] * 2)):
                            $stockClass = $produit['stock_status'] == 'danger' ? 'stock-danger' : 'stock-warning';
                    ?>
                    <tr>
                        <td class="text-center">
                            <?php if(!empty($produit['image_path'])): ?>
                                <img src="../../<?php echo $produit['image_path']; ?>" alt="<?php echo $produit['nomproduit']; ?>" class="product-img">
                            <?php else: ?>
                                <img src="../../assets/img/no-image.png" alt="No Image" class="product-img">
                            <?php endif; ?>
                        </td>
                        <td><?= $produit['code_barre'] ?></td>
                        <td><?= $produit['nomproduit'] ?></td>
                        <td><?= $produit['nomcategorie'] ?></td>
                        <td class="<?= $stockClass ?>"><?= $produit['quantite_stock'] ?></td>
                        <td><?= $produit['seuil_reapprovisionnement'] ?></td>
                        <td><?= number_format($produit['prixunitaire'], 0, ',', ' ') ?> FCFA</td>
                        <td><?= date('d/m/Y', strtotime($produit['date_expiration'])) ?></td>
                        <td><?= $produit['fournisseur_nom'] ?? 'Non spécifié' ?></td>
                    </tr>
                    <?php 
                        endif;
                    endforeach; 
                    ?>
                </tbody>
            </table>
        </div>
        
        <div class="footer">
            <p>Document généré le <?= date('d/m/Y à H:i:s') ?> | <?= isset($params['nom_pharmacie']) ? $params['nom_pharmacie'] : 'PharmaCare' ?></p>
        </div>
    </div>
    
    <script>
        // Imprimer automatiquement après chargement complet
        window.onload = function() {
            // Attendre un peu pour s'assurer que tout est chargé
            setTimeout(function() {
                window.print();
            }, 500);
        };
    </script>
</body>
</html>

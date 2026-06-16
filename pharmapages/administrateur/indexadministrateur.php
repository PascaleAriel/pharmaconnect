<?php
global $conn;
session_name('admin_session');
session_start();
if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 1) { // Vérifie que c'est bien un administrateur
    header("Location: index.php");
    exit();
}
//function redirectTo($page, $params = []) {
//    $url = "?page=" . base64_encode($page);
//    if (!empty($params)) {
//        foreach ($params as $key => $value) {
//            $url .= "&$key=$value";
//        }
//    }
//    echo "<script>window.location.href='$url';</script>";
//    exit;
//}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Espace Administration - Pharmacie</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" rel="stylesheet">
    <link rel="stylesheet" href="../../assets/css/style.css">
</head>
<body>
<?php
$url = "indexadministrateur.php";
$title = "Accueil";

if (isset($_REQUEST['page'])) {
    $requestedpage = base64_decode($_REQUEST['page']);
    switch ($requestedpage) {
        case 'gestioncoursiers':
            $title = 'Gestion des coursiers';
            break;
        case 'gestionutilisateurs':
            $title = 'Gestion des utilisateurs';
            break;
        case 'gestionclients':
            $title = 'Gestion des clients';
            break;
        case 'gestioncommandes':
            $title = 'Gestion des commandes';
            break;
        case 'gestionfournisseurs':
            $title = 'Gestion des fournisseurs';
            break;
        case 'gestionproduits':
            $title = 'Gestion des produits';
            break;
        case 'gestionlivraisons':
            $title = 'Gestion des livraisons';
            break;
        case 'statistiquesventes':
            $title = 'Statistiques des ventes';
            break;
    }
}
?>
<div class="container-fluid">
    <div class="row">
        <!-- Barre latérale (Sidebar) -->
        <nav class="col-md-2 d-none d-md-block sidebar">
            <div class="position-sticky">
                <div class="text-center py-4">
                    <i class="fas fa-user-shield fa-3x text-black"></i>
                    <h5 class="text-black mt-2"><?php echo $_SESSION['user']['prenom'] . ' ' . $_SESSION['user']['nom']; ?></h5>
                </div>
                <ul class="nav flex-column">
                    <!--<li class="nav-item" data-bs-toggle="tooltip" title="Accueil">
                        <a class="nav-link" href="<?php echo $url?>">
                            <i class="fas fa-home"></i>
                            <span>Accueil</span>
                        </a>
                    </li>-->
                    <li class="nav-item" data-bs-toggle="tooltip" title="Gestion des utilisateurs">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('gestionutilisateurs');?>">
                            <i class="fas fa-users"></i>
                            <span>Utilisateurs</span>
                        </a>
                    </li>
                    <!--<li class="nav-item" data-bs-toggle="tooltip" title="Gestion des clients">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('gestionclients');?>">
                            <i class="fas fa-user-tag"></i>
                            <span>Clients</span>
                        </a>
                    </li>-->
                    <li class="nav-item" data-bs-toggle="tooltip" title="Gestion des commandes">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('gestioncommandes');?>">
                            <i class="fas fa-shopping-bag"></i>
                            <span>Commandes</span>
                        </a>
                    </li>
                    <li class="nav-item" data-bs-toggle="tooltip" title="Gestion des coursiers">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('gestioncoursiers');?>">
                            <i class="fas fa-motorcycle"></i>
                            <span>Coursiers</span>
                        </a>
                    </li>
                    <li class="nav-item" data-bs-toggle="tooltip" title="Gestion des fournisseurs">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('gestionfournisseurs');?>">
                            <i class="fas fa-warehouse"></i>
                            <span>Fournisseurs</span>
                        </a>
                    </li>
                    <li class="nav-item" data-bs-toggle="tooltip" title="Gestion des produits">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('gestionproduits');?>">
                            <i class="fas fa-pills"></i>
                            <span>Produits</span>
                        </a>
                    </li>
                    <li class="nav-item" data-bs-toggle="tooltip" title="Gestion des livraisons">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('gestionlivraisons');?>">
                            <i class="fas fa-shipping-fast"></i>
                            <span>Livraisons</span>
                        </a>
                    </li>
                    <li class="nav-item" data-bs-toggle="tooltip" title="Statistiques des ventes">
                        <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('statistiquesventes');?>">
                            <i class="fas fa-chart-bar"></i>
                            <span>Statistiques</span>
                        </a>
                    </li>
                </ul>
            </div>
        </nav>

        <!-- Contenu principal -->
        <main class="col-md-10 ms-sm-auto col-lg-10 px-md-4 main-content">
            <!-- Barre de navigation supérieure -->
            <div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom top-bar">
                <a class="nav-link" href="<?php echo $url?>?page=<?php echo base64_encode('home');?>">
                    <h1 class="h2"><?php echo $title; ?></h1>
                </a>
                <div class="btn-toolbar mb-2 mb-md-0">
                    <?php
                    // Requête pour compter les notifications
                    require_once('../../config/database.php');

                    // Requête pour les nouvelles commandes
                    $sql_commandes = "SELECT COUNT(*) as count FROM commande WHERE statutcommande = 'en attente'";
                    $stmt = $conn->prepare($sql_commandes);
                    $stmt->execute();
                    $count_commandes = $stmt->fetch()['count'];

                    // Requête pour les messages non lus
                    $sql_messages = "SELECT COUNT(*) as count FROM messagerie WHERE statutmessage = 'non lu'";
                    $stmt = $conn->prepare($sql_messages);
                    $stmt->execute();
                    $count_messages = $stmt->fetch()['count'];
                    ?>

                    <!-- Boutons d'actions rapides -->
                    <div class="btn-group me-2">
                        <button type="button" class="btn btn-sm btn-outline-secondary" onclick="window.location.href='<?php echo $url?>?page=<?php echo base64_encode('gestioncommandes');?>'">
                            <i class="fas fa-shopping-bag"></i>
                            <?php if($count_commandes > 0): ?>
                                <span class="badge bg-danger"><?php echo $count_commandes; ?></span>
                            <?php endif; ?>
                        </button>
                        <!--<button type="button" class="btn btn-sm btn-outline-secondary">
                            <i class="fas fa-envelope"></i>
                            <?php if($count_messages > 0): ?>
                                <span class="badge bg-danger"><?php echo $count_messages; ?></span>
                            <?php endif; ?>
                        </button>-->
                    </div>

                    <!-- Menu profil -->
                    <div class="dropdown">
                        <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-expanded="false">
                            <i class="fas fa-user-shield"></i> <?php echo $_SESSION['user']['prenom']; ?>
                        </button>
                        <ul class="dropdown-menu" aria-labelledby="dropdownMenuButton">
                        <li><a class="dropdown-item" href="<?php echo $url?>?page=<?php echo base64_encode('profil_admin');?>&role=<?php echo $_SESSION['user']['idrole']; ?>">Mon profil</a></li>
                            <li><a class="dropdown-item" href="<?php echo $url?>?page=<?php echo base64_encode('parametres');?>">Paramètres</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item" href="../../config/logout.php">Déconnexion</a></li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- Contenu de la page -->
            <div id="pageContent">
                <?php
                if (isset($_REQUEST["page"])) {
                    $page = base64_decode($_REQUEST["page"]) . ".php";
                    if(file_exists($page)) {
                        include($page);
                    } else {
                        include 'home.php';
                    }
                } else {
                    include 'home.php';
                }
                ?>
            </div>
        </main>
    </div>
</div>

<footer class="footer mt-auto py-3 bg-light">
    <div class="container text-center">
        <span class="text-muted">&copy; <?php echo date('Y'); ?> Pharmacie en ligne. Tous droits réservés.</span>
    </div>
</footer>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>

<script>
    $(function () {
        $('[data-bs-toggle="tooltip"]').tooltip();

        // Afficher la notification active dans la barre latérale
        $('.nav-link[href="'+window.location.href+'"]').addClass('active');
    });
</script>
</body>
</html>
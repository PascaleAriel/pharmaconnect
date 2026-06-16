<?php
//session_name('pharma_session');
//session_start();
// Récupération des notifications
$sql = "SELECT c.*, u.nom, u.prenom, u.email, u.telephone, u.adresse,
        f.statutfacture, f.id_facture, l.modelivraison, l.statutlivraison
        FROM commande c
        LEFT JOIN utilisateur u ON c.id_utilisateur = u.id_utilisateur
        LEFT JOIN facture f ON c.id_commande = f.id_commande
        LEFT JOIN livraison l ON c.id_commande = l.id_commande
        WHERE c.modeachat = 'en ligne'
        ORDER BY c.datecommande DESC";
$stmt = $conn->prepare($sql);
$stmt->execute();
$commandes = $stmt->fetchAll(PDO::FETCH_ASSOC);

$pending_orders = count(array_filter($commandes, fn($c) => $c['statutcommande'] == 'en attente'));

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messagerie m 
                       JOIN conversation c ON m.id_conversation = c.id_conversation 
                       WHERE c.id_pharmacien = ? AND m.statutmessage = 'non lu'");
$stmt->execute([$_SESSION['user']['id_utilisateur']]);
$unread_messages = $stmt->fetch()['count'];
?>

<style>
    :root {
        --primary-color: #198754;
        --secondary-color: #6c757d;
        --sidebar-width: 280px;
    }

    body {
        display: flex;
        min-height: 100vh;
    }

    .sidebar {
        width: var(--sidebar-width);
        height: 100vh;
        position: fixed;
        left: 0;
        top: 0;
        background: linear-gradient(135deg, var(--primary-color), #0f5132);
        color: white;
        z-index: 1000;
        transition: all 0.3s ease;
        overflow-y: auto;
    }

    .nav-link {
        color: rgba(255,255,255,0.8);
        padding: 0.8rem 1.5rem;
        margin: 0.2rem 1rem;
        border-radius: 10px;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .nav-link:hover, .nav-link.active {
        color: white;
        background: rgba(255,255,255,0.1);
        transform: translateX(10px);
    }

    .nav-link i {
        margin-right: 12px;
        width: 24px;
        text-align: center;
        font-size: 1.1rem;
    }

    .user-profile {
        padding: 2rem 1.5rem;
        text-align: center;
        border-bottom: 1px solid rgba(255,255,255,0.1);
        transition: all 0.3s ease;
    }

    .user-profile:hover {
        background: rgba(255,255,255,0.05);
    }

    .user-avatar {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        margin: 0 auto 1rem;
        background: rgba(255,255,255,0.1);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.3s ease;
    }

    .user-avatar:hover {
        transform: scale(1.1);
    }

    .notification-badge {
        background: #dc3545;
        color: white;
        border-radius: 50%;
        padding: 0.25rem 0.6rem;
        font-size: 0.75rem;
        transition: all 0.3s ease;
    }

    .nav-link:hover .notification-badge {
        transform: scale(1.2);
    }

    .nav-divider {
        height: 1px;
        background: rgba(255,255,255,0.1);
        margin: 1rem;
    }

    .main-content {
        margin-left: var(--sidebar-width);
        flex: 1;
        padding: 20px;
        background: #f8f9fa;
    }

    .sidebar::-webkit-scrollbar {
        width: 6px;
    }
    
    .sidebar::-webkit-scrollbar-track {
        background: rgba(255,255,255,0.1);
    }
    
    .sidebar::-webkit-scrollbar-thumb {
        background: rgba(255,255,255,0.2);
        border-radius: 3px;
    }
    
    .sidebar::-webkit-scrollbar-thumb:hover {
        background: rgba(255,255,255,0.3);
    }
</style>

<nav class="sidebar">
    <div class="user-profile">
        <div class="user-avatar">
            <i class="bi bi-person-circle text-white" style="font-size: 2.5rem;"></i>
        </div>
        <h5 class="mb-1">Dr. <?php echo $_SESSION['user']['prenom'] . ' ' . $_SESSION['user']['nom']; ?></h5>
        <span class="badge bg-light text-dark">Pharmacien</span>
    </div>

    <ul class="nav flex-column mt-4">
        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'dashboard' ? 'active' : ''; ?>" href="indexpharmacien.php">
                <div>
                    <i class="bi bi-speedometer2"></i>
                    <span>Tableau de bord</span>
                </div>
            </a>
        </li>

        <li class="nav-item">
    <a class="nav-link <?php echo in_array($current_page, ['ventes_ligne', 'ventes_comptoir']) ? 'active' : ''; ?>" 
       data-bs-toggle="collapse" 
       href="#ventesSubmenu" 
       role="button" 
       aria-expanded="false" 
       aria-controls="ventesSubmenu">
        <div>
            <i class="bi bi-cart"></i>
            <span>Ventes</span>
        </div>
        <?php if($pending_orders > 0): ?>
            <span class="notification-badge"><?php echo $pending_orders; ?></span>
        <?php endif; ?>
    </a>
    <div class="collapse <?php echo in_array($current_page, ['ventes_ligne', 'ventes_comptoir']) ? 'show' : ''; ?>" id="ventesSubmenu">
        <ul class="nav flex-column ms-3">
            <li class="nav-item">
                <a class="nav-link <?php echo $current_page === 'ventes_ligne' ? 'active' : ''; ?>" href="ventes_ligne.php">
                    <i class="bi bi-globe"></i>
                    <span>Ventes en ligne</span>
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link <?php echo $current_page === 'ventes_comptoir' ? 'active' : ''; ?>" href="ventes_comptoir.php">
                    <i class="bi bi-shop"></i>
                    <span>Ventes au comptoir</span>
                </a>
            </li>
        </ul>
    </div>
</li>

        <!--<li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'consultations' ? 'active' : ''; ?>" href="gestion_rendez_vous.php">
                <div>
                    <i class="bi bi-calendar-check"></i>
                    <span>Consultations</span>
                </div>
            </a>
        </li>-->

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'messagerie' ? 'active' : ''; ?>" href="messagerie.php">
                <div>
                    <i class="bi bi-chat"></i>
                    <span>Messagerie</span>
                </div>
                <?php if($unread_messages > 0): ?>
                    <span class="notification-badge"><?php echo $unread_messages; ?></span>
                <?php endif; ?>
            </a>
        </li>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'stocks' ? 'active' : ''; ?>" href="stocks.php">
                <div>
                    <i class="bi bi-box-seam"></i>
                    <span>Gestion des stocks</span>
                </div>
            </a>
        </li>

        <div class="nav-divider"></div>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'profil' ? 'active' : ''; ?>" href="../profil.php?role=<?php echo $_SESSION['user']['idrole']; ?>">
                <div>
                    <i class="bi bi-person-circle"></i>
                    <span>Mon Profil</span>
                </div>
            </a>
        </li>

        <li class="nav-item">
            <a class="nav-link text-danger" href="../../config/logout.php">
                <div>
                    <i class="bi bi-box-arrow-right"></i>
                    <span>Déconnexion</span>
                </div>
            </a>
        </li>
    </ul>
</nav>

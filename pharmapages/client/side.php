<?php
global $conn;
//session_name('client_session');
//session_start();
require_once '../../config/database.php';
$stmt = $conn->prepare("SELECT * FROM utilisateur WHERE id_utilisateur = ?");
$stmt->execute([$id_client]);
$client = $stmt->fetch();

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM commande WHERE id_utilisateur = ? AND statutcommande IN ('en attente', 'en cours')");
$stmt->execute([$id_client]);
$pending_orders = $stmt->fetch()['count'];

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messagerie WHERE id_utilisateur = ? AND statutmessage = 'non lu'");
$stmt->execute([$id_client]);
$unread_messages = $stmt->fetch()['count'];
?>
<style>
     :root {
        --sidebar-width: 280px;
    }
    .sidebar {
        width: var(--sidebar-width);
        background: #198754;
        min-height: 100vh;
        position: fixed;
        top: 0;
        left: 0;
        color: white;
        transition: all 0.3s ease;
        z-index: 1000;
    }
    .sidebar .nav-link {
        color: rgba(255,255,255,0.8);
        padding: 15px 20px;
        transition: all 0.2s;
        display: flex;
        align-items: center;
    }
    .sidebar .nav-link:hover, .sidebar .nav-link.active {
        color: white;
        background: rgba(255,255,255,0.1);
        transform: translateX(10px);
    }
    .sidebar .nav-link i {
        margin-right: 10px;
        width: 24px;
        text-align: center;
    }
    .user-profile {
        padding: 20px;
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
        margin: 0 auto 10px;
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
        position: absolute;
        top: 5px;
        right: 5px;
        background: #dc3545;
        color: white;
        border-radius: 50%;
        padding: 3px 8px;
        font-size: 12px;
        transition: all 0.3s ease;
    }
    .nav-item {
        position: relative;
    }
    .nav-item:hover .notification-badge {
        transform: scale(1.2);
    }
    .nav-divider {
        height: 1px;
        background: rgba(255,255,255,0.1);
        margin: 10px 20px;
    }
</style>

<nav class="sidebar">
    <div class="user-profile">
        <div class="user-avatar">
            <i class="bi bi-person-circle text-white" style="font-size: 2.5rem;"></i>
        </div>
        <h5 class="mb-1"><?php echo htmlspecialchars($client['prenom'] . ' ' . $client['nom']); ?></h5>
        <small class="d-block text-light-50">Client</small>
    </div>

    <ul class="nav flex-column mt-4">
        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'dashboard' ? 'active' : ''; ?>" href="indexclient.php">
                <i class="bi bi-house-door"></i> 
                <span>Accueil</span>
            </a>
        </li>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'commandes' ? 'active' : ''; ?>" href="historique.php">
                <i class="bi bi-cart"></i> 
                <span>Mes Commandes</span>
                <?php if($pending_orders > 0): ?>
                    <span class="notification-badge"><?php echo $pending_orders; ?></span>
                <?php endif; ?>
            </a>
        </li>

        <!--<li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'rendez-vous' ? 'active' : ''; ?>" href="mes_rendez_vous.php">
                <i class="bi bi-calendar-check"></i> 
                <span>Mes Rendez-vous</span>
            </a>
        </li>-->

        <div class="nav-divider"></div>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'messagerie' ? 'active' : ''; ?>" href="messagerie.php">
                <i class="bi bi-chat"></i> 
                <span>Messagerie</span>
                <?php if($unread_messages > 0): ?>
                    <span class="notification-badge"><?php echo $unread_messages; ?></span>
                <?php endif; ?>
            </a>
        </li>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'profil' ? 'active' : ''; ?>" href="../profil.php?role=<?php echo $_SESSION['user']['idrole']; ?>">
                <i class="bi bi-person"></i> 
                <span>Mon Profil</span>
            </a>
        </li>

        <div class="nav-divider"></div>

        <li class="nav-item mt-2">
            <a class="nav-link" href="../../config/logout.php">
                <i class="bi bi-box-arrow-right"></i> 
                <span>Déconnexion</span>
            </a>
        </li>
    </ul>
</nav>

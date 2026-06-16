<?php
// Get pending notifications and stats
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM facture WHERE statutfacture = 'non payée'");
$stmt->execute();
$factures_impayees = $stmt->fetch()['count'];

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM reapprovisionnement WHERE statut = 'en_attente'");
$stmt->execute();
$demandes_en_attente = $stmt->fetch()['count'];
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

    .badge {
        transition: all 0.3s ease;
    }

    .nav-link:hover .badge {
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
            <i class="bi bi-person-circle fs-1 text-white"></i>
        </div>
        <h5 class="mb-1"><?php echo $_SESSION['user']['prenom'] . ' ' . $_SESSION['user']['nom']; ?></h5>
        <span class="badge bg-light text-dark">Comptable</span>
    </div>

    <ul class="nav flex-column mt-4">
        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'dashboard' ? 'active' : ''; ?>" href="indexcomptable.php">
                <i class="bi bi-speedometer2"></i> Tableau de bord
            </a>
        </li>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'factures' ? 'active' : ''; ?>" href="factures.php">
                <i class="bi bi-receipt"></i> Factures
                <?php if($factures_impayees > 0): ?>
                    <span class="badge bg-warning rounded-pill ms-auto">
                        <?php echo $factures_impayees; ?>
                    </span>
                <?php endif; ?>
            </a>
        </li>
        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'rapports' ? 'active' : ''; ?>" href="rapports.php">
                <i class="bi bi-bar-chart"></i> Rapports
            </a>
        </li>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'reapprovisionnements' ? 'active' : ''; ?>" href="reapprovisionnements.php">
                <i class="bi bi-box-seam"></i> Réapprovisionnements
                <?php if($demandes_en_attente > 0): ?>
                    <span class="badge bg-warning rounded-pill ms-auto">
                        <?php echo $demandes_en_attente; ?>
                    </span>
                <?php endif; ?>
            </a>
        </li>

        <div class="nav-divider"></div>

        <li class="nav-item">
            <a class="nav-link <?php echo $current_page === 'profil' ? 'active' : ''; ?>" href="../profil.php?role=<?php echo $_SESSION['user']['idrole']; ?>">
                <i class="bi bi-person-circle"></i> Mon Profil
            </a>
        </li>

        <li class="nav-item">
            <a class="nav-link text-danger" href="../../config/logout.php">
                <i class="bi bi-box-arrow-right"></i> Déconnexion
            </a>
        </li>
    </ul>
</nav>

<?php
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2) {
    header("Location: ../../login.php");
    exit();
}

$id_pharmacien = $_SESSION['user']['id_utilisateur'];


$sql = "SELECT c.*, u.nom as client_nom, u.prenom as client_prenom, u.telephone 
        FROM consultation c
        JOIN utilisateur u ON c.id_client = u.id_utilisateur
        WHERE c.id_pharmacien = ?
        ORDER BY c.date_consultation ASC, c.heure_consultation ASC";
$stmt = $conn->prepare($sql);
$stmt->execute([$id_pharmacien]);
$consultations = $stmt->fetchAll();


if($_SERVER['REQUEST_METHOD'] === 'POST') {
    $consultation_id = $_POST['consultation_id'];
    $nouveau_statut = $_POST['statut'];
    
    $sql = "UPDATE consultation SET statut = ? WHERE id_consultation = ? AND id_pharmacien = ?";
    $stmt = $conn->prepare($sql);
    $stmt->execute([$nouveau_statut, $consultation_id, $id_pharmacien]);
    
    header('Location: gestion_rendez_vous.php');
    exit();
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gestion des Rendez-vous - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 20px;
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <h2 class="mb-4">Gestion des Rendez-vous</h2>

        <div class="card">
            <div class="card-body">
                <ul class="nav nav-tabs mb-3">
                    <li class="nav-item">
                        <a class="nav-link active" href="#aujourd'hui" data-bs-toggle="tab">Aujourd'hui</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="#avenir" data-bs-toggle="tab">À venir</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="#historique" data-bs-toggle="tab">Historique</a>
                    </li>
                </ul>

                <div class="tab-content">
                    <div class="tab-pane fade show active" id="aujourd'hui">
                        <div class="table-responsive">
                            <table class="table table-striped">
                                <thead>
                                    <tr>
                                        <th>Heure</th>
                                        <th>Client</th>
                                        <th>Téléphone</th>
                                        <th>Motif</th>
                                        <th>Statut</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach($consultations as $consultation): 
                                        if(date('Y-m-d', strtotime($consultation['date_consultation'])) === date('Y-m-d')): ?>
                                        <tr>
                                            <td><?php echo date('H:i', strtotime($consultation['heure_consultation'])); ?></td>
                                            <td><?php echo htmlspecialchars($consultation['client_nom'] . ' ' . $consultation['client_prenom']); ?></td>
                                            <td><?php echo htmlspecialchars($consultation['telephone']); ?></td>
                                            <td><?php echo htmlspecialchars($consultation['motif']); ?></td>
                                            <td>
                                                <span class="badge bg-<?php 
                                                    echo $consultation['statut'] === 'Confirmé' ? 'success' : 
                                                        ($consultation['statut'] === 'En attente' ? 'warning' : 'danger'); 
                                                ?>">
                                                    <?php echo $consultation['statut']; ?>
                                                </span>
                                            </td>
                                            <td>
                                                <form method="POST" class="d-inline">
                                                    <input type="hidden" name="consultation_id" value="<?php echo $consultation['id_consultation']; ?>">
                                                    <select name="statut" class="form-select form-select-sm d-inline-block w-auto" onchange="this.form.submit()">
                                                        <option value="En attente" <?php echo $consultation['statut'] === 'En attente' ? 'selected' : ''; ?>>En attente</option>
                                                        <option value="Confirmé" <?php echo $consultation['statut'] === 'Confirmé' ? 'selected' : ''; ?>>Confirmé</option>
                                                        <option value="Terminé" <?php echo $consultation['statut'] === 'Terminé' ? 'selected' : ''; ?>>Terminé</option>
                                                        <option value="Annulé" <?php echo $consultation['statut'] === 'Annulé' ? 'selected' : ''; ?>>Annulé</option>
                                                    </select>
                                                </form>
                                            </td>
                                        </tr>
                                    <?php endif; endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    <!-- Similar tables for "avenir" and "historique" tabs -->
                </div>
            </div>
        </div>
    </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>

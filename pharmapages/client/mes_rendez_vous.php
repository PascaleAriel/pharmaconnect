<?php
global $conn;
session_name('client_session');
session_start();
require_once '../../config/database.php';

if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    header("Location: ../../login.php");
    exit();
}

$id_client = $_SESSION['user']['id_utilisateur'];

$sql = "SELECT c.*, u.nom as pharmacien_nom, u.prenom as pharmacien_prenom 
        FROM consultation c
        JOIN utilisateur u ON c.id_pharmacien = u.id_utilisateur
        WHERE c.id_client = ?
        ORDER BY c.date_consultation DESC, c.heure_consultation DESC";
$stmt = $conn->prepare($sql);
$stmt->execute([$id_client]);
$consultations = $stmt->fetchAll();


?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mes Rendez-vous - PharmaCare</title>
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
        <h2 class="mb-4">Mes Rendez-vous</h2>

        <div class="card">
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Heure</th>
                                <th>Pharmacien</th>
                                <th>Motif</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach($consultations as $consultation): ?>
                                <tr>
                                    <td><?php echo date('d/m/Y', strtotime($consultation['date_consultation'])); ?></td>
                                    <td><?php echo date('H:i', strtotime($consultation['heure_consultation'])); ?></td>
                                    <td><?php echo htmlspecialchars($consultation['pharmacien_nom'] . ' ' . $consultation['pharmacien_prenom']); ?></td>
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
                                        <?php if($consultation['statut'] === 'En attente'): ?>
                                            <button class="btn btn-sm btn-danger" onclick="annulerRDV(<?php echo $consultation['id_consultation']; ?>)">
                                                Annuler
                                            </button>
                                        <?php endif; ?>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
function annulerRDV(id) {
    if(confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
        fetch('annuler_rdv.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'id=' + id
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                location.reload();
            }
        });
    }
}
</script>
</body>
</html>

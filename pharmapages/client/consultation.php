<?php
session_name('client_session');
session_start();
require_once '../../config/database.php';


if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
    header("Location: ../../login.php?redirect=consultation");
    exit();
}


$id_client = $_SESSION['user']['id_utilisateur'];
$stmt = $conn->prepare("SELECT * FROM utilisateur WHERE id_utilisateur = ?");
$stmt->execute([$id_client]);
$client = $stmt->fetch();


$sql = "SELECT * FROM utilisateur WHERE idrole = 2 AND statut_compte = 'Actif'";
$stmt = $conn->prepare($sql);
$stmt->execute();
$pharmaciens = $stmt->fetchAll();


if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $pharmacien_id = $_POST['pharmacien_id'];
    $date_consultation = $_POST['date_consultation'];
    $heure_consultation = $_POST['heure_consultation'];
    $motif = $_POST['motif'];

    $sql = "INSERT INTO consultation (id_pharmacien, id_client, date_consultation, heure_consultation, motif) 
            VALUES (?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    if($stmt->execute([$pharmacien_id, $id_client, $date_consultation, $heure_consultation, $motif])) {
        $success_message = "Votre rendez-vous a été programmé avec succès.";
        header('Location: mes_rendez_vous.php');
        exit();
    }
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Consultation - PharmaCare</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        body {
            min-height: 100vh;
            background-color: #f8f9fa;
        }
        .main-content {
            margin-left: var(--sidebar-width);
            padding: 20px;
        }
        .dashboard-card {
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            transition: transform 0.2s;
        }
        .dashboard-card:hover {
            transform: translateY(-5px);
        }
        .time-slot {
            cursor: pointer;
            transition: all 0.3s;
        }
        .time-slot.selected {
            background-color: #198754;
            color: white;
        }
    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <h2 class="mb-4">Prendre un rendez-vous</h2>

        <?php if(isset($success_message)): ?>
            <div class="alert alert-success">
                <?php echo $success_message; ?>
            </div>
        <?php endif; ?>

        <div class="card">
            <div class="card-body">
                <form method="POST" action="">
                    <div class="mb-3">
                        <label class="form-label">Choisir un pharmacien</label>
                        <select class="form-select" name="pharmacien_id" required>
                            <option value="">Sélectionnez un pharmacien</option>
                            <?php foreach($pharmaciens as $pharmacien): ?>
                                <option value="<?php echo $pharmacien['id_utilisateur']; ?>">
                                    <?php echo htmlspecialchars($pharmacien['nom'] . ' ' . $pharmacien['prenom']); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Date du rendez-vous</label>
                        <input type="date" class="form-control" name="date_consultation" 
                               min="<?php echo date('Y-m-d'); ?>" required>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Heure du rendez-vous</label>
                        <div class="d-flex flex-wrap gap-2">
                            <?php
                            $heures = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
                            foreach($heures as $heure):
                            ?>
                                <div class="time-slot btn btn-outline-success" 
                                     onclick="selectTimeSlot(this, '<?php echo $heure; ?>')">
                                    <?php echo $heure; ?>
                                </div>
                            <?php endforeach; ?>
                        </div>
                        <input type="hidden" name="heure_consultation" id="heure_consultation" required>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Motif de la consultation</label>
                        <textarea class="form-control" name="motif" rows="3" required></textarea>
                    </div>

                    <button type="submit" class="btn btn-success">
                        <i class="bi bi-calendar-check"></i> Confirmer le rendez-vous
                    </button>
                </form>
            </div>
        </div>
    </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
    function selectTimeSlot(element, time) {
        document.querySelectorAll('.time-slot').forEach(slot => {
            slot.classList.remove('selected');
        });
        element.classList.add('selected');
        document.getElementById('heure_consultation').value = time;
    }
</script>
</body>
</html>

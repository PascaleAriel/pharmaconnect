<?php
require_once('../../config/database.php');

//if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 4) {
//    redirectTo('../../index.php');
//    exit();
//}

// Get current system settings
$sql = "SELECT * FROM parametres_systeme";
$stmt = $conn->prepare($sql);
$stmt->execute();
$parametres = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

// Handle settings update
if(isset($_POST['action']) && $_POST['action'] == 'update') {
    try {
        foreach($_POST['parametres'] as $key => $value) {
            $sql = "UPDATE parametres_systeme SET valeur = :valeur WHERE parametre = :parametre";
            $stmt = $conn->prepare($sql);
            $stmt->execute(['valeur' => $value, 'parametre' => $key]);
        }
        $_SESSION['success'] = "Paramètres mis à jour avec succès";
    } catch(PDOException $e) {
        $_SESSION['error'] = $e->getMessage();
    }
}
?>

<div class="container-fluid px-4">
    <div class="row">
        <div class="col-md-8">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-cogs me-1"></i>
                    Paramètres généraux
                </div>
                <div class="card-body">
                    <form method="POST" id="formParametres">
                        <input type="hidden" name="action" value="update">
                        
                        <div class="mb-3">
                            <label class="form-label">Nom de la pharmacie</label>
                            <input type="text" class="form-control" name="parametres[nom_pharmacie]" value="<?php echo $parametres['nom_pharmacie'] ?? ''; ?>">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Adresse</label>
                            <textarea class="form-control" name="parametres[adresse_pharmacie]" rows="2"><?php echo $parametres['adresse_pharmacie'] ?? ''; ?></textarea>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Téléphone</label>
                            <input type="tel" class="form-control" name="parametres[telephone_pharmacie]" value="<?php echo $parametres['telephone_pharmacie'] ?? ''; ?>">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" name="parametres[email_pharmacie]" value="<?php echo $parametres['email_pharmacie'] ?? ''; ?>">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">TVA (%)</label>
                            <input type="number" step="0.1" class="form-control" name="parametres[tva]" value="<?php echo $parametres['tva'] ?? '20'; ?>">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Frais de livraison (FCFA)</label>
                            <input type="number" step="0.01" class="form-control" name="parametres[frais_livraison]" value="<?php echo $parametres['frais_livraison'] ?? '0'; ?>">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Montant minimum pour livraison gratuite (FCFA)</label>
                            <input type="number" step="0.01" class="form-control" name="parametres[seuil_livraison_gratuite]" value="<?php echo $parametres['seuil_livraison_gratuite'] ?? '50'; ?>">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Délai de livraison estimé (heures)</label>
                            <input type="number" class="form-control" name="parametres[delai_livraison]" value="<?php echo $parametres['delai_livraison'] ?? '24'; ?>">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Horaires d'ouverture</label>
                            <textarea class="form-control" name="parametres[horaires]" rows="3"><?php echo $parametres['horaires'] ?? ''; ?></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary">Enregistrer les modifications</button>
                    </form>
                </div>
            </div>
        </div>

        <div class="col-md-4">
            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-bell me-1"></i>
                    Paramètres de notification
                </div>
                <div class="card-body">
                    <form method="POST">
                        <input type="hidden" name="action" value="update_notifications">
                        
                        <div class="mb-3 form-check">
                            <input type="checkbox" class="form-check-input" name="parametres[notif_commande]" id="notifCommande" <?php echo ($parametres['notif_commande'] ?? '') == '1' ? 'checked' : ''; ?>>
                            <label class="form-check-label" for="notifCommande">Notifications de nouvelles commandes</label>
                        </div>

                        <div class="mb-3 form-check">
                            <input type="checkbox" class="form-check-input" name="parametres[notif_stock]" id="notifStock" <?php echo ($parametres['notif_stock'] ?? '') == '1' ? 'checked' : ''; ?>>
                            <label class="form-check-label" for="notifStock">Alertes de stock bas</label>
                        </div>

                        <div class="mb-3 form-check">
                            <input type="checkbox" class="form-check-input" name="parametres[notif_expiration]" id="notifExpiration" <?php echo ($parametres['notif_expiration'] ?? '') == '1' ? 'checked' : ''; ?>>
                            <label class="form-check-label" for="notifExpiration">Alertes d'expiration produits</label>
                        </div>

                        <button type="submit" class="btn btn-primary">Enregistrer</button>
                    </form>
                </div>
            </div>

            <div class="card mb-4">
                <div class="card-header">
                    <i class="fas fa-database me-1"></i>
                    Maintenance
                </div>
                <div class="card-body">
                    <button class="btn btn-warning mb-2 w-100" onclick="backupDatabase()">
                        <i class="fas fa-download me-1"></i> Sauvegarder la base de données
                    </button>
                    <button class="btn btn-danger w-100" onclick="clearCache()">
                        <i class="fas fa-broom me-1"></i> Vider le cache
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>

<script>
document.getElementById('formParametres').addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);

    fetch('parametres.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            alert('Paramètres mis à jour avec succès');
        } else {
            alert('Erreur lors de la mise à jour');
        }
    });
});

function backupDatabase() {
    if(confirm('Voulez-vous créer une sauvegarde de la base de données ?')) {
        fetch('backup.php')
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                alert('Sauvegarde créée avec succès');
            } else {
                alert('Erreur lors de la sauvegarde');
            }
        });
    }
}

function clearCache() {
    if(confirm('Voulez-vous vider le cache du système ?')) {
        fetch('clear_cache.php')
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                alert('Cache vidé avec succès');
            } else {
                alert('Erreur lors du nettoyage du cache');
            }
        });
    }
}
</script>

<?php
require_once('../../config/database.php');

$pharmacien_id = $_SESSION['user']['id_utilisateur'];

// Get all conversations with clients
$sql = "SELECT c.*, u.nom, u.prenom, u.email,
        (SELECT COUNT(*) FROM messagerie m WHERE m.id_utilisateur = c.id_client) as nb_messages,
        (SELECT datemessage FROM messagerie m WHERE m.id_utilisateur IN (c.id_client, c.id_pharmacien) 
         ORDER BY datemessage DESC LIMIT 1) as dernier_message
        FROM conversation c
        JOIN utilisateur u ON c.id_client = u.id_utilisateur
        WHERE c.id_pharmacien = ?
        ORDER BY dernier_message DESC";
$stmt = $conn->prepare($sql);
$stmt->execute([$pharmacien_id]);
$conversations = $stmt->fetchAll();
?>

<div class="container mt-4">
    <div class="card">
        <div class="card-header">
            <h5 class="card-title mb-0">Historique des Conversations</h5>
        </div>
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead>
                        <tr>
                            <th>Client</th>
                            <th>Email</th>
                            <th>Début Conversation</th>
                            <th>Dernier Message</th>
                            <th>Nombre Messages</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach($conversations as $conv): ?>
                            <tr>
                                <td><?php echo $conv['prenom'] . ' ' . $conv['nom']; ?></td>
                                <td><?php echo $conv['email']; ?></td>
                                <td><?php echo date('d/m/Y H:i', strtotime($conv['dateconversation'])); ?></td>
                                <td><?php echo date('d/m/Y H:i', strtotime($conv['dernier_message'])); ?></td>
                                <td><?php echo $conv['nb_messages']; ?></td>
                                <td>
                                    <button class="btn btn-sm btn-info" data-bs-toggle="modal" 
                                            data-bs-target="#viewConvModal<?php echo $conv['id_conversation']; ?>">
                                        <i class="fas fa-eye"></i> Voir
                                    </button>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Conversation Details Modals -->
<?php foreach($conversations as $conv): ?>
    <div class="modal fade" id="viewConvModal<?php echo $conv['id_conversation']; ?>" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Conversation avec <?php echo $conv['prenom'] . ' ' . $conv['nom']; ?></h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <?php
                    $sql = "SELECT m.*, u.nom, u.prenom 
                            FROM messagerie m
                            JOIN utilisateur u ON m.id_utilisateur = u.id_utilisateur
                            WHERE m.id_utilisateur IN (?, ?)
                            ORDER BY m.datemessage ASC";
                    $stmt = $conn->prepare($sql);
                    $stmt->execute([$conv['id_client'], $pharmacien_id]);
                    $messages = $stmt->fetchAll();
                    
                    foreach($messages as $msg):
                        $isPharmacien = $msg['id_utilisateur'] == $pharmacien_id;
                    ?>
                        <div class="message-bubble <?php echo $isPharmacien ? 'text-end' : ''; ?> mb-2">
                            <small class="text-muted"><?php echo $msg['prenom'] . ' ' . $msg['nom']; ?></small>
                            <div class="p-2 rounded <?php echo $isPharmacien ? 'bg-primary text-white' : 'bg-light'; ?>">
                                <?php echo $msg['contenumessage']; ?>
                            </div>
                            <small class="text-muted">
                                <?php echo date('d/m/Y H:i', strtotime($msg['datemessage'])); ?>
                            </small>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>
    </div>
<?php endforeach; ?>

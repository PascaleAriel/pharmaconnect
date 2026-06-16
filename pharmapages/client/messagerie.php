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

// Récupération des conversations avec le nombre de messages non lus
$sql_conversations = "SELECT c.*, 
                     u.nom as pharmacist_nom, 
                     u.prenom as pharmacist_prenom,
                     (SELECT COUNT(*) FROM messagerie m 
                      WHERE m.id_conversation = c.id_conversation 
                      AND m.id_utilisateur != ? 
                      AND m.statutmessage = 'non lu') as unread_count,
                     (SELECT MAX(m.datemessage) FROM messagerie m 
                      WHERE m.id_conversation = c.id_conversation) as last_message_date
                     FROM conversation c
                     LEFT JOIN utilisateur u ON c.id_pharmacien = u.id_utilisateur
                     WHERE c.id_client = ?
                     ORDER BY last_message_date DESC";
$stmt = $conn->prepare($sql_conversations);
$stmt->execute([$id_client, $id_client]);
$conversations = $stmt->fetchAll();

// Récupération des pharmaciens actifs
$sql_pharmacists = "SELECT id_utilisateur, nom, prenom 
                   FROM utilisateur 
                   WHERE idrole = 2 AND statut_compte = 'Actif'";
$stmt = $conn->prepare($sql_pharmacists);
$stmt->execute();
$pharmacists = $stmt->fetchAll();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Messagerie - PharmaCare</title>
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
        .messages-container {
            height: calc(100vh - 300px);
            overflow-y: auto;
        }
        .message {
            max-width: 80%;
            margin-bottom: 1rem;
            padding: 10px 15px;
            border-radius: 15px;
        }
        .message-sent {
            margin-left: auto;
            background-color: #198754;
            color: white;
            border-radius: 15px 15px 0 15px;
        }
        .message-received {
            margin-right: auto;
            background-color: #f8f9fa;
            border-radius: 15px 15px 15px 0;
        }
        .conversation-item {
            cursor: pointer;
            transition: all 0.2s;
        }
        .conversation-item:hover {
            background-color: rgba(255,255,255,0.1);
        }
        .conversation-item.active {
            background-color: rgba(255,255,255,0.2);
        }
        .typing-indicator {
            display: none;
            font-style: italic;
            color: #6c757d;
            margin-bottom: 10px;
        }
        .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: #6c757d;
        }
        .empty-state i {
            font-size: 3rem;
            margin-bottom: 1rem;
        }
        .message-status {
    font-size: 0.8rem;
    margin-left: 5px;
}
.bi-check-all {
    color: #8de5ff; /* Bleu clair pour les messages lus */
}
.bi-check {
    color: #ffffff80; /* Blanc semi-transparent pour les messages envoyés mais non lus */
}

    </style>
</head>
<body>

<?php include 'side.php'; ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="row">
            <!-- Liste des conversations -->
            <div class="col-md-4">
                <div class="card shadow-sm">
                    <div class="card-header bg-white d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">Conversations</h5>
                        <button class="btn btn-success btn-sm" data-bs-toggle="modal" data-bs-target="#newMessageModal">
                            <i class="bi bi-plus-lg"></i> Nouveau message
                        </button>
                    </div>
                    <div class="card-body p-0">
                        <div class="list-group list-group-flush" id="conversationsList">
                            <?php if(empty($conversations)): ?>
                                <div class="p-4 text-center text-muted">
                                    <i class="bi bi-chat-dots mb-2" style="font-size: 2rem;"></i>
                                    <p>Aucune conversation pour le moment</p>
                                </div>
                            <?php else: ?>
                                <?php foreach($conversations as $conv): ?>
                                    <div class="list-group-item conversation-item" data-conversation="<?= $conv['id_conversation'] ?>">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <div>
                                                <h6 class="mb-1">
                                                    <?php if($conv['pharmacist_nom']): ?>
                                                        Dr. <?= htmlspecialchars($conv['pharmacist_nom'] . ' ' . $conv['pharmacist_prenom']) ?>
                                                    <?php else: ?>
                                                        Pharmacien
                                                    <?php endif; ?>
                                                </h6>
                                                <small class="text-muted">
                                                    <?= date('d/m/Y H:i', strtotime($conv['dateconversation'])) ?>
                                                </small>
                                            </div>
                                            <?php if($conv['unread_count'] > 0): ?>
                                                <span class="badge bg-success rounded-pill">
                                                    <?= $conv['unread_count'] ?>
                                                </span>
                                            <?php endif; ?>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Zone des messages -->
            <div class="col-md-8">
                <div class="card shadow-sm">
                    <div class="card-header bg-white">
                        <h5 class="mb-0" id="conversationTitle">Sélectionnez une conversation</h5>
                    </div>
                    <div class="card-body messages-container" id="messagesContainer">
                        <div class="empty-state" id="noConversationMessage">
                            <i class="bi bi-chat-dots"></i>
                            <p>Sélectionnez une conversation pour afficher les messages</p>
                        </div>
                    </div>
                    <div class="typing-indicator" id="typingIndicator">
                        <i class="bi bi-three-dots"></i> En train d'écrire...
                    </div>
                    <div class="card-footer bg-white" id="messageForm" style="display: none;">
                        <form id="sendMessageForm" class="d-flex gap-2">
                            <input type="hidden" id="currentConversation">
                            <input type="text" class="form-control" id="messageContent" 
                                   placeholder="Écrivez votre message...">
                            <button type="submit" class="btn btn-success">
                                <i class="bi bi-send"></i>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</main>

<!-- Modal nouveau message -->
<div class="modal fade" id="newMessageModal" tabindex="-1">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Nouveau message</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="newConversationForm">
                <div class="modal-body">
                    <div class="mb-3">
                        <label class="form-label">Pharmacien</label>
                        <select class="form-select" id="pharmacistSelect" required>
                            <option value="">Choisir un pharmacien</option>
                            <?php foreach($pharmacists as $pharmacist): ?>
                                <option value="<?= $pharmacist['id_utilisateur'] ?>">
                                    Dr. <?= htmlspecialchars($pharmacist['nom'] . ' ' . $pharmacist['prenom']) ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Message</label>
                        <textarea class="form-control" id="newMessageContent" rows="3" required></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                    <button type="submit" class="btn btn-success">Envoyer</button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Toast notifications -->
<div class="toast-container position-fixed bottom-0 end-0 p-3">
<div id="notificationToast" class="toast align-items-center text-white bg-success border-0" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
            <div class="toast-body" id="toastMessage">
                Message envoyé avec succès.
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
<script>
let currentConversation = null;
let messagesPollingInterval = null;

// Fonction pour charger les messages d'une conversation
function loadMessages(conversationId) {
    currentConversation = conversationId;
    
    // Mettre à jour le titre de la conversation
    const conversationItem = document.querySelector(`.conversation-item[data-conversation="${conversationId}"]`);
    if (conversationItem) {
        document.getElementById('conversationTitle').textContent = conversationItem.querySelector('h6').textContent;
    }
    
    // Charger les messages
    fetch(`get_messages.php?conversation=${conversationId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const messagesHtml = data.messages.map(msg => {
    const isOwn = msg.id_utilisateur == <?= $id_client ?>;
    return `
        <div class="message ${isOwn ? 'message-sent' : 'message-received'}">
            ${msg.contenumessage}
            <div class="d-flex justify-content-between align-items-center mt-1">
                <small class="${isOwn ? 'text-white-50' : 'text-muted'}">
                    ${new Date(msg.datemessage).toLocaleString()}
                </small>
                ${isOwn ? `
                <small class="${isOwn ? 'text-white-50' : 'text-muted'} message-status">
                    ${msg.statutmessage === 'lu' ? 
                        '<i class="bi bi-check-all" title="Lu"></i>' : 
                        '<i class="bi bi-check" title="Envoyé"></i>'}
                </small>` : ''}
            </div>
        </div>
    `;
}).join('');
                
                document.getElementById('messagesContainer').innerHTML = messagesHtml || '<div class="empty-state"><i class="bi bi-chat"></i><p>Aucun message dans cette conversation</p></div>';
                document.getElementById('messageForm').style.display = 'block';
                document.getElementById('currentConversation').value = conversationId;
                document.getElementById('noConversationMessage').style.display = 'none';
                
                // Scroll to bottom
                const container = document.getElementById('messagesContainer');
                container.scrollTop = container.scrollHeight;
                
                // Mettre à jour le statut des messages
                updateMessageStatus(conversationId);
                
                // Démarrer le polling pour les nouveaux messages
                startMessagesPolling(conversationId);
            }
        });
}

// Fonction pour mettre à jour le statut des messages
function updateMessageStatus(conversationId) {
    fetch('update_message_status.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `conversation_id=${conversationId}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Supprimer le badge de messages non lus
            const badge = document.querySelector(`.conversation-item[data-conversation="${conversationId}"] .badge`);
            if (badge) {
                badge.remove();
            }
        }
    });
}

// Fonction pour démarrer le polling des nouveaux messages
function startMessagesPolling(conversationId) {
    // Arrêter le polling précédent s'il existe
    if (messagesPollingInterval) {
        clearInterval(messagesPollingInterval);
    }
    
    // Démarrer un nouveau polling
    messagesPollingInterval = setInterval(() => {
        if (currentConversation === conversationId) {
            fetch(`get_messages.php?conversation=${conversationId}`)
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        const currentMessages = document.querySelectorAll('#messagesContainer .message').length;
                        if (data.messages.length > currentMessages) {
                            // Il y a de nouveaux messages, recharger
                            loadMessages(conversationId);
                        } else {
                            // Mettre à jour les indicateurs de statut
                            updateMessageStatusIndicators();
                        }
                    }
                });
        }
    }, 5000); // Vérifier toutes les 5 secondes
}


// Gestion de l'envoi de message
document.getElementById('sendMessageForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const content = document.getElementById('messageContent').value;
    if (!content.trim()) return;

    const formData = new FormData();
    formData.append('conversation_id', currentConversation);
    formData.append('content', content);

    // Afficher l'indicateur de frappe
    document.getElementById('typingIndicator').style.display = 'block';

    fetch('send_message.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        // Cacher l'indicateur de frappe
        document.getElementById('typingIndicator').style.display = 'none';
        
        if (data.success) {
            document.getElementById('messageContent').value = '';
            loadMessages(currentConversation);
            showToast('Message envoyé avec succès');
            
            // Mettre à jour les indicateurs de statut après un court délai
            setTimeout(updateMessageStatusIndicators, 1000);
        } else {
            showToast('Erreur lors de l\'envoi du message', 'danger');
        }
    });
});

// Gestion de la création d'une nouvelle conversation
document.getElementById('newConversationForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const pharmacistId = document.getElementById('pharmacistSelect').value;
    const content = document.getElementById('newMessageContent').value;

    if (!pharmacistId || !content.trim()) {
        showToast('Veuillez remplir tous les champs', 'warning');
        return;
    }

    const formData = new FormData();
    formData.append('pharmacist_id', pharmacistId);
    formData.append('content', content);

    fetch('start_conversation.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Fermer le modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('newMessageModal'));
            modal.hide();
            
            // Réinitialiser le formulaire
            document.getElementById('newConversationForm').reset();
            
            // Recharger la page pour afficher la nouvelle conversation
            showToast('Conversation créée avec succès');
            setTimeout(() => {
                location.reload();
            }, 1500);
        } else {
            showToast('Erreur lors de la création de la conversation', 'danger');
        }
    });
});

// Gestion des clics sur les conversations
document.querySelectorAll('.conversation-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.conversation-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        loadMessages(this.dataset.conversation);
    });
});

// Fonction pour afficher un toast
function showToast(message, type = 'success') {
    const toast = document.getElementById('notificationToast');
    toast.classList.remove('bg-success', 'bg-danger', 'bg-warning');
    toast.classList.add(`bg-${type}`);
    
    document.getElementById('toastMessage').textContent = message;
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
}

// Charger automatiquement la première conversation s'il y en a une
document.addEventListener('DOMContentLoaded', function() {
    const firstConversation = document.querySelector('.conversation-item');
    if (firstConversation) {
        firstConversation.classList.add('active');
        loadMessages(firstConversation.dataset.conversation);
    }
});
// Fonction pour mettre à jour les indicateurs de statut des messages
function updateMessageStatusIndicators() {
    if (!currentConversation) return;
    
    fetch(`get_messages.php?conversation=${currentConversation}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Mettre à jour les indicateurs de statut pour les messages envoyés par l'utilisateur
                const messageElements = document.querySelectorAll('.message-sent');
                const messages = data.messages.filter(msg => msg.id_utilisateur == <?= $id_client ?>);
                
                messageElements.forEach((element, index) => {
                    if (index < messages.length) {
                        const statusElement = element.querySelector('.message-status');
                        if (statusElement) {
                            statusElement.innerHTML = messages[index].statutmessage === 'lu' ? 
                                '<i class="bi bi-check-all" title="Lu"></i>' : 
                                '<i class="bi bi-check" title="Envoyé"></i>';
                        }
                    }
                });
            }
        });
}

</script>
</body>
</html>

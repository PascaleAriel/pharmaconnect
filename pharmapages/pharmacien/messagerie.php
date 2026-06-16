<?php
session_name('pharma_session');
session_start();
require_once '../../config/database.php';

// Vérification authentification pharmacien
if(!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 2) {
    header("Location: ../../login.php");
    exit();
}

$id_pharmacien = $_SESSION['user']['id_utilisateur'];

// Récupération du nombre de notifications
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM commande WHERE statutcommande = 'en attente'");
$stmt->execute();
$pending_orders = $stmt->fetch()['count'];

$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messagerie m 
                       JOIN conversation c ON m.id_conversation = c.id_conversation 
                       WHERE (c.id_pharmacien = ? OR c.id_pharmacien IS NULL) 
                       AND m.statutmessage = 'non lu' 
                       AND m.id_utilisateur != ?");
$stmt->execute([$id_pharmacien, $id_pharmacien]);
$unread_messages = $stmt->fetch()['count'];

// Récupération des conversations
$sql_conversations = "SELECT c.*, 
                     u.nom as client_nom, 
                     u.prenom as client_prenom,
                     u.photo_profil as client_photo,
                     (SELECT COUNT(*) FROM messagerie m 
                      WHERE m.id_conversation = c.id_conversation 
                      AND m.id_utilisateur != ? 
                      AND m.statutmessage = 'non lu') as unread_count,
                     (SELECT MAX(datemessage) FROM messagerie 
                      WHERE id_conversation = c.id_conversation) as last_message_date,
                     (SELECT contenumessage FROM messagerie 
                      WHERE id_conversation = c.id_conversation 
                      ORDER BY datemessage DESC LIMIT 1) as last_message
                     FROM conversation c
                     JOIN utilisateur u ON c.id_client = u.id_utilisateur
                     WHERE c.id_pharmacien = ? OR c.id_pharmacien IS NULL
                     ORDER BY last_message_date DESC";
$stmt = $conn->prepare($sql_conversations);
$stmt->execute([$id_pharmacien, $id_pharmacien]);
$conversations = $stmt->fetchAll();

// Récupération des informations du pharmacien
$stmt = $conn->prepare("SELECT * FROM utilisateur WHERE id_utilisateur = ?");
$stmt->execute([$id_pharmacien]);
$pharmacien = $stmt->fetch();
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
            padding: 15px;
            background-color: #f8f9fa;
            border-radius: 0.25rem;
        }
        .message {
            max-width: 80%;
            margin-bottom: 1rem;
            padding: 10px 15px;
            border-radius: 15px;
            position: relative;
        }
        .message-sent {
            margin-left: auto;
            background-color: #198754;
            color: white;
            border-radius: 15px 15px 0 15px;
        }
        .message-received {
            margin-right: auto;
            background-color: #f1f1f1;
            border-radius: 15px 15px 15px 0;
        }
        .conversation-item {
            cursor: pointer;
            transition: all 0.2s;
            border-left: 3px solid transparent;
        }
        .conversation-item:hover {
            background-color: rgba(25, 135, 84, 0.1);
        }
        .conversation-item.active {
            background-color: rgba(25, 135, 84, 0.2);
            border-left: 3px solid #198754;
        }
        .conversation-item.unread {
            background-color: rgba(25, 135, 84, 0.05);
        }
        .user-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            object-fit: cover;
            background-color: #e9ecef;
        }
        .message-time {
            font-size: 0.75rem;
            color: rgba(255,255,255,0.8);
            margin-top: 5px;
        }
        .message-received .message-time {
            color: #6c757d;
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
        .typing-indicator {
            display: none;
            padding: 10px;
            background-color: #f1f1f1;
            border-radius: 15px;
            margin-bottom: 10px;
            width: fit-content;
        }
        .typing-indicator span {
            height: 8px;
            width: 8px;
            float: left;
            margin: 0 1px;
            background-color: #9E9EA1;
            display: block;
            border-radius: 50%;
            opacity: 0.4;
        }
        .typing-indicator span:nth-of-type(1) {
            animation: 1s blink infinite 0.3333s;
        }
        .typing-indicator span:nth-of-type(2) {
            animation: 1s blink infinite 0.6666s;
        }
        .typing-indicator span:nth-of-type(3) {
            animation: 1s blink infinite 0.9999s;
        }
        @keyframes blink {
            50% {
                opacity: 1;
            }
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
            font-size: 4rem;
            margin-bottom: 1rem;
            color: #dee2e6;
        }
        #messageForm {
            background-color: white;
            padding: 15px;
            border-top: 1px solid #dee2e6;
        }
        .message-input {
            border-radius: 20px;
            padding-right: 60px;
        }
        .send-button {
            position: absolute;
            right: 10px;
            top: 5px;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .conversation-header {
            padding: 15px;
            border-bottom: 1px solid #dee2e6;
            background-color: white;
        }
        .search-box {
            margin-bottom: 15px;
        }
        .no-conversations {
            padding: 20px;
            text-align: center;
            color: #6c757d;
        }
        .last-message {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 150px;
            font-size: 0.8rem;
            color: #6c757d;
        }
    </style>
</head>
<body>

<?php include('side.php'); ?>

<main class="main-content">
    <div class="container-fluid">
        <div class="row">
            <!-- Liste des conversations -->
            <div class="col-md-4">
                <div class="card shadow-sm h-100">
                    <div class="card-header bg-white d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">Conversations</h5>
                        <span class="badge bg-success rounded-pill" id="totalUnread">
                            <?= $unread_messages ?>
                        </span>
                    </div>
                    <div class="search-box px-3 pt-3">
                        <input type="text" class="form-control" id="searchConversation" placeholder="Rechercher une conversation...">
                    </div>
                    <div class="card-body p-0" style="overflow-y: auto;">
                        <div class="list-group list-group-flush" id="conversationsList">
                            <?php if(count($conversations) > 0): ?>
                                <?php foreach($conversations as $conv): ?>
                                    <div class="list-group-item conversation-item <?= $conv['unread_count'] > 0 ? 'unread' : '' ?>" 
                                         data-conversation="<?= $conv['id_conversation'] ?>"
                                         data-client-name="<?= htmlspecialchars($conv['client_nom'] . ' ' . $conv['client_prenom']) ?>">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <div class="d-flex align-items-center">
                                                <?php if(!empty($conv['client_photo'])): ?>
                                                    <img src="../../<?= $conv['client_photo'] ?>" alt="Avatar" class="user-avatar me-3">
                                                <?php else: ?>
                                                    <div class="user-avatar me-3 d-flex align-items-center justify-content-center bg-secondary text-white">
                                                        <?= strtoupper(substr($conv['client_prenom'], 0, 1)) ?>
                                                    </div>
                                                <?php endif; ?>
                                                <div>
                                                    <h6 class="mb-1">
                                                        <?= htmlspecialchars($conv['client_nom'] . ' ' . $conv['client_prenom']) ?>
                                                    </h6>
                                                    <div class="d-flex align-items-center">
                                                        <small class="text-muted me-2">
                                                            <?= date('d/m/Y H:i', strtotime($conv['last_message_date'] ?? $conv['dateconversation'])) ?>
                                                        </small>
                                                        <?php if(!empty($conv['last_message'])): ?>
                                                            <span class="last-message"><?= htmlspecialchars($conv['last_message']) ?></span>
                                                        <?php endif; ?>
                                                    </div>
                                                </div>
                                            </div>
                                            <?php if($conv['unread_count'] > 0): ?>
                                                <span class="badge bg-success rounded-pill">
                                                    <?= $conv['unread_count'] ?>
                                                </span>
                                            <?php endif; ?>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            <?php else: ?>
                                <div class="no-conversations">
                                    <i class="bi bi-chat-dots"></i>
                                    <p>Aucune conversation</p>
                                </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Affichage des messages -->
            <div class="col-md-8">
                <div class="card shadow-sm h-100">
                    <div class="conversation-header d-flex align-items-center" id="conversationHeader">
                        <h5 class="mb-0" id="conversationTitle">Sélectionnez une conversation</h5>
                    </div>
                    <div class="messages-container" id="messagesContainer">
                        <div class="empty-state" id="noConversationMessage">
                            <i class="bi bi-chat-dots"></i>
                            <p>Sélectionnez une conversation pour afficher les messages</p>
                        </div>
                    </div>
                    <div class="typing-indicator" id="typingIndicator">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                    <div id="messageForm" style="display: none;">
                        <form id="sendMessageForm" class="position-relative">
                            <input type="hidden" id="currentConversation">
                            <input type="text" class="form-control message-input" id="messageContent" 
                                   placeholder="Écrivez votre message...">
                            <button type="submit" class="btn btn-success send-button">
                                <i class="bi bi-send"></i>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</main>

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
let lastMessageId = 0;
let isTyping = false;
let typingTimeout;
let messagesPollingInterval = null;

// Fonction pour formater la date
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Si c'est aujourd'hui
    if (date.toDateString() === now.toDateString()) {
        return `Aujourd'hui à ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    }
    // Si c'est hier
    else if (date.toDateString() === yesterday.toDateString()) {
        return `Hier à ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    }
    // Sinon
    else {
        return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth()+1).toString().padStart(2, '0')}/${date.getFullYear()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    }
}

// Chargement des messages d'une conversation
function loadMessages(conversationId, clientName) {
    currentConversation = conversationId;
    document.getElementById('conversationTitle').textContent = clientName;
    document.getElementById('noConversationMessage').style.display = 'none';
    document.getElementById('messageForm').style.display = 'block';
    document.getElementById('currentConversation').value = conversationId;
    
    // Afficher un indicateur de chargement
    document.getElementById('messagesContainer').innerHTML = `
        <div class="d-flex justify-content-center my-5">
            <div class="spinner-border text-success" role="status">
                <span class="visually-hidden">Chargement...</span>
            </div>
        </div>
    `;
    
    fetch(`get_messages.php?conversation=${conversationId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                renderMessages(data.messages);
                
                // Mettre à jour le statut de la conversation dans la liste
                const conversationItem = document.querySelector(`.conversation-item[data-conversation="${conversationId}"]`);
                if (conversationItem) {
                    conversationItem.classList.remove('unread');
                    const badge = conversationItem.querySelector('.badge');
                    if (badge) badge.remove();
                }
                
                // Mettre à jour le compteur total de messages non lus
                updateUnreadCount();
                
                // Démarrer le polling pour les nouveaux messages
                startMessagesPolling(conversationId);
            } else {
                document.getElementById('messagesContainer').innerHTML = `
                    <div class="alert alert-danger m-3">
                        Erreur lors du chargement des messages: ${data.message || 'Erreur inconnue'}
                    </div>
                `;
            }
        })
        .catch(error => {
            document.getElementById('messagesContainer').innerHTML = `
                <div class="alert alert-danger m-3">
                    Erreur de connexion: ${error.message}
                </div>
            `;
        });
}

// Rendu des messages
function renderMessages(messages) {
    if (messages.length === 0) {
        document.getElementById('messagesContainer').innerHTML = `
            <div class="empty-state">
                <i class="bi bi-chat"></i>
                <p>Aucun message dans cette conversation</p>
                <small class="text-muted">Envoyez le premier message!</small>
            </div>
        `;
        return;
    }
    
    let messagesHtml = '';
    let lastDate = null;
    
    messages.forEach((msg, index) => {
        // Vérifier si on doit afficher un séparateur de date
        const messageDate = new Date(msg.datemessage).toDateString();
        if (lastDate !== messageDate) {
            messagesHtml += `
                <div class="text-center my-3">
                    <span class="badge bg-light text-dark px-3 py-2">
                        ${formatDate(msg.datemessage).split(' ')[0]}
                    </span>
                </div>
            `;
            lastDate = messageDate;
        }
        
        const isOwn = msg.id_utilisateur == <?= $id_pharmacien ?>;
        const senderName = isOwn ? 'Vous' : `${msg.prenom} ${msg.nom}`;
        
        messagesHtml += `
            <div class="message ${isOwn ? 'message-sent' : 'message-received'}">
                <div class="message-sender">
                    <small>${senderName}</small>
                </div>
                <div class="message-content">
                    ${msg.contenumessage}
                </div>
                <div class="d-flex justify-content-between align-items-center mt-1">
                    <small class="${isOwn ? 'text-white-50' : 'text-muted'}">
                        ${formatDate(msg.datemessage).split(' ')[1]}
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
        
        // Mettre à jour le dernier ID de message
        if (parseInt(msg.id_message) > lastMessageId) {
            lastMessageId = parseInt(msg.id_message);
        }
    });
    
    document.getElementById('messagesContainer').innerHTML = messagesHtml;
    
    // Scroll vers le bas
    const container = document.getElementById('messagesContainer');
    container.scrollTop = container.scrollHeight;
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
                        // Vérifier s'il y a de nouveaux messages
                        const newMessages = data.messages.filter(msg => parseInt(msg.id_message) > lastMessageId);
                        if (newMessages.length > 0) {
                            renderMessages(data.messages);
                        } else {
                            // Mettre à jour les indicateurs de statut
                            updateMessageStatusIndicators(data.messages);
                        }
                    }
                });
        }
    }, 5000); // Vérifier toutes les 5 secondes
}

// Fonction pour mettre à jour les indicateurs de statut des messages
function updateMessageStatusIndicators(messages) {
    if (!messages) return;
    
    // Filtrer les messages envoyés par le pharmacien
    const ownMessages = messages.filter(msg => msg.id_utilisateur == <?= $id_pharmacien ?>);
    
    // Mettre à jour les indicateurs de statut
    const messageElements = document.querySelectorAll('.message-sent');
    
    messageElements.forEach((element, index) => {
        if (index < ownMessages.length) {
            const statusElement = element.querySelector('.message-status');
            if (statusElement) {
                statusElement.innerHTML = ownMessages[index].statutmessage === 'lu' ? 
                    '<i class="bi bi-check-all" title="Lu"></i>' : 
                    '<i class="bi bi-check" title="Envoyé"></i>';
            }
        }
    });
}

// Envoi d'un message
document.getElementById('sendMessageForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const content = document.getElementById('messageContent').value;
    if (!content.trim()) return;

    // Désactiver le bouton d'envoi pendant la requête
    const submitButton = this.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    const formData = new FormData();
    formData.append('conversation_id', currentConversation);
    formData.append('content', content);

    fetch('send_message.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('messageContent').value = '';
            loadMessages(currentConversation, document.getElementById('conversationTitle').textContent);
            showToast('Message envoyé avec succès');
        } else {
            showToast('Erreur lors de l\'envoi du message: ' + (data.message || 'Erreur inconnue'), 'danger');
        }
        submitButton.disabled = false;
    })
    .catch(error => {
        showToast('Erreur de connexion: ' + error.message, 'danger');
        submitButton.disabled = false;
    });
});

// Recherche de conversations
document.getElementById('searchConversation').addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase();
    document.querySelectorAll('.conversation-item').forEach(item => {
        const clientName = item.getAttribute('data-client-name').toLowerCase();
        if (clientName.includes(searchTerm)) {
            item.style.display = '';
        } else {
            item.style.display = 'none';
        }
    });
});

// Écouteurs d'événements pour la sélection des conversations
document.querySelectorAll('.conversation-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.conversation-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        const conversationId = this.dataset.conversation;
        const clientName = this.dataset.clientName;
        loadMessages(conversationId, clientName);
    });
});

// Mise à jour du compteur de messages non lus
function updateUnreadCount() {
    let totalUnread = 0;
    document.querySelectorAll('.conversation-item .badge').forEach(badge => {
        totalUnread += parseInt(badge.textContent);
    });
    
    const totalUnreadElement = document.getElementById('totalUnread');
    if (totalUnread > 0) {
        totalUnreadElement.textContent = totalUnread;
        totalUnreadElement.style.display = '';
    } else {
        totalUnreadElement.style.display = 'none';
    }
}

// Gestion de l'indicateur de frappe
document.getElementById('messageContent').addEventListener('input', function() {
    if (!isTyping && this.value.trim() !== '') {
        isTyping = true;
        // Ici, vous pourriez envoyer un signal au serveur pour indiquer que l'utilisateur est en train d'écrire
    }
    
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        isTyping = false;
        // Ici, vous pourriez envoyer un signal au serveur pour indiquer que l'utilisateur a arrêté d'écrire
    }, 1000);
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

// Sélectionner automatiquement la première conversation s'il y en a
window.addEventListener('DOMContentLoaded', function() {
    const firstConversation = document.querySelector('.conversation-item');
    if (firstConversation) {
        firstConversation.classList.add('active');
        const conversationId = firstConversation.dataset.conversation;
        const clientName = firstConversation.dataset.clientName;
        loadMessages(conversationId, clientName);
    }
});
</script>
</body>
</html>

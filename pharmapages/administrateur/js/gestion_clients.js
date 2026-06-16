document.addEventListener('DOMContentLoaded', function() {
    // Gestion du formulaire d'ajout
    const formAjoutClient = document.getElementById('formAjoutClient');
    if(formAjoutClient) {
        formAjoutClient.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            formData.append('action', 'ajouter');

            fetch('api/client_operations.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if(data.success) {
                    alert(data.message);
                    location.reload();
                } else {
                    alert(data.message);
                }
            });
        });
    }
});

function voirClient(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('api/client_operations.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            // Afficher les détails dans un modal
            const client = data.data;
            const modalContent = `
                <div class="modal-header">
                    <h5 class="modal-title">Détails du client</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <p><strong>Nom:</strong> ${client.nom}</p>
                    <p><strong>Prénom:</strong> ${client.prenom}</p>
                    <p><strong>Email:</strong> ${client.email}</p>
                    <p><strong>Téléphone:</strong> ${client.telephone}</p>
                    <p><strong>Adresse:</strong> ${client.adresse}</p>
                    <p><strong>Date d'inscription:</strong> ${client.datecreation}</p>
                </div>
            `;
            
            const detailsModal = new bootstrap.Modal(document.getElementById('detailsClientModal'));
            document.querySelector('#detailsClientModal .modal-content').innerHTML = modalContent;
            detailsModal.show();
        }
    });
}

function modifierClient(id) {
    const formData = new FormData();
    formData.append('action', 'details');
    formData.append('id', id);

    fetch('api/client_operations.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            // Pré-remplir le formulaire de modification
            const client = data.data;
            document.getElementById('modifId').value = client.id_utilisateur;
            document.getElementById('modifNom').value = client.nom;
            document.getElementById('modifPrenom').value = client.prenom;
            document.getElementById('modifEmail').value = client.email;
            document.getElementById('modifTelephone').value = client.telephone;
            document.getElementById('modifAdresse').value = client.adresse;
            
            const modifModal = new bootstrap.Modal(document.getElementById('modifierClientModal'));
            modifModal.show();
        }
    });
}

function supprimerClient(id) {
    if(confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
        const formData = new FormData();
        formData.append('action', 'supprimer');
        formData.append('id', id);

        fetch('api/client_operations.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if(data.success) {
                alert(data.message);
                location.reload();
            } else {
                alert(data.message);
            }
        });
    }
}

// Gestionnaire pour le formulaire de modification
document.getElementById('formModifClient').addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    formData.append('action', 'modifier');

    fetch('api/client_operations.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            alert(data.message);
            location.reload();
        } else {
            alert(data.message);
        }
    });
});

// Fonction pour activer/désactiver un client
function changerStatutClient(id, nouveauStatut) {
    const formData = new FormData();
    formData.append('action', 'changerStatut');
    formData.append('id', id);
    formData.append('statut', nouveauStatut);

    fetch('api/client_operations.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.success) {
            location.reload();
        }
    });
}

// Fonction pour exporter la liste des clients
function exporterClients() {
    window.location.href = 'api/export_clients.php';
}

// Fonction de recherche en temps réel
document.getElementById('searchClient').addEventListener('keyup', function() {
    const searchValue = this.value.toLowerCase();
    const tableRows = document.querySelectorAll('table tbody tr');
    
    tableRows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchValue) ? '' : 'none';
    });
});

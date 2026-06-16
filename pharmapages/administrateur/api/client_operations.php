<?php
require_once('../../../config/database.php');
session_start();

if (!isset($_SESSION['user']) || $_SESSION['user']['idrole'] != 1) {
    http_response_code(403);
    exit('Accès non autorisé');
}

$response = ['success' => false, 'message' => ''];

switch ($_POST['action']) {
    case 'ajouter':
        try {
            $sql = "INSERT INTO utilisateur (nom, prenom, email, telephone, adresse, idrole, motdepasse) 
                    VALUES (:nom, :prenom, :email, :telephone, :adresse, 4, :motdepasse)";
            $stmt = $conn->prepare($sql);
            $motdepasse = password_hash($_POST['motdepasse'], PASSWORD_DEFAULT);
            
            $stmt->execute([
                'nom' => $_POST['nom'],
                'prenom' => $_POST['prenom'],
                'email' => $_POST['email'],
                'telephone' => $_POST['telephone'],
                'adresse' => $_POST['adresse'],
                'motdepasse' => $motdepasse
            ]);
            
            $response['success'] = true;
            $response['message'] = 'Client ajouté avec succès';
        } catch(PDOException $e) {
            $response['message'] = 'Erreur lors de l\'ajout: ' . $e->getMessage();
        }
        break;

    case 'modifier':
        try {
            $sql = "UPDATE utilisateur SET 
                    nom = :nom,
                    prenom = :prenom,
                    email = :email,
                    telephone = :telephone,
                    adresse = :adresse,
                    statut_compte = :statut
                    WHERE id_utilisateur = :id";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([
                'nom' => $_POST['nom'],
                'prenom' => $_POST['prenom'],
                'email' => $_POST['email'],
                'telephone' => $_POST['telephone'],
                'adresse' => $_POST['adresse'],
                'statut' => $_POST['statut'],
                'id' => $_POST['id']
            ]);
            
            $response['success'] = true;
            $response['message'] = 'Client modifié avec succès';
        } catch(PDOException $e) {
            $response['message'] = 'Erreur lors de la modification: ' . $e->getMessage();
        }
        break;
      case 'supprimer':
          try {
              $sql = "DELETE FROM utilisateur WHERE id_utilisateur = :id AND idrole = 4";
              $stmt = $conn->prepare($sql);
              $stmt->execute(['id' => $_POST['id']]);
            
              $response['success'] = true;
              $response['message'] = 'Client supprimé avec succès';
          } catch(PDOException $e) {
              $response['message'] = 'Erreur lors de la suppression: ' . $e->getMessage();
          }
          break;

      case 'details':
          try {
              $sql = "SELECT * FROM utilisateur WHERE id_utilisateur = :id AND idrole = 4";
              $stmt = $conn->prepare($sql);
              $stmt->execute(['id' => $_POST['id']]);
              $client = $stmt->fetch(PDO::FETCH_ASSOC);
            
              $response['success'] = true;
              $response['data'] = $client;
          } catch(PDOException $e) {
              $response['message'] = 'Erreur lors de la récupération: ' . $e->getMessage();
          }
          break;

      // Ajout de la gestion du tri
      case 'trier':
          $colonne = $_POST['colonne'];
          $ordre = $_POST['ordre'];
          $colonnesValides = ['nom', 'prenom', 'email', 'datecreation'];
        
          if(in_array($colonne, $colonnesValides)) {
              $sql = "SELECT * FROM utilisateur WHERE idrole = 4 ORDER BY $colonne $ordre";
              $stmt = $conn->prepare($sql);
              $stmt->execute();
              $clients = $stmt->fetchAll();
            
              $response['success'] = true;
              $response['data'] = $clients;
          }
          break;

      // Ajout de la pagination
      case 'paginer':
          $page = $_POST['page'];
          $limite = 10;
          $offset = ($page - 1) * $limite;
        
          $sql = "SELECT * FROM utilisateur WHERE idrole = 4 LIMIT :limite OFFSET :offset";
          $stmt = $conn->prepare($sql);
          $stmt->bindValue(':limite', $limite, PDO::PARAM_INT);
          $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
          $stmt->execute();
        
          $response['success'] = true;
          $response['data'] = $stmt->fetchAll();
          break;
  }

echo json_encode($response);

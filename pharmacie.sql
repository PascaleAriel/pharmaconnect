-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : mer. 19 mars 2025 à 09:54
-- Version du serveur : 8.0.41-0ubuntu0.24.04.1
-- Version de PHP : 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `pharmacie`
--

-- --------------------------------------------------------

--
-- Structure de la table `categorieproduit`
--

CREATE TABLE `categorieproduit` (
  `id_categorie` int NOT NULL,
  `reference` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `nomcategorie` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `categorieproduit`
--

INSERT INTO `categorieproduit` (`id_categorie`, `reference`, `nomcategorie`) VALUES
(1, 'OR', 'Orales'),
(2, 'INJ', 'Injectables'),
(3, 'DRM', 'Dermiques'),
(4, 'INH', 'Inhalées'),
(5, 'REC', 'Rectales');

-- --------------------------------------------------------

--
-- Structure de la table `commande`
--

CREATE TABLE `commande` (
  `id_commande` int NOT NULL,
  `id_utilisateur` int DEFAULT NULL,
  `modeachat` enum('au comptoir','en ligne') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `statutcommande` enum('en attente','en cours','terminée','annulée','rejetée') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `datecommande` datetime DEFAULT CURRENT_TIMESTAMP,
  `total` decimal(10,2) DEFAULT NULL,
  `methode_paiement` enum('Carte','Espèces','Virement','Assurance','Orange Money','MTN Mobile Money') COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ordonnance_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `commande`
--

INSERT INTO `commande` (`id_commande`, `id_utilisateur`, `modeachat`, `statutcommande`, `datecommande`, `total`, `methode_paiement`, `ordonnance_path`) VALUES
(1, 2, 'en ligne', 'terminée', '2025-02-05 09:35:46', 1600.00, 'Espèces', NULL),
(2, 2, 'au comptoir', 'terminée', '2025-02-05 09:37:49', 800.00, 'Espèces', NULL),
(3, 2, 'en ligne', 'en attente', '2025-03-05 23:05:08', 15600.00, 'Espèces', NULL),
(4, 2, 'en ligne', 'en attente', '2025-03-05 23:27:58', 3747.00, 'Espèces', NULL),
(5, 2, 'en ligne', 'annulée', '2025-03-05 23:55:22', 60000.00, 'Espèces', 'uploads/ordonnances/67c8d65a470fc.pdf'),
(6, 2, 'en ligne', 'en attente', '2025-03-06 01:02:58', 30000.00, 'Espèces', NULL),
(7, 2, 'en ligne', 'en attente', '2025-03-06 15:55:02', 16560.00, 'Carte', 'uploads/ordonnances/67c9b745f0136.pdf'),
(8, 2, 'en ligne', 'terminée', '2025-03-06 16:06:00', 17060.00, 'Espèces', 'uploads/ordonnances/67c9b9d887670.png'),
(11, 47, 'en ligne', 'terminée', '2025-03-18 22:27:17', 16560.00, 'Orange Money', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `consultation`
--

CREATE TABLE `consultation` (
  `id_consultation` int NOT NULL,
  `id_pharmacien` int DEFAULT NULL,
  `id_client` int DEFAULT NULL,
  `date_consultation` date DEFAULT NULL,
  `heure_consultation` time DEFAULT NULL,
  `motif` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `statut` enum('En attente','Confirmé','Annulé','Terminé') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'En attente',
  `date_creation` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `conversation`
--

CREATE TABLE `conversation` (
  `id_conversation` int NOT NULL,
  `id_client` int DEFAULT NULL,
  `id_pharmacien` int DEFAULT NULL,
  `dateconversation` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `conversation`
--

INSERT INTO `conversation` (`id_conversation`, `id_client`, `id_pharmacien`, `dateconversation`) VALUES
(1, 2, 4, '2025-02-05 09:39:31'),
(2, 47, 45, '2025-03-18 22:30:27');

-- --------------------------------------------------------

--
-- Structure de la table `detailscommande`
--

CREATE TABLE `detailscommande` (
  `id_details` int NOT NULL,
  `id_commande` int DEFAULT NULL,
  `id_produit` int DEFAULT NULL,
  `quantite` int DEFAULT NULL,
  `totalcommande` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `detailscommande`
--

INSERT INTO `detailscommande` (`id_details`, `id_commande`, `id_produit`, `quantite`, `totalcommande`) VALUES
(1, 1, 10, 2, 1000.00),
(2, 1, 8, 3, 600.00),
(3, 2, 8, 4, 800.00),
(4, 3, 11, 6, 15600.00),
(5, 4, 10, 5, 2500.00),
(6, 5, 12, 4, 60000.00),
(7, 6, 12, 2, 30000.00),
(8, 7, 12, 1, 15000.00),
(9, 8, 12, 1, 15000.00),
(10, 8, 10, 1, 500.00),
(13, 11, 12, 1, 15000.00);

-- --------------------------------------------------------

--
-- Structure de la table `detailsvente`
--

CREATE TABLE `detailsvente` (
  `id_detailsvente` int NOT NULL,
  `id_vente` int DEFAULT NULL,
  `id_produit` int DEFAULT NULL,
  `prixunitairevente` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `facture`
--

CREATE TABLE `facture` (
  `id_facture` int NOT NULL,
  `id_commande` int DEFAULT NULL,
  `id_utilisateur` int DEFAULT NULL,
  `datefacture` datetime DEFAULT CURRENT_TIMESTAMP,
  `montanttotal` decimal(10,2) DEFAULT NULL,
  `statutfacture` enum('non payée','payée') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `facture`
--

INSERT INTO `facture` (`id_facture`, `id_commande`, `id_utilisateur`, `datefacture`, `montanttotal`, `statutfacture`) VALUES
(41, 1, 2, '2025-02-05 09:36:25', 1600.00, 'payée'),
(42, 2, 2, '2025-02-05 09:37:49', 800.00, 'payée'),
(43, 8, 2, '2025-03-06 16:07:28', 17060.00, 'payée'),
(44, 11, 47, '2025-03-18 23:17:12', 16560.00, 'payée');

-- --------------------------------------------------------

--
-- Structure de la table `historique_connexion`
--

CREATE TABLE `historique_connexion` (
  `id` int NOT NULL,
  `id_utilisateur` int DEFAULT NULL,
  `date_connexion` datetime DEFAULT NULL,
  `adresse_ip` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `historique_connexion`
--

INSERT INTO `historique_connexion` (`id`, `id_utilisateur`, `date_connexion`, `adresse_ip`) VALUES
(1, 4, '2025-02-04 21:15:13', '127.0.0.1'),
(2, 1, '2025-02-04 21:17:03', '127.0.0.1'),
(3, 2, '2025-02-05 08:45:20', '127.0.0.1'),
(4, 4, '2025-02-05 08:53:42', '127.0.0.1'),
(5, 2, '2025-02-05 09:34:41', '192.168.126.69'),
(6, 5, '2025-02-05 09:42:25', '192.168.126.69'),
(7, 1, '2025-02-05 09:42:52', '192.168.126.69'),
(8, 2, '2025-02-12 20:52:08', '127.0.0.1'),
(9, 5, '2025-02-13 20:51:30', '127.0.0.1'),
(10, 5, '2025-02-13 21:43:04', '127.0.0.1'),
(11, 1, '2025-02-13 22:14:10', '127.0.0.1'),
(12, 2, '2025-02-13 23:51:15', '127.0.0.1'),
(13, 1, '2025-02-18 11:16:33', '127.0.0.1'),
(14, 2, '2025-02-18 11:37:02', '127.0.0.1'),
(15, 4, '2025-02-18 11:38:11', '127.0.0.1'),
(16, 5, '2025-02-18 11:46:44', '127.0.0.1'),
(17, 2, '2025-02-18 11:51:38', '127.0.0.1'),
(18, 2, '2025-03-05 23:02:48', '127.0.0.1'),
(19, 5, '2025-03-05 23:29:21', '127.0.0.1'),
(20, 4, '2025-03-05 23:29:50', '127.0.0.1'),
(21, 1, '2025-03-05 23:30:31', '127.0.0.1'),
(22, 4, '2025-03-05 23:56:56', '127.0.0.1'),
(23, 2, '2025-03-06 06:30:10', '127.0.0.1'),
(24, 2, '2025-03-06 15:03:35', '127.0.0.1'),
(25, 4, '2025-03-06 15:56:47', '127.0.0.1'),
(26, 1, '2025-03-18 19:50:08', '127.0.0.1'),
(27, 1, '2025-03-18 20:21:18', '127.0.0.1'),
(28, 45, '2025-03-18 20:22:36', '127.0.0.1'),
(29, 46, '2025-03-18 20:53:07', '127.0.0.1'),
(30, 47, '2025-03-18 21:14:12', '127.0.0.1'),
(31, 47, '2025-03-18 21:19:02', '127.0.0.1'),
(32, 45, '2025-03-18 22:31:31', '127.0.0.1');

-- --------------------------------------------------------

--
-- Structure de la table `livraison`
--

CREATE TABLE `livraison` (
  `id_livraison` int NOT NULL,
  `id_commande` int DEFAULT NULL,
  `id_livreur` int DEFAULT NULL,
  `adresselivraison` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `datelivraison` datetime DEFAULT NULL,
  `modelivraison` enum('livraison','retrait en pharmacie') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `statutlivraison` enum('en attente','en cours','livrée') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `livraison`
--

INSERT INTO `livraison` (`id_livraison`, `id_commande`, `id_livreur`, `adresselivraison`, `datelivraison`, `modelivraison`, `statutlivraison`, `latitude`, `longitude`) VALUES
(1, 1, 21, NULL, NULL, 'retrait en pharmacie', 'en cours', NULL, NULL),
(2, 3, NULL, NULL, NULL, 'livraison', 'en attente', 3.86121760, 11.57263840),
(3, 4, NULL, NULL, NULL, 'livraison', 'en attente', 3.86121760, 11.57263840),
(4, 5, NULL, NULL, NULL, 'livraison', 'en attente', 3.86419940, 11.58696730),
(5, 6, NULL, NULL, NULL, 'livraison', 'en attente', 3.86419940, 11.58696730),
(6, 7, NULL, NULL, NULL, 'livraison', 'en attente', 3.86419940, 11.58696730),
(7, 8, NULL, NULL, NULL, 'livraison', 'en attente', 3.86419940, 11.58696730),
(10, 11, NULL, NULL, NULL, 'livraison', 'en attente', 3.86419940, 11.58696730);

-- --------------------------------------------------------

--
-- Structure de la table `messagerie`
--

CREATE TABLE `messagerie` (
  `id_message` int NOT NULL,
  `id_utilisateur` int DEFAULT NULL,
  `datemessage` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `contenumessage` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `statutmessage` enum('non lu','lu','lu et repondu') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `id_conversation` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `messagerie`
--

INSERT INTO `messagerie` (`id_message`, `id_utilisateur`, `datemessage`, `contenumessage`, `statutmessage`, `id_conversation`) VALUES
(1, 2, '2025-02-05 08:39:31', 'bonjour', 'non lu', 1),
(2, 47, '2025-03-18 21:30:27', 'Bonsoir Doc', 'lu', 2),
(3, 45, '2025-03-18 21:31:45', 'bonsoir', 'lu', 2),
(4, 47, '2025-03-18 21:38:49', 'je suis souffrante, j\'ai de la viefre et egalement mal au orticulations', 'lu', 2),
(5, 45, '2025-03-18 21:55:04', 'Depuis combien de jours ?', 'lu', 2),
(6, 47, '2025-03-18 22:09:37', '3 jours', 'lu', 2);

-- --------------------------------------------------------

--
-- Structure de la table `notification`
--

CREATE TABLE `notification` (
  `id_notification` int NOT NULL,
  `id_utilisateur` int NOT NULL,
  `type_notification` enum('commande','paiement','livraison','autre') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `contenu` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `statut` enum('non_lue','lue') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'non_lue',
  `date_creation` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `paiement`
--

CREATE TABLE `paiement` (
  `id_paiement` int NOT NULL,
  `id_commande` int DEFAULT NULL,
  `id_facture` int DEFAULT NULL,
  `montant` decimal(10,2) DEFAULT NULL,
  `date_paiement` datetime DEFAULT CURRENT_TIMESTAMP,
  `methode_paiement` enum('Carte','Espèces','Virement','Assurance','Orange Money','MTN Mobile Money') COLLATE utf8mb4_general_ci DEFAULT NULL,
  `statut_paiement` enum('Approuvé','En attente','Refusé') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `reference_transaction` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `paiement`
--

INSERT INTO `paiement` (`id_paiement`, `id_commande`, `id_facture`, `montant`, `date_paiement`, `methode_paiement`, `statut_paiement`, `reference_transaction`) VALUES
(1, 11, NULL, 16560.00, '2025-03-18 22:27:17', 'Orange Money', 'En attente', 'ORA-233335');

-- --------------------------------------------------------

--
-- Structure de la table `parametres_systeme`
--

CREATE TABLE `parametres_systeme` (
  `parametre` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `valeur` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `parametres_systeme`
--

INSERT INTO `parametres_systeme` (`parametre`, `valeur`) VALUES
('adresse_pharmacie', 'Awae'),
('delai_livraison', '24'),
('email_pharmacie', 'contact@mapharmacie.com'),
('frais_livraison', '1000'),
('horaires', 'Lun-Ven: 9h-19h\nSam: 9h-12h'),
('nom_pharmacie', 'Ma Pharmacie'),
('notif_commande', '1'),
('notif_expiration', '1'),
('notif_stock', '1'),
('pharmacie_latitude', '3.8667'),
('pharmacie_longitude', '11.5167'),
('prix_livraison_km', '200'),
('seuil_livraison_gratuite', '10000'),
('telephone_pharmacie', '692042589'),
('tva', '20');

-- --------------------------------------------------------

--
-- Structure de la table `piste_audit`
--

CREATE TABLE `piste_audit` (
  `id` int NOT NULL,
  `nom_table` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `operation` enum('INSERTION','MISE A JOUR','SUPPRESSION') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `id_utilisateur` int DEFAULT NULL,
  `date_operation` datetime DEFAULT CURRENT_TIMESTAMP,
  `details` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `piste_audit`
--

INSERT INTO `piste_audit` (`id`, `nom_table`, `operation`, `id_utilisateur`, `date_operation`, `details`) VALUES
(1, 'produit', 'MISE A JOUR', NULL, '2025-02-04 21:23:57', 'Mise à jour du produit ID: 8'),
(2, 'produit', 'MISE A JOUR', NULL, '2025-02-04 21:23:57', 'Mise à jour du produit ID: 9'),
(3, 'produit', 'MISE A JOUR', NULL, '2025-02-04 21:23:57', 'Mise à jour du produit ID: 10'),
(4, 'produit', 'MISE A JOUR', NULL, '2025-02-04 21:58:35', 'Mise à jour du produit ID: 8'),
(5, 'produit', 'MISE A JOUR', NULL, '2025-02-04 21:58:35', 'Mise à jour du produit ID: 9'),
(6, 'produit', 'MISE A JOUR', NULL, '2025-02-04 21:58:35', 'Mise à jour du produit ID: 10'),
(7, 'produit', 'MISE A JOUR', NULL, '2025-02-04 22:20:54', 'Mise à jour du produit ID: 8'),
(8, 'produit', 'MISE A JOUR', NULL, '2025-02-04 22:20:54', 'Mise à jour du produit ID: 9'),
(9, 'produit', 'MISE A JOUR', NULL, '2025-02-04 22:20:54', 'Mise à jour du produit ID: 10'),
(10, 'produit', 'MISE A JOUR', NULL, '2025-02-05 08:54:01', 'Mise à jour du produit ID: 10'),
(11, 'produit', 'MISE A JOUR', NULL, '2025-02-05 09:36:25', 'Mise à jour du produit ID: 8'),
(12, 'produit', 'MISE A JOUR', NULL, '2025-02-05 09:36:25', 'Mise à jour du produit ID: 10'),
(13, 'produit', 'MISE A JOUR', NULL, '2025-02-05 09:37:49', 'Mise à jour du produit ID: 8'),
(14, 'produit', 'MISE A JOUR', NULL, '2025-02-05 09:45:50', 'Mise à jour du produit ID: 11'),
(15, 'produit', 'MISE A JOUR', NULL, '2025-02-13 22:09:43', 'Mise à jour du produit ID: 11'),
(16, 'produit', 'MISE A JOUR', NULL, '2025-02-13 22:10:59', 'Mise à jour du produit ID: 11'),
(17, 'produit', 'MISE A JOUR', NULL, '2025-03-06 16:07:30', 'Mise à jour du produit ID: 12'),
(18, 'produit', 'MISE A JOUR', NULL, '2025-03-06 16:07:30', 'Mise à jour du produit ID: 10'),
(19, 'produit', 'MISE A JOUR', NULL, '2025-03-06 16:07:37', 'Mise à jour du produit ID: 12'),
(20, 'produit', 'MISE A JOUR', NULL, '2025-03-06 16:07:37', 'Mise à jour du produit ID: 10'),
(21, 'produit', 'MISE A JOUR', NULL, '2025-03-18 20:12:13', 'Mise à jour du produit ID: 8'),
(22, 'produit', 'MISE A JOUR', NULL, '2025-03-18 20:13:14', 'Mise à jour du produit ID: 10'),
(23, 'produit', 'MISE A JOUR', NULL, '2025-03-18 20:16:31', 'Mise à jour du produit ID: 12'),
(24, 'produit', 'MISE A JOUR', NULL, '2025-03-18 20:18:28', 'Mise à jour du produit ID: 9'),
(25, 'produit', 'MISE A JOUR', NULL, '2025-03-18 20:19:58', 'Mise à jour du produit ID: 11'),
(26, 'produit', 'MISE A JOUR', NULL, '2025-03-18 23:17:12', 'Mise à jour du produit ID: 12');

-- --------------------------------------------------------

--
-- Structure de la table `produit`
--

CREATE TABLE `produit` (
  `id_produit` int NOT NULL,
  `nomproduit` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `prixunitaire` decimal(10,2) DEFAULT NULL,
  `quantite_stock` int DEFAULT NULL,
  `seuil_reapprovisionnement` int DEFAULT NULL,
  `id_categorie` int DEFAULT NULL,
  `code_barre` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `date_expiration` date DEFAULT NULL,
  `fabricant` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ordonnance_requise` tinyint(1) DEFAULT '0',
  `image_path` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `produit`
--

INSERT INTO `produit` (`id_produit`, `nomproduit`, `description`, `prixunitaire`, `quantite_stock`, `seuil_reapprovisionnement`, `id_categorie`, `code_barre`, `date_expiration`, `fabricant`, `ordonnance_requise`, `image_path`) VALUES
(8, 'diazepan', '', 200.00, 1195, 15, 4, '000002', '2025-06-22', '22', 0, 'uploads/produits/1742325133_Diazepam-5mg-1.png'),
(9, 'ParaCetamol', '', 500.00, 115, 25, 1, '000003', '2025-12-30', '22', 0, 'uploads/produits/1742325508_paracetamole.png'),
(10, 'Doliprane', '', 500.00, 98, 10, 1, '000004', '2026-02-02', '25', 0, 'uploads/produits/1742325194_doliprane.png'),
(11, 'Sterimar', '', 2600.00, 155, 10, 4, '000005', '2026-12-31', '25', 1, 'uploads/produits/1742325598_sterimar.png'),
(12, 'Lamaline', '', 15000.00, 47, 10, 1, '000006', '2026-03-05', '22', 1, 'uploads/produits/1742325391_lamaline.jpeg');

--
-- Déclencheurs `produit`
--
DELIMITER $$
CREATE TRIGGER `apres_mise_a_jour_produit` AFTER UPDATE ON `produit` FOR EACH ROW BEGIN
    INSERT INTO piste_audit (nom_table, operation, id_utilisateur, details)
    VALUES ('produit', 'MISE A JOUR', @id_utilisateur_actuel, CONCAT('Mise à jour du produit ID: ', NEW.id_produit))$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Structure de la table `reapprovisionnement`
--

CREATE TABLE `reapprovisionnement` (
  `id` int NOT NULL,
  `id_produit` int DEFAULT NULL,
  `date` datetime DEFAULT NULL,
  `quantitereap` int DEFAULT NULL,
  `statut` enum('en_attente','validé','reçu','refusé') COLLATE utf8mb4_general_ci DEFAULT 'en_attente',
  `date_validation` datetime DEFAULT NULL,
  `id_validateur` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `reapprovisionnement`
--

INSERT INTO `reapprovisionnement` (`id`, `id_produit`, `date`, `quantitereap`, `statut`, `date_validation`, `id_validateur`) VALUES
(1, 11, '2025-02-05 09:45:01', 50, 'reçu', '2025-02-13 22:10:56', 5);

-- --------------------------------------------------------

--
-- Structure de la table `role`
--

CREATE TABLE `role` (
  `idrole` int NOT NULL,
  `role` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `role`
--

INSERT INTO `role` (`idrole`, `role`) VALUES
(1, 'Administrateur'),
(2, 'Pharmacien'),
(3, 'Comptable'),
(4, 'Client'),
(5, 'Coursier'),
(6, 'Fournisseur');

-- --------------------------------------------------------

--
-- Structure de la table `utilisateur`
--

CREATE TABLE `utilisateur` (
  `id_utilisateur` int NOT NULL,
  `nom` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `prenom` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `motdepasse` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `adresse` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `telephone` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `idrole` int DEFAULT NULL,
  `datecreation` datetime DEFAULT CURRENT_TIMESTAMP,
  `date_naissance` date DEFAULT NULL,
  `genre` enum('Homme','Femme','Autre') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `statut_compte` enum('Actif','Inactif','Suspendu') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'Actif',
  `photo_profil` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `last_active` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `utilisateur`
--

INSERT INTO `utilisateur` (`id_utilisateur`, `nom`, `prenom`, `email`, `motdepasse`, `adresse`, `telephone`, `idrole`, `datecreation`, `date_naissance`, `genre`, `statut_compte`, `photo_profil`, `last_active`) VALUES
(1, 'MEKA', 'Pascale', 'mekapascale2006@gmail.com', '$2y$10$XWQrdD4ORhaHVXWOkN8zIugHMlgNzR13rpQ6TR84FpRZQ/8wc5l2e', '', '692042589', 1, '2024-09-12 00:00:00', NULL, NULL, 'Actif', NULL, '2025-03-18 20:21:18'),
(2, 'Tambo Simo', 'hedric', 'hedric2002@gmail.com', '$2y$10$XHgczu1mO41EoI1gRltPWuZBfza6x0SmbayvwOCMjsdBvwoNHr0Ui', 'mimboman', '656774288', 4, '2024-10-27 00:00:00', '2002-06-04', 'Homme', 'Actif', NULL, '2025-03-06 15:03:35'),
(4, 'Simo', 'Hedric', 'simo2000@gmail.com', '$2y$10$PLqcSG0mL21TvjiJjVDr7.XgXbgh112daCuslhNGXhJvPt8Dpm2K6', NULL, NULL, 2, '2024-10-31 19:31:09', NULL, 'Homme', 'Actif', NULL, '2025-03-06 15:56:47'),
(5, 'Meka', 'Ariel', 'Ariel2000@gmail.com', '$2y$10$CfXGRWULhDpGPrF0RdMcFuV0ykyii1Grku/dbv5hEXdfzEifqrzRG', NULL, NULL, 3, '2024-10-31 19:34:44', NULL, 'Femme', 'Actif', NULL, '2025-03-05 23:29:21'),
(6, 'Tambo', 'Hedric', 'suprahedric2023@gmail.com', '$2y$10$aDlBFQENGWPxHmONRLTx1.DYq07bCDJgognJRHPeNabVZg9JI6SD.', NULL, NULL, 2, '2024-11-04 16:40:46', NULL, NULL, 'Actif', NULL, '2025-02-04 15:46:23'),
(21, 'carlo', 'junior', 'junior@gmail.com', '$2y$10$0PZX9eWBVkzVcZTHmIjEi.t/Uu5eM2VihDI0/pr1VStx8chvqosre', 'bastos', '656241528', 5, '2024-11-04 19:40:28', NULL, NULL, 'Actif', NULL, NULL),
(22, 'Bernard5', 'arnauld', 'gerard@gmail.com', '$2y$10$c7eJcXYjUeMJ7OcOBPMDduQd0XgLx7qgtEEIKSp2osKaBerb1L4U.', 'Eleveur', '659422578', 6, '2024-11-04 19:49:12', NULL, NULL, 'Actif', NULL, NULL),
(23, 'Simo', 'Pascale', 'simopascale2006@gmail.com', '$2y$10$EfGJ54NnOUmhBX2dRui7g.d9.y7CO0J6S0gZgn41v8zw3mtCj12DG', NULL, NULL, 2, '2024-11-08 10:49:41', NULL, NULL, 'Actif', NULL, NULL),
(25, 'Tambo', 'Hedric', 'hedric2025@gmail.com', '$2y$10$awaMyTm/u6A0e5nQlHGn5.oOpXZ77i7/SQ5VOn48MJ5CJ2R44b.jy', '', '656774288', 6, '2024-11-10 19:28:50', NULL, NULL, 'Actif', NULL, NULL),
(35, 'Tambo', 'Hedric', 'tambo2002@gmail.com', '$2y$10$N/5rIOTNtJGP0vF/85dFSOCx502737AZSOXo5RUNTvUI3d6EdP83m', '', '656774288', 4, '2024-11-10 21:59:48', NULL, NULL, 'Actif', NULL, NULL),
(36, 'Tambo', 'Hedric', 'tambo2006@gmail.com', '$2y$10$8rrUqCdwQGlEiWRBoBqPmeb4074Lo3BnZCGr19HPByMtBBXyDyXuu', '', '656774288', 4, '2024-11-10 22:07:13', NULL, NULL, 'Actif', NULL, NULL),
(37, 'Tambo', 'Hedric', 'tambo2008@gmail.com', '$2y$10$GCKwDETgCuHTP2M3//dbjukuW4RREksOozo49IkP3M6qqalep/8/C', '', '656774288', 4, '2024-11-10 22:34:50', NULL, NULL, 'Actif', NULL, NULL),
(38, 'Meka Kengne', 'Hedric', 'tambo2010@gmail.com', '$2y$10$9O3fD85Rkz5Dn.Ey6pOitOv01PFLOpsgKBO/jJbA0kPMjbwLUOAPG', 'Mfou', '656774288', 4, '2024-11-12 16:01:36', NULL, NULL, 'Actif', NULL, NULL),
(39, 'MBOG', 'Alain', 'alain@gmail.com', '$2y$10$DqFbwadgCEc5rNeG1JvY9ez8vO7mGGN3B8C7s4bLsLyOMWUHzRMG6', 'NkoloII', '656774288', 4, '2024-12-16 06:30:49', NULL, NULL, 'Actif', NULL, NULL),
(41, 'MBOG', 'Alain', 'alain2002@gmail.com', '$2y$10$RHvY1HRBBb6kFFFzdxDJU.nmNHGCFyscCyNFGauw4ci55Vct9g8mq', 'NkoloII', '656774288', 4, '2024-12-16 06:36:30', NULL, NULL, 'Actif', NULL, NULL),
(42, 'Simo', 'Hedric', 'hedric@gmail.com', '$2y$10$22O5doGrlY6Uep7jP08FpOIMT5iv1e7IOAeY/nUI25buI2813syMe', 'mimboman', '656774288', 4, '2024-12-16 06:48:29', NULL, NULL, 'Actif', NULL, NULL),
(43, 'MBOG', 'Alain', 'mbog@gmail.com', '$2y$10$yXdGJp.Id.MGylRkG99vxeclw/TVgnlvQK9e2h6wnO.3iBvYJ6ry6', 'NKOLOII', '656774288', 4, '2024-12-16 22:53:19', NULL, NULL, 'Actif', NULL, NULL),
(44, 'MBOG', 'Alain', 'Alain2025@gmail.com', '$2y$10$jC.r4s9BjDR8Th1LznT95ecn5ZjyDwpVRqQdlCKa3sztL42jv0ari', 'NKOLO II', '656774288', 4, '2024-12-31 19:27:08', NULL, NULL, 'Suspendu', NULL, NULL),
(45, 'MEKA', 'Ariel', 'Ariel2025@gmail.com', '$2y$10$lO1bWfcfVjcQuyMy7.B48eWSq/xNBQUOwXLMytji7TRFdxoNhHmUu', NULL, NULL, 2, '2025-03-18 20:22:05', NULL, NULL, 'Actif', NULL, '2025-03-18 22:31:31'),
(46, 'KENGNE', 'Pascale', 'Pascale2025@gmail.com', '$2y$10$Ziz3O4f6wASErcm2VIs8m.ikVApcDSuqcw0EdCPtOWbxc/zBMsrhu', NULL, NULL, 3, '2025-03-18 20:52:39', NULL, NULL, 'Actif', NULL, '2025-03-18 20:53:07'),
(47, 'MEKA KENGNE', 'Pascale Ariel', 'meka2025@gmail.com', '$2y$10$X2ub/WPgP/r9vZq857Ykk.NKufV0HH.mAcH6my/jtqvf8YXDdjXyy', 'Mfou', '656774288', 4, '2025-03-18 21:12:17', '2002-04-16', 'Femme', 'Actif', NULL, '2025-03-18 21:19:02');

-- --------------------------------------------------------

--
-- Structure de la table `vente`
--

CREATE TABLE `vente` (
  `id_vente` int NOT NULL,
  `id_comptable` int DEFAULT NULL,
  `datevente` datetime DEFAULT CURRENT_TIMESTAMP,
  `montanttotalvente` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `categorieproduit`
--
ALTER TABLE `categorieproduit`
  ADD PRIMARY KEY (`id_categorie`);

--
-- Index pour la table `commande`
--
ALTER TABLE `commande`
  ADD PRIMARY KEY (`id_commande`),
  ADD KEY `id_utilisateur` (`id_utilisateur`),
  ADD KEY `idx_commande_date` (`datecommande`);

--
-- Index pour la table `consultation`
--
ALTER TABLE `consultation`
  ADD PRIMARY KEY (`id_consultation`),
  ADD KEY `id_pharmacien` (`id_pharmacien`),
  ADD KEY `id_client` (`id_client`);

--
-- Index pour la table `conversation`
--
ALTER TABLE `conversation`
  ADD PRIMARY KEY (`id_conversation`),
  ADD KEY `id_client` (`id_client`),
  ADD KEY `id_pharmacien` (`id_pharmacien`);

--
-- Index pour la table `detailscommande`
--
ALTER TABLE `detailscommande`
  ADD PRIMARY KEY (`id_details`),
  ADD KEY `id_commande` (`id_commande`),
  ADD KEY `id_produit` (`id_produit`);

--
-- Index pour la table `detailsvente`
--
ALTER TABLE `detailsvente`
  ADD PRIMARY KEY (`id_detailsvente`),
  ADD KEY `id_vente` (`id_vente`),
  ADD KEY `id_produit` (`id_produit`);

--
-- Index pour la table `facture`
--
ALTER TABLE `facture`
  ADD PRIMARY KEY (`id_facture`),
  ADD KEY `id_commande` (`id_commande`),
  ADD KEY `id_utilisateur` (`id_utilisateur`),
  ADD KEY `idx_facture_date` (`datefacture`);

--
-- Index pour la table `historique_connexion`
--
ALTER TABLE `historique_connexion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_utilisateur` (`id_utilisateur`);

--
-- Index pour la table `livraison`
--
ALTER TABLE `livraison`
  ADD PRIMARY KEY (`id_livraison`),
  ADD KEY `id_commande` (`id_commande`),
  ADD KEY `id_livreur` (`id_livreur`);

--
-- Index pour la table `messagerie`
--
ALTER TABLE `messagerie`
  ADD PRIMARY KEY (`id_message`),
  ADD KEY `id_utilisateur` (`id_utilisateur`);

--
-- Index pour la table `notification`
--
ALTER TABLE `notification`
  ADD PRIMARY KEY (`id_notification`),
  ADD KEY `id_utilisateur` (`id_utilisateur`);

--
-- Index pour la table `paiement`
--
ALTER TABLE `paiement`
  ADD PRIMARY KEY (`id_paiement`),
  ADD KEY `id_facture` (`id_facture`),
  ADD KEY `fk_paiement_commande` (`id_commande`);

--
-- Index pour la table `parametres_systeme`
--
ALTER TABLE `parametres_systeme`
  ADD PRIMARY KEY (`parametre`);

--
-- Index pour la table `piste_audit`
--
ALTER TABLE `piste_audit`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_utilisateur` (`id_utilisateur`);

--
-- Index pour la table `produit`
--
ALTER TABLE `produit`
  ADD PRIMARY KEY (`id_produit`),
  ADD UNIQUE KEY `code_barre` (`code_barre`),
  ADD KEY `id_categorie` (`id_categorie`),
  ADD KEY `idx_produit_nom` (`nomproduit`);

--
-- Index pour la table `reapprovisionnement`
--
ALTER TABLE `reapprovisionnement`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_produit` (`id_produit`),
  ADD KEY `id_validateur` (`id_validateur`);

--
-- Index pour la table `role`
--
ALTER TABLE `role`
  ADD PRIMARY KEY (`idrole`);

--
-- Index pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  ADD PRIMARY KEY (`id_utilisateur`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_utilisateur_email` (`email`),
  ADD KEY `utilisateur_ibfk_1` (`idrole`);

--
-- Index pour la table `vente`
--
ALTER TABLE `vente`
  ADD PRIMARY KEY (`id_vente`),
  ADD KEY `id_comptable` (`id_comptable`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `categorieproduit`
--
ALTER TABLE `categorieproduit`
  MODIFY `id_categorie` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `commande`
--
ALTER TABLE `commande`
  MODIFY `id_commande` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `consultation`
--
ALTER TABLE `consultation`
  MODIFY `id_consultation` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `conversation`
--
ALTER TABLE `conversation`
  MODIFY `id_conversation` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `detailscommande`
--
ALTER TABLE `detailscommande`
  MODIFY `id_details` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT pour la table `detailsvente`
--
ALTER TABLE `detailsvente`
  MODIFY `id_detailsvente` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `facture`
--
ALTER TABLE `facture`
  MODIFY `id_facture` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT pour la table `historique_connexion`
--
ALTER TABLE `historique_connexion`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT pour la table `livraison`
--
ALTER TABLE `livraison`
  MODIFY `id_livraison` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `messagerie`
--
ALTER TABLE `messagerie`
  MODIFY `id_message` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `notification`
--
ALTER TABLE `notification`
  MODIFY `id_notification` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `paiement`
--
ALTER TABLE `paiement`
  MODIFY `id_paiement` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `piste_audit`
--
ALTER TABLE `piste_audit`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT pour la table `produit`
--
ALTER TABLE `produit`
  MODIFY `id_produit` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT pour la table `reapprovisionnement`
--
ALTER TABLE `reapprovisionnement`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `role`
--
ALTER TABLE `role`
  MODIFY `idrole` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  MODIFY `id_utilisateur` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=48;

--
-- AUTO_INCREMENT pour la table `vente`
--
ALTER TABLE `vente`
  MODIFY `id_vente` int NOT NULL AUTO_INCREMENT;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `commande`
--
ALTER TABLE `commande`
  ADD CONSTRAINT `commande_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `consultation`
--
ALTER TABLE `consultation`
  ADD CONSTRAINT `consultation_ibfk_1` FOREIGN KEY (`id_pharmacien`) REFERENCES `utilisateur` (`id_utilisateur`),
  ADD CONSTRAINT `consultation_ibfk_2` FOREIGN KEY (`id_client`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `conversation`
--
ALTER TABLE `conversation`
  ADD CONSTRAINT `conversation_ibfk_1` FOREIGN KEY (`id_client`) REFERENCES `utilisateur` (`id_utilisateur`),
  ADD CONSTRAINT `conversation_ibfk_2` FOREIGN KEY (`id_pharmacien`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `detailscommande`
--
ALTER TABLE `detailscommande`
  ADD CONSTRAINT `detailscommande_ibfk_1` FOREIGN KEY (`id_commande`) REFERENCES `commande` (`id_commande`),
  ADD CONSTRAINT `fk_detailscommande_produit` FOREIGN KEY (`id_produit`) REFERENCES `produit` (`id_produit`) ON DELETE CASCADE;

--
-- Contraintes pour la table `detailsvente`
--
ALTER TABLE `detailsvente`
  ADD CONSTRAINT `detailsvente_ibfk_1` FOREIGN KEY (`id_vente`) REFERENCES `vente` (`id_vente`),
  ADD CONSTRAINT `detailsvente_ibfk_2` FOREIGN KEY (`id_produit`) REFERENCES `produit` (`id_produit`);

--
-- Contraintes pour la table `facture`
--
ALTER TABLE `facture`
  ADD CONSTRAINT `facture_ibfk_1` FOREIGN KEY (`id_commande`) REFERENCES `commande` (`id_commande`),
  ADD CONSTRAINT `facture_ibfk_2` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `historique_connexion`
--
ALTER TABLE `historique_connexion`
  ADD CONSTRAINT `historique_connexion_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `livraison`
--
ALTER TABLE `livraison`
  ADD CONSTRAINT `livraison_ibfk_1` FOREIGN KEY (`id_commande`) REFERENCES `commande` (`id_commande`),
  ADD CONSTRAINT `livraison_ibfk_2` FOREIGN KEY (`id_livreur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `messagerie`
--
ALTER TABLE `messagerie`
  ADD CONSTRAINT `messagerie_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `notification`
--
ALTER TABLE `notification`
  ADD CONSTRAINT `notification_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `paiement`
--
ALTER TABLE `paiement`
  ADD CONSTRAINT `fk_paiement_commande` FOREIGN KEY (`id_commande`) REFERENCES `commande` (`id_commande`),
  ADD CONSTRAINT `paiement_ibfk_1` FOREIGN KEY (`id_facture`) REFERENCES `facture` (`id_facture`);

--
-- Contraintes pour la table `piste_audit`
--
ALTER TABLE `piste_audit`
  ADD CONSTRAINT `piste_audit_ibfk_1` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `produit`
--
ALTER TABLE `produit`
  ADD CONSTRAINT `produit_ibfk_1` FOREIGN KEY (`id_categorie`) REFERENCES `categorieproduit` (`id_categorie`);

--
-- Contraintes pour la table `reapprovisionnement`
--
ALTER TABLE `reapprovisionnement`
  ADD CONSTRAINT `reapprovisionnement_ibfk_1` FOREIGN KEY (`id_produit`) REFERENCES `produit` (`id_produit`),
  ADD CONSTRAINT `reapprovisionnement_ibfk_2` FOREIGN KEY (`id_validateur`) REFERENCES `utilisateur` (`id_utilisateur`);

--
-- Contraintes pour la table `utilisateur`
--
ALTER TABLE `utilisateur`
  ADD CONSTRAINT `utilisateur_ibfk_1` FOREIGN KEY (`idrole`) REFERENCES `role` (`idrole`);

--
-- Contraintes pour la table `vente`
--
ALTER TABLE `vente`
  ADD CONSTRAINT `vente_ibfk_1` FOREIGN KEY (`id_comptable`) REFERENCES `utilisateur` (`id_utilisateur`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

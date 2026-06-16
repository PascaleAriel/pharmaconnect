import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { statsAPI } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users: 0, products: 0, orders: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await statsAPI.getAdmin();
      setStats(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const StatCard = ({ title, value, icon, color, link, label }: any) => (
    <div className="col-md-6 col-lg-3">
      <div className="card h-100 border-0 shadow-sm p-4" style={{ borderRadius: '24px', backgroundColor: 'white' }}>
        <div className="d-flex align-items-center mb-3">
          <div className={`rounded-circle p-3 me-3 bg-${color}-subtle text-${color} d-flex align-items-center justify-content-center`} style={{ width: 48, height: 48 }}>
            <i className={`bi ${icon} fs-5`}></i>
          </div>
          <h6 className="mb-0 text-muted small fw-bold text-uppercase" style={{ letterSpacing: '0.05em' }}>{title}</h6>
        </div>
        <h2 className="fw-bold mb-2 text-dark">{value}</h2>
        {link ? (
          <Link to={link} className={`text-${color} text-decoration-none small fw-bold`}>
            {label} <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        ) : (
          <small className="text-muted">{label}</small>
        )}
      </div>
    </div>
  );

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
      <div className="spinner-border text-success" role="status">
        <span className="visually-hidden">Chargement...</span>
      </div>
    </div>
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bold mb-0">Tableau de Bord</h2>
          <p className="text-muted mb-0">Aperçu global de l'activité de votre plateforme.</p>
        </div>
        <button className="btn btn-dark rounded-pill px-4 shadow-sm" onClick={loadStats}>
          <i className="bi bi-arrow-clockwise me-2"></i> Actualiser
        </button>
      </div>

      <div className="row g-4">
        <StatCard 
          title="Utilisateurs" 
          value={stats.users} 
          icon="bi-people" 
          color="primary" 
          link="/admin/utilisateurs" 
          label="Gérer les comptes"
        />
        <StatCard 
          title="Produits" 
          value={stats.products} 
          icon="bi-capsule" 
          color="success" 
          link="/admin/produits" 
          label="Gérer le catalogue"
        />
        <StatCard 
          title="Commandes" 
          value={stats.orders} 
          icon="bi-cart" 
          color="warning" 
          link="/admin/commandes" 
          label="Voir les commandes"
        />
        <StatCard 
          title="Chiffre d'Affaires" 
          value={`${Number(stats.revenue).toLocaleString('fr-FR')} FCFA`} 
          icon="bi-currency-exchange" 
          color="info" 
          label="Total encaissé"
        />
      </div>

      <div className="row mt-5">
        <div className="col-md-8">
          <div className="card border-0 shadow-sm p-4 h-100" style={{ borderRadius: '24px' }}>
            <h5 className="fw-bold mb-4">Activités Récentes</h5>
            <div className="text-center py-5 text-muted">
               <i className="bi bi-clock-history display-4 mb-3 opacity-20"></i>
               <p>Aucune activité récente à afficher pour le moment.</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-4 h-100 bg-dark text-white" style={{ borderRadius: '24px' }}>
            <h5 className="fw-bold mb-4">Raccourcis rapides</h5>
            <div className="d-grid gap-3">
              <button className="btn btn-outline-light text-start border-0 bg-white bg-opacity-10 rounded-4 p-3">
                <i className="bi bi-database-fill-gear me-3"></i> Sauvegarde DB
              </button>
              <button className="btn btn-outline-light text-start border-0 bg-white bg-opacity-10 rounded-4 p-3">
                <i className="bi bi-gear-fill me-3"></i> Paramètres système
              </button>
              <button className="btn btn-outline-light text-start border-0 bg-white bg-opacity-10 rounded-4 p-3">
                <i className="bi bi-plus-circle-fill me-3 text-success"></i> Ajouter une pharmacie
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

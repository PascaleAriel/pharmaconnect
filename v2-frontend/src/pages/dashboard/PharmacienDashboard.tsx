import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { statsAPI } from '../../services/api';
import { motion } from 'framer-motion';

const PharmacienDashboard = () => {
  const [stats, setStats] = useState({ lowStock: 0, pendingOrders: 0, unreadMessages: 0, dailySales: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await statsAPI.getPharma();
      setStats(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Espace Pharmacien</h2>
        <p className="text-muted small">Gérez votre officine et le flux des commandes.</p>
      </div>

      <div className="row g-4 mb-5">
        <motion.div variants={item} className="col-md-4">
          <div className="card border-0 shadow-sm p-4 h-100" style={{ borderRadius: '24px', background: 'linear-gradient(135deg, #fff 0%, #fffbf2 100%)' }}>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="bg-warning bg-opacity-10 p-3 rounded-4">
                <i className="bi bi-cart-check fs-3 text-warning"></i>
              </div>
              <Link to="/pharmacien/ventes-ligne" className="btn btn-light rounded-circle p-2 shadow-sm"><i className="bi bi-arrow-right"></i></Link>
            </div>
            <h6 className="text-muted text-uppercase small fw-bold mb-1">Commandes à traiter</h6>
            <h2 className="fw-bold mb-0">{stats.pendingOrders}</h2>
          </div>
        </motion.div>

        <motion.div variants={item} className="col-md-4">
          <div className="card border-0 shadow-sm p-4 h-100" style={{ borderRadius: '24px', background: 'linear-gradient(135deg, #fff 0%, #fff5f5 100%)' }}>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="bg-danger bg-opacity-10 p-3 rounded-4">
                <i className="bi bi-box-seam fs-3 text-danger"></i>
              </div>
              <Link to="/pharmacien/stocks" className="btn btn-light rounded-circle p-2 shadow-sm"><i className="bi bi-arrow-right"></i></Link>
            </div>
            <h6 className="text-muted text-uppercase small fw-bold mb-1">Alertes Stocks</h6>
            <h2 className="fw-bold mb-0 text-danger">{stats.lowStock}</h2>
          </div>
        </motion.div>

        <motion.div variants={item} className="col-md-4">
          <div className="card border-0 shadow-sm p-4 h-100" style={{ borderRadius: '24px', background: 'linear-gradient(135deg, #fff 0%, #f0f7ff 100%)' }}>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div className="bg-primary bg-opacity-10 p-3 rounded-4">
                <i className="bi bi-chat-dots fs-3 text-primary"></i>
              </div>
              <Link to="/pharmacien/messagerie" className="btn btn-light rounded-circle p-2 shadow-sm"><i className="bi bi-arrow-right"></i></Link>
            </div>
            <h6 className="text-muted text-uppercase small fw-bold mb-1">Messages non lus</h6>
            <h2 className="fw-bold mb-0">{stats.unreadMessages}</h2>
          </div>
        </motion.div>
      </div>

      <div className="row g-4">
        <motion.div variants={item} className="col-md-6">
          <div className="card border-0 shadow-sm overflow-hidden h-100" style={{ borderRadius: '28px' }}>
             <div className="card-body p-5">
               <div className="d-flex align-items-center mb-4">
                 <div className="bg-success bg-opacity-10 p-3 rounded-4 me-3">
                   <i className="bi bi-plus-circle-fill fs-2 text-success"></i>
                 </div>
                 <div>
                   <h4 className="fw-bold mb-0">Vente au comptoir</h4>
                   <p className="text-muted small mb-0">Service client physique</p>
                 </div>
               </div>
               <p className="text-muted mb-4">Enregistrez une vente directe pour un client sur place avec impression immédiate de la facture.</p>
               <button className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow-sm transition-all hover-scale">
                 <i className="bi bi-lightning-charge-fill me-2"></i>Nouvelle vente directe
               </button>
             </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="col-md-6">
          <div className="card border-0 shadow-sm overflow-hidden h-100" style={{ borderRadius: '28px' }}>
             <div className="card-body p-5">
               <div className="d-flex align-items-center mb-4">
                 <div className="bg-primary bg-opacity-10 p-3 rounded-4 me-3">
                   <i className="bi bi-heart-pulse-fill fs-2 text-primary"></i>
                 </div>
                 <div>
                   <h4 className="fw-bold mb-0">Consultations Médicales</h4>
                   <p className="text-muted small mb-0">Patient & IA Health Assistance</p>
                 </div>
               </div>
               <p className="text-muted mb-4">Gérez les demandes de consultations, visualisez les symptômes et prescrivez des ordonnances numériques en temps réel.</p>
               <Link to="/pharmacien/messagerie" className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-sm transition-all hover-scale">
                 <i className="bi bi-chat-text-fill me-2"></i>Accéder aux consultations
               </Link>
             </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PharmacienDashboard;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { invoicesAPI } from '../../services/api';
import { motion } from 'framer-motion';

const ComptableDashboard = () => {
  const [stats, setStats] = useState({ totalInvoices: 0, pendingAmount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const res = await invoicesAPI.getAll();
      const invoices = res.data;
      setStats({
        totalInvoices: invoices.length,
        pendingAmount: invoices.filter((i: any) => i.statutfacture === 'en_attente').reduce((sum: number, i: any) => sum + Number(i.montanttotal), 0),
      });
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
    hidden: { scale: 0.95, opacity: 0 },
    show: { scale: 1, opacity: 1 }
  };

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Espace Comptabilité</h2>
        <p className="text-muted small">Suivi des flux financiers et facturation.</p>
      </div>

      <div className="row g-4 mb-5">
        <motion.div variants={item} className="col-md-6">
          <div className="card border-0 shadow-sm p-4 h-100 overflow-hidden position-relative" style={{ borderRadius: '28px' }}>
            <div className="position-relative z-1">
              <h6 className="text-muted text-uppercase small fw-bold mb-1">Factures générées</h6>
              <h1 className="fw-bold mb-3 display-4 text-success">{stats.totalInvoices}</h1>
              <Link to="/comptable/factures" className="btn btn-success rounded-pill px-4 shadow-sm fw-bold">
                <i className="bi bi-list-task me-2"></i>Voir le registre
              </Link>
            </div>
            <i className="bi bi-receipt-cutoff position-absolute end-0 bottom-0 text-success opacity-10" style={{ fontSize: '10rem', transform: 'translate(20%, 20%)' }}></i>
          </div>
        </motion.div>

        <motion.div variants={item} className="col-md-6">
          <div className="card border-0 shadow-sm p-4 h-100 overflow-hidden position-relative" style={{ borderRadius: '28px' }}>
            <div className="position-relative z-1">
              <h6 className="text-muted text-uppercase small fw-bold mb-1">Encours de paiement</h6>
              <h1 className="fw-bold mb-3 display-4 text-warning">{stats.pendingAmount.toLocaleString('fr-FR')} <small className="fs-4">FCFA</small></h1>
              <button className="btn btn-warning text-white rounded-pill px-4 shadow-sm fw-bold">
                <i className="bi bi-bell-fill me-2"></i>Relancer impayés
              </button>
            </div>
            <i className="bi bi-cash-stack position-absolute end-0 bottom-0 text-warning opacity-10" style={{ fontSize: '10rem', transform: 'translate(20%, 20%)' }}></i>
          </div>
        </motion.div>
      </div>

      <motion.div variants={item} className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '28px' }}>
        <div className="card-header bg-white p-4 d-flex justify-content-between align-items-center border-0">
          <h5 className="mb-0 fw-bold">Rapports Financiers</h5>
          <div className="nav nav-pills bg-light rounded-pill p-1">
            <button className="nav-link rounded-pill px-3 py-1 active small border-0 bg-transparent text-dark">Journalier</button>
            <button className="nav-link rounded-pill px-3 py-1 small border-0 bg-transparent text-muted">Mensuel</button>
            <button className="nav-link rounded-pill px-3 py-1 small border-0 bg-transparent text-muted">Annuel</button>
          </div>
        </div>
        <div className="card-body p-5">
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start">
               <h3 className="fw-bold mb-3">Analyse des flux</h3>
               <p className="text-muted mb-4">Générez des rapports détaillés pour visualiser l'activité financière de l'officine sur les périodes sélectionnées.</p>
               <div className="d-flex flex-column flex-md-row gap-3">
                 <button className="btn btn-dark rounded-pill px-4 py-3 fw-bold shadow-sm">
                   <i className="bi bi-file-earmark-pdf me-2"></i>Exporter PDF
                 </button>
                 <button className="btn btn-outline-dark rounded-pill px-4 py-3 fw-bold">
                   <i className="bi bi-file-earmark-spreadsheet me-2"></i>Exporter Excel
                 </button>
               </div>
            </div>
            <div className="col-md-6 text-center">
               <div className="bg-light p-5 rounded-circle d-inline-block shadow-inner mb-4">
                 <i className="bi bi-graph-up-arrow display-1 text-muted opacity-25"></i>
               </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ComptableDashboard;

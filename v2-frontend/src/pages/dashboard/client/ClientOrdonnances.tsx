import { useState, useEffect } from 'react';
import { ordonnancesAPI, STATIC_URL } from '../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

const ClientOrdonnances = () => {
  const [ordonnances, setOrdonnances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrdonnance, setSelectedOrdonnance] = useState<any>(null);

  useEffect(() => {
    loadOrdonnances();
  }, []);

  const loadOrdonnances = async () => {
    try {
      const res = await ordonnancesAPI.getClient();
      setOrdonnances(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors du chargement des ordonnances');
    } finally {
      setLoading(false);
    }
  };

  const handleConvertToCart = async (id: number) => {
    try {
      const res = await ordonnancesAPI.convertToCart(id);
      toast.success(res.data.message || 'Produits ajoutés au panier !', {
        icon: '🛒',
        duration: 5000
      });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la conversion');
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2 className="fw-bold">Mes Ordonnances Numériques</h2>
        <p className="text-muted small">Retrouvez toutes les prescriptions délivrées par vos pharmaciens et transformez-les en panier en un clic.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {ordonnances.length > 0 ? (
            <div className="row g-3">
              {ordonnances.map((ord) => (
                <motion.div 
                  layoutId={ord.id_ordonnance.toString()}
                  key={ord.id_ordonnance} 
                  className="col-md-6"
                >
                  <div className={`card border-0 shadow-sm p-4 h-100 rounded-4 transition-all cursor-pointer ${selectedOrdonnance?.id_ordonnance === ord.id_ordonnance ? 'ring-success border border-success' : 'hover-up'}`} onClick={() => setSelectedOrdonnance(ord)}>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="bg-success bg-opacity-10 text-success p-3 rounded-4">
                        <i className="bi bi-file-earmark-medical fs-3"></i>
                      </div>
                      <span className="badge bg-light text-dark border">
                        {new Date(ord.date_creation).toLocaleDateString()}
                      </span>
                    </div>
                    <h5 className="fw-bold mb-1">Prescription #{ord.id_ordonnance}</h5>
                    <p className="text-muted small mb-3">Délivrée par {ord.pharmacien?.prenom} {ord.pharmacien?.nom}</p>
                    
                    <div className="d-flex gap-2">
                       <button className="btn btn-success rounded-pill px-3 py-2 flex-grow-1 fw-bold small" onClick={(e) => { e.stopPropagation(); handleConvertToCart(ord.id_ordonnance); }}>
                         <i className="bi bi-cart-plus me-2"></i>Acheter
                       </button>
                       <button className="btn btn-light rounded-pill px-3 py-2 fw-bold small" onClick={() => setSelectedOrdonnance(ord)}>
                         <i className="bi bi-eye"></i>
                       </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-5 bg-white rounded-4 shadow-sm opacity-50">
              <i className="bi bi-file-earmark-x fs-1 mb-3 d-block"></i>
              <h5>Aucune ordonnance trouvée</h5>
              <p className="small">Consultez un pharmacien pour recevoir une prescription numérique.</p>
            </div>
          )}
        </div>

        <div className="col-lg-4">
          <AnimatePresence mode="wait">
            {selectedOrdonnance ? (
              <motion.div 
                key={selectedOrdonnance.id_ordonnance}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="card border-0 shadow-lg p-4 rounded-5 bg-white h-100"
              >
                <div className="text-center mb-4">
                  <div className="bg-success bg-opacity-10 d-inline-block p-4 rounded-circle mb-3">
                     <i className="bi bi-prescription2 fs-1 text-success"></i>
                  </div>
                  <h4 className="fw-bold">Détails Ordonnance</h4>
                  <p className="text-muted small">Pharmacien: Dr. {selectedOrdonnance.pharmacien?.prenom} {selectedOrdonnance.pharmacien?.nom}</p>
                </div>

                <div className="mb-4">
                  <h6 className="fw-bold text-uppercase small text-muted mb-3 border-bottom pb-2">Médicaments</h6>
                  <div className="d-grid gap-2">
                    {Array.isArray(selectedOrdonnance.contenu_json) && selectedOrdonnance.contenu_json.map((m: any, i: number) => (
                      <div key={i} className="p-3 bg-light rounded-4">
                        <div className="d-flex justify-content-between mb-1">
                          <span className="fw-bold">{m.name}</span>
                          <span className="badge bg-success bg-opacity-10 text-success">{m.dosage}</span>
                        </div>
                        <div className="small text-muted">{m.frequency} - Pendant {m.duration || selectedOrdonnance.duree_traitement}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h6 className="fw-bold text-uppercase small text-muted mb-2">Recommandations</h6>
                  <p className="small bg-info bg-opacity-10 p-3 rounded-4 border-start border-4 border-info">
                    {selectedOrdonnance.recommandations || "Aucune recommandation spécifique."}
                  </p>
                </div>

                <button className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow-sm" onClick={() => handleConvertToCart(selectedOrdonnance.id_ordonnance)}>
                   <i className="bi bi-cart-check-fill me-2"></i>Ajouter tout au panier
                </button>
              </motion.div>
            ) : (
              <div className="card border-0 shadow-sm p-5 text-center rounded-5 bg-light opacity-50 h-100 d-flex flex-column align-items-center justify-content-center">
                <i className="bi bi-arrow-left-circle fs-1 mb-3"></i>
                <p>Sélectionnez une ordonnance pour voir les détails et les médicaments prescrits.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ClientOrdonnances;

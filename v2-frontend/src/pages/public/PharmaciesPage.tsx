import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { pharmaciesAPI } from '../../services/api';
import { usePharmacie } from '../../context/PharmacieContext';
import { motion } from 'framer-motion';

interface Pharmacie {
  id_pharmacie: number;
  nom: string;
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  image_path?: string;
  statut: string;
}

const PharmaciesPage = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  
  const [pharmacies, setPharmacies] = useState<Pharmacie[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const { setPharmacieActive, pharmacieActive } = usePharmacie();

  useEffect(() => {
    fetchPharmacies();
  }, []);

  const fetchPharmacies = async () => {
    try {
      const response = await pharmaciesAPI.getAll();
      setPharmacies(response.data);
    } catch (error) {
      console.error('Erreur pharmacies:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPharmacies = pharmacies.filter(p => 
    p.nom.toLowerCase().includes(search.toLowerCase()) ||
    p.ville.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container py-5">
      <div className="row mb-5 text-center">
        <div className="col-12">
          <h1 className="display-4 fw-bold mb-3">Nos Pharmacies Partenaires</h1>
          <p className="text-muted lead mx-auto" style={{ maxWidth: '700px' }}>
            Choisissez votre pharmacie pour accéder à ses produits et services personnalisés.
          </p>
          <div className="col-md-6 mx-auto mt-4">
            <div className="input-group shadow-sm" style={{ borderRadius: '50px', overflow: 'hidden', border: '1px solid #eee' }}>
              <span className="input-group-text bg-white border-0 ps-4"><i className="bi bi-search text-success"></i></span>
              <input 
                type="text" 
                className="form-control border-0 py-3" 
                placeholder="Rechercher par nom ou ville..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {filteredPharmacies.map((p, index) => (
            <motion.div 
              className="col-md-6 col-lg-4" 
              key={p.id_pharmacie}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className={`card h-100 border-0 p-4 hover-up bg-white ${pharmacieActive?.id_pharmacie === p.id_pharmacie ? 'shadow' : 'shadow-sm'}`} 
                   style={{ 
                     borderRadius: '28px', 
                     cursor: 'pointer',
                     border: pharmacieActive?.id_pharmacie === p.id_pharmacie ? '2px solid #198754' : '2px solid transparent',
                     transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                   }}
                   onClick={() => setPharmacieActive(p)}>
                <div className="d-flex align-items-start gap-3 mb-3">
                   <div className={`${pharmacieActive?.id_pharmacie === p.id_pharmacie ? 'bg-success text-white' : 'bg-success bg-opacity-10 text-success'} rounded-4 d-flex align-items-center justify-content-center flex-shrink-0 transition-all`} style={{ width: '64px', height: '64px' }}>
                     <i className="bi bi-hospital fs-3"></i>
                   </div>
                   <div>
                     <h5 className="fw-bold mb-1 text-dark">{p.nom}</h5>
                     <div className="d-flex align-items-center gap-2">
                       <span className={`badge ${pharmacieActive?.id_pharmacie === p.id_pharmacie ? 'bg-success' : 'bg-success-subtle text-success'} rounded-pill`} style={{ fontSize: '0.65rem' }}>
                         {p.statut === 'OUVERT' ? 'Ouvert' : 'Ouvert'}
                       </span>
                       <small className="text-muted" style={{ fontSize: '0.8rem' }}><i className="bi bi-geo-alt me-1"></i>{p.ville}</small>
                     </div>
                   </div>
                </div>
                
                <div className="bg-light p-3 rounded-4 mb-4 mt-auto">
                  <div className="d-flex align-items-start gap-2 mb-2">
                    <i className="bi bi-pin-map text-success mt-1" style={{ fontSize: '0.85rem' }}></i>
                    <small className="text-muted lh-sm" style={{ fontSize: '0.85rem' }}>{p.adresse}</small>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-telephone text-success" style={{ fontSize: '0.85rem' }}></i>
                    <small className="text-dark fw-semibold" style={{ fontSize: '0.85rem' }}>{p.telephone}</small>
                  </div>
                </div>

                <button className={`btn w-100 rounded-pill py-2 fw-bold ${pharmacieActive?.id_pharmacie === p.id_pharmacie ? 'btn-success shadow-sm' : 'btn-light text-success hover-bg-success hover-text-white transition-all'}`}>
                  {pharmacieActive?.id_pharmacie === p.id_pharmacie ? (
                    <><i className="bi bi-check-circle-fill me-2"></i> Sélectionnée</>
                  ) : (
                    'Choisir cette pharmacie'
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && filteredPharmacies.length === 0 && (
        <div className="text-center py-5 opacity-50">
          <i className="bi bi-search fs-1 mb-3 d-block"></i>
          <h4>Aucune pharmacie trouvée</h4>
        </div>
      )}
    </div>
  );
};

export default PharmaciesPage;

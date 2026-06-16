import { useState, useEffect } from 'react';
import { pharmaciesAPI } from '../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

interface Pharmacy {
  id_pharmacie: number;
  nom: string;
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  statut: string;
  date_creation: string;
}

const AdminPharmacies = () => {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ nom: '', adresse: '', ville: '', telephone: '', email: '' });

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await pharmaciesAPI.getAll();
      setPharmacies(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await pharmaciesAPI.create(form);
      setShowModal(false);
      load();
    } catch (err) { alert('Erreur lors de la création'); }
  };

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Gestion des Pharmacies</h2>
          <p className="text-muted small">Enregistrez et gérez les établissements partenaires.</p>
        </div>
        <button className="btn btn-success rounded-pill px-4 shadow-sm" onClick={() => setShowModal(true)}>
          <i className="bi bi-plus-lg me-2"></i> Enregistrer une Pharmacie
        </button>
      </div>

      <div className="row g-4">
        {pharmacies.map(p => (
          <div className="col-md-6 col-lg-4" key={p.id_pharmacie}>
            <div className="card border-0 shadow-sm p-4 h-100" style={{ borderRadius: '24px' }}>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div className="bg-success bg-opacity-10 p-3 rounded-4">
                  <i className="bi bi-hospital fs-3 text-success"></i>
                </div>
                <span className={`badge rounded-pill px-3 py-2 ${p.statut === 'active' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                  {p.statut.toUpperCase()}
                </span>
              </div>
              <h5 className="fw-bold mb-1">{p.nom}</h5>
              <p className="text-muted small mb-3"><i className="bi bi-geo-alt me-1"></i> {p.ville}, {p.adresse}</p>
              
              <div className="bg-light p-3 rounded-3 mb-3">
                 <div className="small text-muted mb-1"><i className="bi bi-telephone me-2"></i> {p.telephone}</div>
                 <div className="small text-muted"><i className="bi bi-envelope me-2"></i> {p.email}</div>
              </div>

              <div className="mt-auto d-flex gap-2">
                <button className="btn btn-outline-dark flex-grow-1 rounded-pill btn-sm">Gérer</button>
                <button className="btn btn-light rounded-circle p-2"><i className="bi bi-gear"></i></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)', zIndex: 1060 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '28px' }}>
                <div className="modal-header border-0 p-4 pb-0">
                  <h5 className="modal-title fw-bold">Nouvelle Pharmacie</h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-muted">NOM DE L'ÉTABLISSEMENT</label>
                      <input type="text" className="form-control bg-light border-0 py-3 rounded-4" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
                    </div>
                    <div className="row g-3 mb-3">
                       <div className="col-6">
                         <label className="form-label small fw-bold text-muted">VILLE</label>
                         <input type="text" className="form-control bg-light border-0 py-3 rounded-4" value={form.ville} onChange={e => setForm({ ...form, ville: e.target.value })} required />
                       </div>
                       <div className="col-6">
                         <label className="form-label small fw-bold text-muted">TÉLÉPHONE</label>
                         <input type="text" className="form-control bg-light border-0 py-3 rounded-4" value={form.telephone} onChange={e => setForm({ ...form, telephone: e.target.value })} required />
                       </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-muted">ADRESSE PRÉCISE</label>
                      <input type="text" className="form-control bg-light border-0 py-3 rounded-4" value={form.adresse} onChange={e => setForm({ ...form, adresse: e.target.value })} required />
                    </div>
                    <div className="mb-4">
                      <label className="form-label small fw-bold text-muted">EMAIL DE CONTACT</label>
                      <input type="email" className="form-control bg-light border-0 py-3 rounded-4" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <button type="submit" className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow-sm">Créer la pharmacie</button>
                  </form>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminPharmacies;

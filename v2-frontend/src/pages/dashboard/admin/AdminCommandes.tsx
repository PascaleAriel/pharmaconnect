import { useState, useEffect } from 'react';
import { ordersAPI } from '../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

interface Order { 
  id_commande: number; 
  datecommande: string; 
  statutcommande: string; 
  total: number; 
  methode_paiement: string; 
  utilisateur: any; 
  detailscommande: any[]; 
  livraison: any[]; 
}

const AdminCommandes = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const res = await ordersAPI.getAll(); setOrders(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id: number, status: string) => {
    try { await ordersAPI.updateStatus(id, status); load(); if(selectedOrder) setSelectedOrder(null); }
    catch (err) { alert('Erreur'); }
  };

  const statusMap: any = {
    'en_attente': { label: 'En attente', color: 'warning', icon: 'bi-clock' },
    'en_cours': { label: 'En préparation', color: 'info', icon: 'bi-box-seam' },
    'terminee': { label: 'Terminée', color: 'success', icon: 'bi-check-circle' },
    'annulee': { label: 'Annulée', color: 'danger', icon: 'bi-x-circle' },
  };

  const filtered = orders.filter(o => !filter || o.statutcommande === filter);

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Suivi des Commandes</h2>
          <p className="text-muted small">Gérez les flux de commandes et les livraisons en temps réel.</p>
        </div>
        <select 
          className="form-select rounded-pill px-4 border-0 shadow-sm w-auto" 
          value={filter} 
          onChange={e => setFilter(e.target.value)}
          style={{ backgroundColor: '#fff' }}
        >
          <option value="">Tous les statuts</option>
          {Object.keys(statusMap).map(s => <option key={s} value={s}>{statusMap[s].label}</option>)}
        </select>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: '24px' }}>
        <div className="card-body p-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr className="small text-muted">
                  <th className="border-0 rounded-start ps-4">COMMANDE</th>
                  <th className="border-0">CLIENT</th>
                  <th className="border-0">DATE</th>
                  <th className="border-0">TOTAL</th>
                  <th className="border-0">STATUT</th>
                  <th className="border-0 rounded-end text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id_commande}>
                    <td className="ps-4 fw-bold">#{o.id_commande}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <img src={`https://ui-avatars.com/api/?name=${o.utilisateur?.nom}&background=random`} className="rounded-circle me-2" style={{ width: 30, height: 30 }} alt="" />
                        <span>{o.utilisateur?.prenom} {o.utilisateur?.nom}</span>
                      </div>
                    </td>
                    <td className="text-muted small">{new Date(o.datecommande).toLocaleDateString('fr-FR')}</td>
                    <td className="fw-bold">{Number(o.total).toLocaleString('fr-FR')} FCFA</td>
                    <td>
                      <span className={`badge rounded-pill px-3 py-2 bg-${statusMap[o.statutcommande]?.color || 'secondary'}-subtle text-${statusMap[o.statutcommande]?.color || 'secondary'} border border-${statusMap[o.statutcommande]?.color || 'secondary'}-subtle`}>
                         <i className={`bi ${statusMap[o.statutcommande]?.icon} me-1`}></i>
                         {statusMap[o.statutcommande]?.label || o.statutcommande}
                      </span>
                    </td>
                    <td className="text-center">
                      <div className="d-flex justify-content-center gap-1">
                        <button className="btn btn-sm btn-light rounded-circle p-2" onClick={() => setSelectedOrder(o)}>
                          <i className="bi bi-eye"></i>
                        </button>
                        {o.statutcommande === 'en_attente' && (
                          <button className="btn btn-sm btn-success rounded-pill px-3" onClick={() => updateStatus(o.id_commande, 'en_cours')}>
                            Préparer
                          </button>
                        )}
                        {o.statutcommande === 'en_cours' && (
                          <button className="btn btn-sm btn-primary rounded-pill px-3" onClick={() => updateStatus(o.id_commande, 'terminee')}>
                            Finaliser
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)', zIndex: 1060 }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '24px' }}>
                <div className="modal-header border-0 p-4 pb-0">
                  <h5 className="modal-title fw-bold">Détails Commande #{selectedOrder.id_commande}</h5>
                  <button type="button" className="btn-close" onClick={() => setSelectedOrder(null)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="row mb-4">
                    <div className="col-md-6">
                       <h6 className="small text-muted fw-bold mb-2">CLIENT</h6>
                       <div className="p-3 bg-light rounded-3">
                         <div className="fw-bold">{selectedOrder.utilisateur?.prenom} {selectedOrder.utilisateur?.nom}</div>
                         <div className="small">{selectedOrder.utilisateur?.email}</div>
                         <div className="small">{selectedOrder.utilisateur?.telephone}</div>
                       </div>
                    </div>
                    <div className="col-md-6">
                       <h6 className="small text-muted fw-bold mb-2">INFOS</h6>
                       <div className="p-3 bg-light rounded-3">
                         <div>Date: {new Date(selectedOrder.datecommande).toLocaleString('fr-FR')}</div>
                         <div>Paiement: <span className="badge bg-white text-dark border">{selectedOrder.methode_paiement}</span></div>
                         <div className="mt-2">Statut: <span className={`text-${statusMap[selectedOrder.statutcommande].color} fw-bold`}>{statusMap[selectedOrder.statutcommande].label}</span></div>
                       </div>
                    </div>
                  </div>

                  <h6 className="small text-muted fw-bold mb-2">ARTICLES</h6>
                  <div className="table-responsive bg-light rounded-3 p-2">
                    <table className="table table-borderless align-middle mb-0">
                      <thead>
                        <tr className="small text-muted border-bottom">
                          <th>Produit</th>
                          <th className="text-center">Quantité</th>
                          <th className="text-end">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.detailscommande?.map((d: any, idx: number) => (
                          <tr key={idx}>
                            <td>{d.produit?.nomproduit || 'Produit inconnu'}</td>
                            <td className="text-center">{d.quantite}</td>
                            <td className="text-end fw-bold">{Number(d.totalcommande).toLocaleString('fr-FR')} FCFA</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-top">
                          <td colSpan={2} className="text-end fw-bold pt-3">TOTAL GÉNÉRAL</td>
                          <td className="text-end fw-bold text-success fs-5 pt-3">{Number(selectedOrder.total).toLocaleString('fr-FR')} FCFA</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
                <div className="modal-footer border-0 p-4 pt-0">
                   {selectedOrder.statutcommande === 'en_attente' && (
                     <button className="btn btn-success rounded-pill px-4" onClick={() => updateStatus(selectedOrder.id_commande, 'en_cours')}>Démarrer la préparation</button>
                   )}
                   {selectedOrder.statutcommande === 'en_cours' && (
                     <button className="btn btn-primary rounded-pill px-4" onClick={() => updateStatus(selectedOrder.id_commande, 'terminee')}>Marquer comme terminée</button>
                   )}
                   <button className="btn btn-light rounded-pill px-4" onClick={() => setSelectedOrder(null)}>Fermer</button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminCommandes;

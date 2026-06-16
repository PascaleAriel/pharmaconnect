import { useState, useEffect } from 'react';
import { ordersAPI } from '../../../services/api';

const PharmacienVentesLigne = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => { load(); }, []);
  const load = async () => {
    try {
      const res = await ordersAPI.getAll();
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await ordersAPI.updateStatus(id, status);
      load();
      if (selectedOrder?.id_commande === id) {
        setSelectedOrder(null);
      }
    } catch (err) {
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  const statusMap: Record<string, { label: string; color: string }> = {
    'en_attente': { label: 'À Valider', color: 'warning' },
    'validee': { label: 'Validée', color: 'primary' },
    'en_preparation': { label: 'En préparation', color: 'info' },
    'en_livraison': { label: 'En livraison', color: 'info' },
    'disponible_retrait': { label: 'Prêt pour retrait', color: 'info' },
    'terminee': { label: 'Terminée', color: 'success' },
    'annulee': { label: 'Annulée', color: 'danger' },
    'rejetee': { label: 'Rejetée', color: 'secondary' }
  };

  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Ventes en Ligne</h2>
          <p className="text-muted mb-0">Gérez les commandes reçues via la plateforme.</p>
        </div>
        <button className="btn btn-light rounded-pill px-4" onClick={load}>
          <i className="bi bi-arrow-clockwise me-2"></i>Actualiser
        </button>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="px-4 py-3 border-0">Commande</th>
                    <th className="py-3 border-0">Client</th>
                    <th className="py-3 border-0">Mode</th>
                    <th className="py-3 border-0">Total</th>
                    <th className="py-3 border-0">Statut</th>
                    <th className="px-4 py-3 border-0 text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => {
                    const st = statusMap[o.statutcommande] || { label: o.statutcommande, color: 'secondary' };
                    return (
                      <tr key={o.id_commande} style={{ cursor: 'pointer' }} onClick={() => setSelectedOrder(o)}>
                        <td className="px-4 py-3">
                          <span className="fw-bold">#{o.id_commande}</span>
                          <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>{new Date(o.datecommande).toLocaleDateString()}</small>
                        </td>
                        <td>
                          <div className="fw-bold small">{o.utilisateur?.prenom} {o.utilisateur?.nom}</div>
                          <small className="text-muted" style={{ fontSize: '0.7rem' }}>{o.utilisateur?.telephone}</small>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border rounded-pill">
                            {o.livraison?.[0]?.modelivraison === 'livraison' ? <i className="bi bi-truck me-1"></i> : <i className="bi bi-shop me-1"></i>}
                            {o.livraison?.[0]?.modelivraison || 'Retrait'}
                          </span>
                        </td>
                        <td className="fw-bold text-success">{Number(o.total).toLocaleString()} FCFA</td>
                        <td>
                          <span className={`badge bg-${st.color} rounded-pill px-3 py-2`}>{st.label}</span>
                        </td>
                        <td className="px-4 py-3 text-end">
                          <button className="btn btn-light btn-sm rounded-circle" onClick={(e) => { e.stopPropagation(); setSelectedOrder(o); }}>
                            <i className="bi bi-eye"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-5 text-muted">Aucune commande pour le moment.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          {selectedOrder ? (
            <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top" style={{ top: '20px' }}>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0">Détails #{selectedOrder.id_commande}</h5>
                <button className="btn-close" onClick={() => setSelectedOrder(null)}></button>
              </div>

              <div className="mb-4">
                <small className="text-muted d-block mb-2 uppercase fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>CLIENT</small>
                <div className="d-flex align-items-center gap-3 bg-light p-3 rounded-4">
                  <div className="bg-white rounded-circle p-2 shadow-sm"><i className="bi bi-person text-success"></i></div>
                  <div>
                    <div className="fw-bold">{selectedOrder.utilisateur?.prenom} {selectedOrder.utilisateur?.nom}</div>
                    <small className="text-muted">{selectedOrder.utilisateur?.telephone}</small>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <small className="text-muted d-block mb-2 uppercase fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>LIVRAISON</small>
                <div className="bg-light p-3 rounded-4">
                  <div className="fw-bold small mb-1">{selectedOrder.livraison?.[0]?.modelivraison === 'livraison' ? 'Livraison à domicile' : 'Retrait en pharmacie'}</div>
                  {selectedOrder.livraison?.[0]?.adresse_detaillee && (
                    <div className="text-muted small"><i className="bi bi-geo-alt me-1"></i>{selectedOrder.livraison[0].adresse_detaillee}</div>
                  )}
                  {selectedOrder.livraison?.[0]?.notes_livraison && (
                    <div className="mt-2 p-2 bg-white rounded-3 small border border-dashed text-muted">
                      <i className="bi bi-info-circle me-1"></i>{selectedOrder.livraison[0].notes_livraison}
                    </div>
                  )}
                </div>
              </div>

              {selectedOrder.ordonnance_path && (
                <div className="mb-4">
                  <small className="text-muted d-block mb-2 uppercase fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>ORDONNANCE</small>
                  <div className="bg-danger bg-opacity-10 p-3 rounded-4 border border-danger border-opacity-25">
                    <p className="small text-danger fw-bold mb-2"><i className="bi bi-file-earmark-medical me-1"></i>Document fourni</p>
                    <a href={`http://localhost:3001/${selectedOrder.ordonnance_path}`} target="_blank" rel="noreferrer" className="btn btn-danger btn-sm w-100 rounded-pill">
                      <i className="bi bi-eye me-2"></i>Voir l'ordonnance
                    </a>
                  </div>
                </div>
              )}

              <div className="mb-4">
                <small className="text-muted d-block mb-2 uppercase fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>PRODUITS</small>
                <div className="d-grid gap-2">
                  {selectedOrder.detailscommande?.map((d: any, i: number) => (
                    <div key={i} className="d-flex justify-content-between small py-1 border-bottom border-light">
                      <span>{d.produit?.nomproduit} <span className="text-muted">x{d.quantite}</span></span>
                      <span className="fw-bold">{Number(d.totalcommande).toLocaleString()} FCFA</span>
                    </div>
                  ))}
                  <div className="d-flex justify-content-between fw-bold text-success mt-2">
                    <span>Total</span>
                    <span>{Number(selectedOrder.total).toLocaleString()} FCFA</span>
                  </div>
                </div>
              </div>

              <div className="d-grid gap-2">
                {selectedOrder.statutcommande === 'en_attente' && (
                  <>
                    <button className="btn btn-success rounded-pill py-2 fw-bold" onClick={() => updateStatus(selectedOrder.id_commande, 'validee')}>
                      Accepter la commande
                    </button>
                    <button className="btn btn-outline-danger rounded-pill py-2 fw-bold" onClick={() => updateStatus(selectedOrder.id_commande, 'rejetee')}>
                      Rejeter
                    </button>
                  </>
                )}
                {selectedOrder.statutcommande === 'validee' && (
                  <button className="btn btn-primary rounded-pill py-2 fw-bold" onClick={() => updateStatus(selectedOrder.id_commande, 'en_preparation')}>
                    Mettre en préparation
                  </button>
                )}
                {selectedOrder.statutcommande === 'en_preparation' && (
                  <button className="btn btn-info text-white rounded-pill py-2 fw-bold" 
                    onClick={() => updateStatus(selectedOrder.id_commande, selectedOrder.livraison?.[0]?.modelivraison === 'livraison' ? 'en_livraison' : 'disponible_retrait')}>
                    Prêt pour {selectedOrder.livraison?.[0]?.modelivraison === 'livraison' ? 'Livraison' : 'Retrait'}
                  </button>
                )}
                {(selectedOrder.statutcommande === 'en_livraison' || selectedOrder.statutcommande === 'disponible_retrait') && (
                  <button className="btn btn-success rounded-pill py-2 fw-bold" onClick={() => updateStatus(selectedOrder.id_commande, 'terminee')}>
                    Marquer comme terminée
                  </button>
                )}
                {['terminee', 'annulee', 'rejetee'].includes(selectedOrder.statutcommande) && (
                  <div className="alert alert-light border-0 rounded-4 text-center py-2 mb-0">
                    <small className="text-muted fw-bold">Commande {statusMap[selectedOrder.statutcommande]?.label}</small>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-light bg-opacity-50">
              <i className="bi bi-info-circle text-muted mb-3" style={{ fontSize: '2rem', opacity: 0.3 }}></i>
              <p className="text-muted mb-0">Sélectionnez une commande pour voir les détails et agir.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PharmacienVentesLigne;

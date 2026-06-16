import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ordersAPI, panierAPI } from '../../../services/api';
import { generateInvoicePDF } from '../../../utils/pdfGenerator';

interface Order {
  id_commande: number;
  id_pharmacie: number;
  datecommande: string;
  statutcommande: string;
  total: number;
  methode_paiement: string;
  detailscommande: any[];
  livraison: any[];
  pharmacie: any;
}

const ClientHistorique = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [reordering, setReordering] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    try {
      const res = await ordersAPI.getClient();
      setOrders(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const cancelOrder = async (id: number) => {
    if (!confirm('Voulez-vous vraiment annuler cette commande ?')) return;
    try {
      await ordersAPI.cancel(id);
      loadOrders();
    } catch (err) { alert('Erreur lors de l\'annulation'); }
  };

  const handleReorder = async (order: Order) => {
    setReordering(order.id_commande);
    try {
      // Clear cart first or just add? Let's clear for a clean re-order
      await panierAPI.clear(order.id_pharmacie);
      for (const detail of order.detailscommande) {
        await panierAPI.addItem(order.id_pharmacie, detail.id_produit, detail.quantite);
      }
      navigate(`/client/panier?id=${order.id_pharmacie}`);
    } catch (err) {
      alert('Erreur lors du renouvellement de la commande.');
    } finally {
      setReordering(null);
    }
  };

  const statusMap: Record<string, { label: string; color: string; icon: string; progress: number }> = {
    'en_attente': { label: 'En attente', color: 'warning', icon: 'bi-clock', progress: 10 },
    'validee': { label: 'Validée', color: 'primary', icon: 'bi-check-circle', progress: 25 },
    'en_preparation': { label: 'En préparation', color: 'info', icon: 'bi-box-seam', progress: 50 },
    'en_livraison': { label: 'En livraison', color: 'info', icon: 'bi-truck', progress: 75 },
    'disponible_retrait': { label: 'Disponible', color: 'info', icon: 'bi-shop', progress: 75 },
    'terminee': { label: 'Terminée', color: 'success', icon: 'bi-check-all', progress: 100 },
    'annulee': { label: 'Annulée', color: 'danger', icon: 'bi-x-circle', progress: 0 },
    'rejetee': { label: 'Rejetée', color: 'secondary', icon: 'bi-slash-circle', progress: 0 }
  };

  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif" }}>
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h2 className="fw-bold mb-1">Mes Commandes</h2>
          <p className="text-muted mb-0">Suivez vos achats et renouvelez vos commandes en un clic.</p>
        </div>
        <Link to="/pharmacies" className="btn btn-success rounded-pill px-4 shadow-sm">
          <i className="bi bi-plus-lg me-2"></i>Nouvelle commande
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
          <div className="mb-4">
            <i className="bi bi-bag-x text-success opacity-25" style={{ fontSize: '5rem' }}></i>
          </div>
          <h4 className="fw-bold">Aucune commande ici</h4>
          <p className="text-muted mx-auto" style={{ maxWidth: '400px' }}>
            Vous n'avez pas encore effectué de commandes dans cette pharmacie. 
            Explorez nos produits pour commencer vos achats.
          </p>
          <div className="d-flex gap-3 justify-content-center mt-4">
            <Link to="/pharmacies" className="btn btn-outline-success rounded-pill px-4">Changer de pharmacie</Link>
            <Link to={`/client/commander?id=${new URLSearchParams(window.location.search).get('id')}`} className="btn btn-success rounded-pill px-4 shadow-sm">Parcourir les produits</Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {orders.map(order => {
            const st = statusMap[order.statutcommande] || statusMap['en_attente'];
            const isCompleted = order.statutcommande === 'terminee';
            const isCancellable = order.statutcommande === 'en_attente';

            return (
              <div className="col-lg-6" key={order.id_commande}>
                <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
                  <div className={`card-header bg-${st.color} bg-opacity-10 border-0 p-4 d-flex justify-content-between align-items-center`}>
                    <div>
                      <span className="text-muted small d-block mb-1">Commande</span>
                      <h5 className="fw-bold mb-0">#{order.id_commande}</h5>
                    </div>
                    <div className="text-end">
                      <span className={`badge bg-${st.color} rounded-pill px-3 py-2`}>
                        <i className={`bi ${st.icon} me-1`}></i> {st.label}
                      </span>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    {/* Status Progress Bar */}
                    {st.progress > 0 && st.progress < 100 && (
                      <div className="mb-4">
                        <div className="d-flex justify-content-between mb-1">
                          <small className="fw-bold text-muted">Progression</small>
                          <small className="fw-bold text-success">{st.progress}%</small>
                        </div>
                        <div className="progress rounded-pill" style={{ height: 6 }}>
                          <div className={`progress-bar bg-success progress-bar-striped progress-bar-animated`} style={{ width: `${st.progress}%` }}></div>
                        </div>
                      </div>
                    )}

                    <div className="row g-3 mb-4">
                      <div className="col-6">
                        <small className="text-muted d-block">Date</small>
                        <span className="fw-bold small">{new Date(order.datecommande).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                      <div className="col-6">
                        <small className="text-muted d-block">Pharmacie</small>
                        <span className="fw-bold small text-truncate d-block">{order.pharmacie?.nom || 'Pharmacie'}</span>
                      </div>
                      <div className="col-6">
                        <small className="text-muted d-block">Mode</small>
                        <span className="fw-bold small capitalize">{order.livraison?.[0]?.modelivraison || 'Standard'}</span>
                      </div>
                      <div className="col-6 text-end">
                        <small className="text-muted d-block">Total</small>
                        <span className="fw-bold text-success fs-5">{Number(order.total).toLocaleString()} FCFA</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="d-flex gap-2 mb-3">
                      <button className="btn btn-light rounded-pill flex-grow-1 py-2 fw-bold small"
                        onClick={() => setExpandedOrder(expandedOrder === order.id_commande ? null : order.id_commande)}>
                        <i className={`bi ${expandedOrder === order.id_commande ? 'bi-chevron-up' : 'bi-list-ul'} me-2`}></i>
                        {expandedOrder === order.id_commande ? 'Masquer détails' : 'Détails'}
                      </button>
                      
                      <button className="btn btn-success bg-opacity-10 text-success border-0 rounded-pill flex-grow-1 py-2 fw-bold small"
                        onClick={() => handleReorder(order)} disabled={reordering === order.id_commande}>
                        {reordering === order.id_commande ? (
                          <span className="spinner-border spinner-border-sm"></span>
                        ) : (
                          <><i className="bi bi-arrow-repeat me-2"></i>Renouveler</>
                        )}
                      </button>
                    </div>

                    {/* Details Expansion */}
                    {expandedOrder === order.id_commande && (
                      <div className="bg-light rounded-4 p-3 mt-3">
                        <table className="table table-sm table-borderless mb-0">
                          <thead>
                            <tr className="text-muted"><th className="small">Produit</th><th className="small text-center">Qté</th><th className="small text-end">Prix</th></tr>
                          </thead>
                          <tbody>
                            {order.detailscommande?.map((d, i) => (
                              <tr key={i}>
                                <td className="small fw-bold">{d.produit?.nomproduit}</td>
                                <td className="small text-center">{d.quantite}</td>
                                <td className="small text-end fw-bold">{Number(d.totalcommande).toLocaleString()} FCFA</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  
                  {(isCompleted || isCancellable) && (
                    <div className="card-footer bg-white border-0 p-4 pt-0 d-flex gap-2">
                      {isCompleted && (
                        <button className="btn btn-outline-primary rounded-pill flex-grow-1 py-2 fw-bold small" onClick={() => generateInvoicePDF(order)}>
                          <i className="bi bi-file-earmark-pdf me-2"></i>Facture PDF
                        </button>
                      )}
                      {isCancellable && (
                        <button className="btn btn-outline-danger rounded-pill flex-grow-1 py-2 fw-bold small" onClick={() => cancelOrder(order.id_commande)}>
                          <i className="bi bi-trash me-2"></i>Annuler la commande
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientHistorique;

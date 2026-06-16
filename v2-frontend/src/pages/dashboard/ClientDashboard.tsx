import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ordersAPI } from '../../services/api';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({ ordersCount: 0, pharmaciesVisited: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const ordersRes = await ordersAPI.getClient();
      setRecentOrders(ordersRes.data.slice(0, 5));
      setStats({
        ordersCount: ordersRes.data.length,
        pharmaciesVisited: new Set(ordersRes.data.map((o: any) => o.id_pharmacie)).size
      });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const ActionCard = ({ icon, title, label, link, color }: any) => (
    <div className="col-6 col-md-4 col-lg-2">
      <Link to={link} className="text-decoration-none h-100 d-block">
        <div className="card h-100 border-0 shadow-sm p-3 text-center transition-all hover-up rounded-4">
          <div className={`bg-${color} bg-opacity-10 text-${color} p-3 rounded-4 d-inline-block mb-3 mx-auto`} style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className={`bi ${icon} fs-4`}></i>
          </div>
          <h6 className="fw-bold text-dark mb-1 small">{title}</h6>
          <small className="text-muted" style={{ fontSize: '0.65rem' }}>{label}</small>
        </div>
      </Link>
    </div>
  );

  const statusMap: Record<string, { label: string; color: string }> = {
    'en_attente': { label: 'En attente', color: 'warning' },
    'validee': { label: 'Validée', color: 'primary' },
    'en_preparation': { label: 'Préparation', color: 'info' },
    'en_livraison': { label: 'En livraison', color: 'info' },
    'disponible_retrait': { label: 'Prête', color: 'info' },
    'terminee': { label: 'Terminée', color: 'success' },
    'annulee': { label: 'Annulée', color: 'danger' },
    'rejetee': { label: 'Rejetée', color: 'secondary' }
  };

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif" }}>
      <div className="mb-5">
        <h2 className="fw-bold text-dark">Mon Espace Santé</h2>
        <p className="text-muted">Gérez vos commandes et communiquez avec vos pharmacies en toute simplicité.</p>
      </div>

      {/* Actions Rapides */}
      <div className="row g-3 mb-5">
        <ActionCard icon="bi-search" title="Rechercher" label="Pharmacies" link="/pharmacies" color="success" />
        <ActionCard icon="bi-bag-check" title="Commandes" label="Historique" link="/client/historique" color="primary" />
        <ActionCard icon="bi-cart3" title="Panier" label="Articles" link="/client/panier" color="warning" />
        <ActionCard icon="bi-chat-dots" title="Messages" label="Conversations" link="/client/messagerie" color="info" />
        <ActionCard icon="bi-person-circle" title="Profil" label="Paramètres" link="/client/profil" color="dark" />
        <ActionCard icon="bi-hospital" title="Market" label="Explorer" link="/" color="danger" />
      </div>

      <div className="row g-4">
        {/* Statistics & Orders */}
        <div className="col-lg-8">
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm p-4 rounded-4 bg-success text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h1 className="fw-bold mb-0">{stats.ordersCount}</h1>
                    <p className="mb-0 opacity-75">Commandes passées</p>
                  </div>
                  <i className="bi bi-bag-check fs-1 opacity-25"></i>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card border-0 shadow-sm p-4 rounded-4 bg-primary text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h1 className="fw-bold mb-0">{stats.pharmaciesVisited}</h1>
                    <p className="mb-0 opacity-75">Pharmacies partenaires</p>
                  </div>
                  <i className="bi bi-hospital fs-1 opacity-25"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm p-4 rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">Commandes Récentes</h5>
              <Link to="/client/historique" className="text-success text-decoration-none small fw-bold">Voir tout <i className="bi bi-arrow-right ms-1"></i></Link>
            </div>
            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-success"></div></div>
            ) : recentOrders.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle border-0">
                  <thead className="bg-light">
                    <tr className="text-muted small">
                      <th className="border-0 px-3">ID</th>
                      <th className="border-0">PHARMACIE</th>
                      <th className="border-0">MONTANT</th>
                      <th className="border-0">STATUT</th>
                      <th className="border-0"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order: any) => {
                      const st = statusMap[order.statutcommande] || { label: order.statutcommande, color: 'secondary' };
                      return (
                        <tr key={order.id_commande} className="border-bottom border-light">
                          <td className="fw-bold px-3 py-3">#{order.id_commande}</td>
                          <td>
                            <div className="small fw-bold">{order.pharmacie?.nom}</div>
                            <small className="text-muted" style={{ fontSize: '0.65rem' }}>{new Date(order.datecommande).toLocaleDateString()}</small>
                          </td>
                          <td className="fw-bold text-success small">{Number(order.total).toLocaleString()} FCFA</td>
                          <td>
                            <span className={`badge rounded-pill px-3 py-1 bg-${st.color} bg-opacity-10 text-${st.color}`} style={{ fontSize: '0.65rem' }}>
                              {st.label}
                            </span>
                          </td>
                          <td className="text-end px-3">
                             <Link to="/client/historique" className="btn btn-light btn-sm rounded-circle"><i className="bi bi-chevron-right"></i></Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-bag-x fs-1 opacity-25"></i>
                <p className="mt-3">Vous n'avez pas encore passé de commande.</p>
                <Link to="/pharmacies" className="btn btn-success rounded-pill px-4 mt-2 shadow-sm">Découvrir les pharmacies</Link>
              </div>
            )}
          </div>
        </div>

        {/* Side Panels */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 bg-success text-white mb-4 rounded-4 position-relative overflow-hidden">
            <div className="position-relative" style={{ zIndex: 1 }}>
              <div className="d-flex align-items-center gap-2 mb-4">
                 <div className="bg-white rounded-circle p-1" style={{ width: 32, height: 32 }}>
                    <img src="/pc-ai.png" className="w-100 h-100 object-fit-contain" alt="" />
                 </div>
                 <h5 className="fw-bold mb-0">Assistant Santé IA</h5>
              </div>
              <p className="small mb-4 opacity-75">Posez vos questions sur vos traitements, analysez vos symptômes ou demandez des conseils de prévention à notre IA intelligente.</p>
              <div className="bg-white bg-opacity-10 p-3 rounded-4 mb-4">
                 <ul className="list-unstyled small mb-0">
                    <li className="mb-2"><i className="bi bi-check2-circle me-2"></i> Conseils bien-être</li>
                    <li className="mb-2"><i className="bi bi-check2-circle me-2"></i> Explication traitements</li>
                    <li><i className="bi bi-check2-circle me-2"></i> Orientation médicale</li>
                 </ul>
              </div>
              <button className="btn btn-white w-100 rounded-pill fw-bold py-2 shadow-sm bg-white text-success border-0" onClick={() => (window as any).toggleAI?.()}>Discuter avec l'IA</button>
            </div>
            <i className="bi bi-robot position-absolute bottom-0 end-0 me-n3 mb-n3 text-white opacity-10" style={{ fontSize: '8rem' }}></i>
          </div>

          <div className="card border-0 shadow-sm p-4 rounded-4">
            <h5 className="fw-bold mb-4">Besoin d'aide ?</h5>
            <div className="d-grid gap-3">
               <div className="d-flex align-items-center gap-3 p-2 rounded-4 bg-light transition-all cursor-pointer">
                  <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-4">
                    <i className="bi bi-question-circle fs-4"></i>
                  </div>
                  <div>
                     <h6 className="fw-bold mb-0 small">Centre d'aide</h6>
                     <small className="text-muted" style={{ fontSize: '0.7rem' }}>FAQ et support</small>
                  </div>
               </div>
               <div className="d-flex align-items-center gap-3 p-2 rounded-4 bg-light transition-all cursor-pointer">
                  <div className="bg-danger bg-opacity-10 text-danger p-3 rounded-4">
                    <i className="bi bi-telephone-outbound fs-4"></i>
                  </div>
                  <div>
                     <h6 className="fw-bold mb-0 small">Urgences</h6>
                     <small className="text-muted" style={{ fontSize: '0.7rem' }}>Numéros utiles</small>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;

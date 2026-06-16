import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { panierAPI, pharmaciesAPI } from '../../../services/api';

const ClientPanier = () => {
  const [searchParams] = useSearchParams();
  const pharmacieId = parseInt(searchParams.get('id') || '0');
  const navigate = useNavigate();

  const [panier, setPanier] = useState<any>(null);
  const [pharmacy, setPharmacy] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  useEffect(() => {
    if (pharmacieId) loadData();
  }, [pharmacieId]);

  const loadData = async () => {
    try {
      const [panierRes, pharmaRes] = await Promise.all([
        panierAPI.get(pharmacieId),
        pharmaciesAPI.getOne(pharmacieId),
      ]);
      setPanier(panierRes.data);
      setPharmacy(pharmaRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateQty = async (productId: number, qty: number) => {
    setUpdating(productId);
    try {
      const res = await panierAPI.updateItem(pharmacieId, productId, qty);
      setPanier(res.data);
    } catch (err) { console.error(err); }
    finally { setUpdating(null); }
  };

  const removeItem = async (productId: number) => {
    setUpdating(productId);
    try {
      const res = await panierAPI.removeItem(pharmacieId, productId);
      setPanier(res.data);
    } catch (err) { console.error(err); }
    finally { setUpdating(null); }
  };

  const clearCart = async () => {
    if (!confirm('Voulez-vous vraiment vider votre panier ?')) return;
    try {
      await panierAPI.clear(pharmacieId);
      setPanier({ ...panier, items: [] });
    } catch (err) { console.error(err); }
  };

  const items = panier?.items || [];
  const subtotal = items.reduce((s: number, i: any) => s + Number(i.produit?.prixunitaire || 0) * i.quantite, 0);
  const hasOrdonnance = items.some((i: any) => i.produit?.ordonnance_requise);

  if (!pharmacieId) return (
    <div className="text-center py-5">
      <i className="bi bi-cart-x text-muted" style={{ fontSize: '4rem' }}></i>
      <h4 className="fw-bold mt-3">Aucune pharmacie sélectionnée</h4>
      <Link to="/" className="btn btn-success rounded-pill px-4 mt-3">Choisir une pharmacie</Link>
    </div>
  );

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1"><i className="bi bi-cart3 me-2 text-success"></i>Mon Panier</h2>
          <p className="text-muted mb-0">{pharmacy?.nom} • {items.length} article{items.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="d-flex gap-2">
          {items.length > 0 && (
            <button className="btn btn-outline-danger rounded-pill px-4" onClick={clearCart}>
              <i className="bi bi-trash me-2"></i>Vider
            </button>
          )}
          <button onClick={() => navigate(`/client/commander?id=${pharmacieId}`)} className="btn btn-outline-success rounded-pill px-4">
            <i className="bi bi-arrow-left me-2"></i>Continuer mes achats
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
          <i className="bi bi-cart-x text-muted" style={{ fontSize: '5rem', opacity: 0.3 }}></i>
          <h4 className="fw-bold mt-3">Votre panier est vide</h4>
          <p className="text-muted">Parcourez le catalogue et ajoutez des produits.</p>
          <button onClick={() => navigate(`/client/commander?id=${pharmacieId}`)} className="btn btn-success rounded-pill px-5 mx-auto mt-2">
            <i className="bi bi-search me-2"></i>Explorer le catalogue
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {/* Cart Items */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="card-body p-0">
                {items.map((item: any, idx: number) => (
                  <div key={item.id_details} className={`p-4 d-flex align-items-center gap-4 ${idx < items.length - 1 ? 'border-bottom' : ''}`}>
                    <div className="bg-light rounded-4 d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 80, height: 80 }}>
                      {item.produit?.image_path ? (
                        <img src={`http://localhost:3001/${item.produit.image_path}`} className="img-fluid rounded-4" style={{ width: 80, height: 80, objectFit: 'cover' }} alt="" />
                      ) : (
                        <i className="bi bi-capsule fs-3 text-muted opacity-50"></i>
                      )}
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-1">{item.produit?.nomproduit}</h6>
                      <div className="d-flex align-items-center gap-2">
                        <span className="text-success fw-bold">{Number(item.produit?.prixunitaire).toLocaleString()} FCFA</span>
                        {item.produit?.ordonnance_requise && <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill">Ordonnance</span>}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <button className="btn btn-light rounded-circle p-0 d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}
                        onClick={() => updateQty(item.produit.id_produit, item.quantite - 1)} disabled={updating === item.produit.id_produit}>
                        <i className="bi bi-dash"></i>
                      </button>
                      <span className="fw-bold mx-2" style={{ minWidth: 24, textAlign: 'center' }}>{item.quantite}</span>
                      <button className="btn btn-light rounded-circle p-0 d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}
                        onClick={() => updateQty(item.produit.id_produit, item.quantite + 1)} disabled={updating === item.produit.id_produit}>
                        <i className="bi bi-plus"></i>
                      </button>
                    </div>
                    <div className="text-end" style={{ minWidth: 100 }}>
                      <div className="fw-bold">{(Number(item.produit?.prixunitaire) * item.quantite).toLocaleString()} FCFA</div>
                    </div>
                    <button className="btn btn-light rounded-circle p-0 d-flex align-items-center justify-content-center text-danger" style={{ width: 36, height: 36 }}
                      onClick={() => removeItem(item.produit.id_produit)} disabled={updating === item.produit.id_produit}>
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top" style={{ top: '20px' }}>
              <h5 className="fw-bold mb-4">Résumé</h5>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Sous-total ({items.length} articles)</span>
                <span className="fw-bold">{subtotal.toLocaleString()} FCFA</span>
              </div>
              <hr className="my-3" />
              <div className="d-flex justify-content-between mb-4">
                <span className="fw-bold fs-5">Total</span>
                <span className="fw-bold fs-5 text-success">{subtotal.toLocaleString()} FCFA</span>
              </div>

              {hasOrdonnance && (
                <div className="alert alert-warning rounded-4 py-2 px-3 mb-3" style={{ fontSize: '0.8rem' }}>
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Certains produits nécessitent une ordonnance.
                </div>
              )}

              <button
                className="btn btn-success w-100 rounded-pill py-3 fw-bold shadow-sm mb-3"
                onClick={() => navigate(`/client/checkout?id=${pharmacieId}`)}
              >
                <i className="bi bi-bag-check me-2"></i>Commander ({subtotal.toLocaleString()} FCFA)
              </button>

              <button onClick={() => navigate(`/client/commander?id=${pharmacieId}`)} className="btn btn-outline-dark w-100 rounded-pill py-3 fw-bold">
                <i className="bi bi-arrow-left me-2"></i>Sortir du panier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientPanier;

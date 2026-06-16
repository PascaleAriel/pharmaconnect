import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { productsAPI, pharmaciesAPI, panierAPI, STATIC_URL } from '../../../services/api';

interface Product { id_produit: number; nomproduit: string; prixunitaire: number; quantite_stock: number; ordonnance_requise: boolean; image_path: string | null; categorie: any; description: string; }
interface Category { id_categorie: number; nomcategorie: string; }

const ClientCommander = () => {
  const [searchParams] = useSearchParams();
  const pharmacieId = parseInt(searchParams.get('id') || '0');
  
  const [pharmacy, setPharmacy] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<number | null>(null);

  useEffect(() => { 
    if (pharmacieId) loadData(); 
  }, [pharmacieId]);

  const loadData = async () => {
    try {
      const [phRes, pRes, cRes] = await Promise.all([
        pharmaciesAPI.getOne(pharmacieId),
        productsAPI.getAll(pharmacieId), 
        productsAPI.getCategories(),
      ]);
      setPharmacy(phRes.data);
      setProducts(pRes.data); 
      setCategories(cRes.data);
      // Load cart count
      try {
        const cartRes = await panierAPI.getCount(pharmacieId);
        setCartCount(cartRes.data.count);
      } catch {}
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const filtered = products.filter(p => {
    const mc = !catFilter || p.categorie?.id_categorie === parseInt(catFilter);
    const ms = !search || p.nomproduit?.toLowerCase().includes(search.toLowerCase());
    return mc && ms;
  });

  const addToCart = async (p: Product) => {
    setAdding(p.id_produit);
    try {
      await panierAPI.addItem(pharmacieId, p.id_produit, 1);
      setCartCount(prev => prev + 1);
      setAddedFeedback(p.id_produit);
      setTimeout(() => setAddedFeedback(null), 1500);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erreur');
    }
    finally { setAdding(null); }
  };

  if (!pharmacieId) return (
    <div className="text-center py-5">
      <i className="bi bi-hospital text-muted" style={{ fontSize: '4rem' }}></i>
      <h4 className="fw-bold mt-3">Aucune pharmacie sélectionnée</h4>
      <Link to="/" className="btn btn-success rounded-pill px-4 mt-3">Choisir une pharmacie</Link>
    </div>
  );
  if (loading) return <div className="text-center mt-5 p-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Pharmacy Header */}
      <div className="card border-0 shadow-sm p-4 mb-4 rounded-4 bg-success text-white">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div className="d-flex align-items-center gap-4">
            <div className="bg-white p-3 rounded-4 text-success shadow-sm">
               <i className="bi bi-hospital fs-1"></i>
            </div>
            <div>
              <h2 className="fw-bold mb-1">{pharmacy?.nom}</h2>
              <p className="mb-0 opacity-75"><i className="bi bi-geo-alt me-2"></i>{pharmacy?.adresse}, {pharmacy?.ville}</p>
            </div>
          </div>
          <div className="d-flex gap-2">
            <Link to={`/client/panier?id=${pharmacieId}`} className="btn btn-light rounded-pill px-4 fw-bold shadow-sm position-relative">
              <i className="bi bi-cart3 me-2"></i> Mon Panier
              {cartCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{cartCount}</span>
              )}
            </Link>
            <Link to="/" className="btn btn-outline-light rounded-pill px-4 fw-bold">
               <i className="bi bi-grid me-2"></i> Changer
            </Link>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card border-0 shadow-sm p-4 rounded-4 mb-4">
        <div className="d-flex gap-3 flex-wrap">
          <div className="flex-grow-1 position-relative">
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            <input type="text" className="form-control ps-5 py-3 rounded-4 bg-light border-0" 
              placeholder="Rechercher un médicament, un produit..." 
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-select w-auto py-3 rounded-4 bg-light border-0 px-4" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="">Toutes catégories</option>
            {categories.map(c => <option key={c.id_categorie} value={c.id_categorie}>{c.nomcategorie}</option>)}
          </select>
        </div>
        <div className="mt-3 d-flex align-items-center gap-2">
          <small className="text-muted">{filtered.length} produit{filtered.length !== 1 ? 's' : ''} trouvé{filtered.length !== 1 ? 's' : ''}</small>
          {search && <button className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={() => setSearch('')}>Effacer <i className="bi bi-x"></i></button>}
        </div>
      </div>

      {/* Products Grid */}
      <div className="row g-4">
        {filtered.map(p => (
          <div className="col-6 col-md-3 col-lg-2" key={p.id_produit}>
              <div className={`card h-100 border p-2 rounded-4 transition-all hover-up ${addedFeedback === p.id_produit ? 'border-success border-2' : ''}`}>
              <div className="bg-light rounded-3 mb-2 d-flex align-items-center justify-content-center overflow-hidden position-relative" style={{ height: '120px', cursor: 'pointer' }}
                onClick={() => setSelectedProduct(p)}>
                {p.image_path ? <img src={`${STATIC_URL}/${p.image_path}`} className="img-fluid h-100 w-100 object-fit-cover" style={{maxHeight: '100px', objectFit:'contain'}} alt="" /> : <i className="bi bi-capsule fs-2 opacity-25"></i>}
                {p.quantite_stock !== null && p.quantite_stock <= 0 && (
                  <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center">
                    <span className="badge bg-danger rounded-pill px-2 py-1" style={{fontSize: '0.65rem'}}>Rupture</span>
                  </div>
                )}
                {addedFeedback === p.id_produit && (
                  <div className="position-absolute top-0 start-0 w-100 h-100 bg-success bg-opacity-75 d-flex align-items-center justify-content-center" style={{ transition: 'opacity 0.3s' }}>
                    <i className="bi bi-check-circle-fill text-white fs-2"></i>
                  </div>
                )}
              </div>
              <h6 className="fw-bold mb-1 text-truncate" style={{fontSize: '0.85rem'}} title={p.nomproduit}>{p.nomproduit}</h6>
              <small className="text-muted mb-2 d-block" style={{fontSize: '0.7rem'}}>{p.categorie?.nomcategorie || 'Non classé'}</small>
              <div className="d-flex justify-content-between align-items-center mt-auto">
                <span className="text-success fw-bold" style={{fontSize: '0.9rem'}}>{Number(p.prixunitaire).toLocaleString()} <small style={{fontSize: '0.6rem'}}>FCFA</small></span>
                <button 
                  className="btn btn-success btn-sm rounded-pill px-2 py-1 d-flex align-items-center gap-1"
                  style={{fontSize: '0.75rem'}}
                  onClick={() => addToCart(p)} 
                  disabled={adding === p.id_produit || (p.quantite_stock !== null && p.quantite_stock <= 0)}
                >
                  {adding === p.id_produit ? <span className="spinner-border spinner-border-sm"></span> : <><i className="bi bi-plus-lg"></i> Ajouter</>}
                </button>
              </div>
              {p.ordonnance_requise && <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill mt-2 small">Ordonnance requise</span>}
              {p.quantite_stock !== null && p.quantite_stock > 0 && p.quantite_stock <= 5 && (
                <span className="badge bg-warning bg-opacity-10 text-warning rounded-pill mt-1 small">Plus que {p.quantite_stock} en stock</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-search text-muted" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
          <h5 className="fw-bold mt-3">Aucun produit trouvé</h5>
          <p className="text-muted">Essayez de modifier vos critères de recherche.</p>
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 9999 }} onClick={() => setSelectedProduct(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content border-0 rounded-4 overflow-hidden">
              <div className="bg-light d-flex align-items-center justify-content-center" style={{ height: 220 }}>
                {selectedProduct.image_path ? <img src={`${STATIC_URL}/${selectedProduct.image_path}`} className="img-fluid h-100 object-fit-cover" alt="" /> : <i className="bi bi-capsule" style={{ fontSize: '4rem', opacity: 0.2 }}></i>}
              </div>
              <div className="p-4">
                <h4 className="fw-bold">{selectedProduct.nomproduit}</h4>
                <p className="text-muted small">{selectedProduct.description || 'Aucune description disponible.'}</p>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fs-4 fw-bold text-success">{Number(selectedProduct.prixunitaire).toLocaleString()} FCFA</span>
                  <span className={`badge ${selectedProduct.quantite_stock > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} rounded-pill px-3 py-2`}>
                    {selectedProduct.quantite_stock > 0 ? `${selectedProduct.quantite_stock} en stock` : 'Rupture'}
                  </span>
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-success rounded-pill flex-grow-1 py-3 fw-bold" onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                    disabled={selectedProduct.quantite_stock <= 0}>
                    <i className="bi bi-cart-plus me-2"></i>Ajouter au panier
                  </button>
                  <button className="btn btn-outline-dark rounded-pill px-4 py-3" onClick={() => setSelectedProduct(null)}>Fermer</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Cart Button for mobile */}
      {cartCount > 0 && (
        <Link to={`/client/panier?id=${pharmacieId}`} 
          className="d-md-none position-fixed bottom-0 start-50 translate-middle-x mb-4 btn btn-success rounded-pill px-5 py-3 shadow-lg fw-bold" 
          style={{ zIndex: 1050 }}>
          <i className="bi bi-cart3 me-2"></i>Voir le panier ({cartCount})
        </Link>
      )}
    </div>
  );
};

export default ClientCommander;

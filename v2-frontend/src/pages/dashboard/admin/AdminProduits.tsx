import { useState, useEffect } from 'react';
import { productsAPI, catalogAPI, STATIC_URL } from '../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

interface Product { 
  id_produit: number; 
  nomproduit: string; 
  description: string | null; 
  prixunitaire: number; 
  quantite_stock: number; 
  seuil_reapprovisionnement: number; 
  id_categorie: number; 
  code_barre: string; 
  date_expiration: string; 
  ordonnance_requise: boolean; 
  image_path: string | null; 
  categorie: any; 
  id_produit_base?: number;
  produit_base?: any;
}

interface Category { id_categorie: number; nomcategorie: string; }

const AdminProduits = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Partial<Product> | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogResults, setCatalogResults] = useState<any[]>([]);
  
  const [form, setForm] = useState({ 
    nomproduit: '', 
    description: '', 
    prixunitaire: '', 
    quantite_stock: '', 
    seuil_reapprovisionnement: '10', 
    id_categorie: '', 
    code_barre: '', 
    date_expiration: '', 
    ordonnance_requise: false,
    id_produit_base: null as number | null
  });

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const [pRes, cRes] = await Promise.all([productsAPI.getAll(), productsAPI.getCategories()]);
      setProducts(pRes.data); setCategories(cRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleCatalogSearch = async (val: string) => {
    setCatalogSearch(val);
    if (val.length > 1) {
      try {
        const res = await catalogAPI.getAll(val);
        setCatalogResults(res.data);
      } catch (err) { console.error(err); }
    } else {
      setCatalogResults([]);
    }
  };

  const selectCatalogItem = (item: any) => {
    setForm({
      ...form,
      nomproduit: item.nom,
      description: item.description || '',
      id_categorie: String(item.id_categorie),
      code_barre: item.code_barre || '',
      ordonnance_requise: item.ordonnance_requise,
      id_produit_base: item.id_base
    });
    setCatalogResults([]);
    setCatalogSearch('');
  };

  const openAdd = () => {
    setEditProduct(null);
    setForm({ 
      nomproduit: '', 
      description: '', 
      prixunitaire: '', 
      quantite_stock: '', 
      seuil_reapprovisionnement: '10', 
      id_categorie: categories[0]?.id_categorie?.toString() || '', 
      code_barre: '', 
      date_expiration: '', 
      ordonnance_requise: false,
      id_produit_base: null
    });
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({ 
      nomproduit: p.nomproduit || '', 
      description: p.description || '', 
      prixunitaire: String(p.prixunitaire), 
      quantite_stock: String(p.quantite_stock), 
      seuil_reapprovisionnement: String(p.seuil_reapprovisionnement), 
      id_categorie: String(p.id_categorie), 
      code_barre: p.code_barre || '', 
      date_expiration: p.date_expiration?.split('T')[0] || '', 
      ordonnance_requise: p.ordonnance_requise,
      id_produit_base: p.id_produit_base || null
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = { 
      ...form, 
      prixunitaire: parseFloat(form.prixunitaire), 
      quantite_stock: parseInt(form.quantite_stock), 
      seuil_reapprovisionnement: parseInt(form.seuil_reapprovisionnement), 
      id_categorie: parseInt(form.id_categorie),
      date_expiration: form.date_expiration ? new Date(form.date_expiration).toISOString() : null
    };
    try {
      if (editProduct) { await productsAPI.update(editProduct.id_produit!, data); }
      else { await productsAPI.create(data); }
      setShowModal(false); load();
    } catch (err) { alert('Erreur lors de la sauvegarde'); }
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Retirer ce produit de votre inventaire ?')) return;
    try { await productsAPI.delete(id); load(); } catch (err) { alert('Erreur lors de la suppression'); }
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
          <h2 className="fw-bold mb-1">Inventaire de l'Officine</h2>
          <p className="text-muted small">Gérez vos stocks et vos prix locaux à partir du catalogue global.</p>
        </div>
        <button className="btn btn-success rounded-pill px-4 shadow-sm" onClick={openAdd}>
          <i className="bi bi-plus-lg me-2"></i> Ajouter un Produit
        </button>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: '24px' }}>
        <div className="card-body p-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr className="small text-muted">
                  <th className="border-0 rounded-start ps-4">PRODUIT</th>
                  <th className="border-0">PRIX</th>
                  <th className="border-0">STOCK</th>
                  <th className="border-0">STATUT</th>
                  <th className="border-0 rounded-end text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id_produit}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center">
                        <div className="bg-light rounded-3 p-1 me-3 d-flex align-items-center justify-content-center" style={{ width: 45, height: 45 }}>
                           <img 
                             src={p.image_path || p.produit_base?.image_path ? `${STATIC_URL}${p.image_path || p.produit_base?.image_path}` : '/PC.png'} 
                             alt="" 
                             style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
                           />
                        </div>
                        <div>
                          <div className="fw-bold">{p.nomproduit}</div>
                          <div className="d-flex gap-2 mt-1">
                            {p.produit_base && <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle py-1" style={{ fontSize: '0.6rem' }}><i className="bi bi-patch-check-fill me-1"></i>Catalogue</span>}
                            {p.ordonnance_requise && <span className="badge bg-danger bg-opacity-10 text-danger border border-danger-subtle py-1" style={{ fontSize: '0.6rem' }}>ORD.</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="fw-bold">{Number(p.prixunitaire).toLocaleString('fr-FR')} <small className="fw-normal">FCFA</small></td>
                    <td>
                       <span className={`fw-bold ${p.quantite_stock <= p.seuil_reapprovisionnement ? 'text-danger' : 'text-dark'}`}>
                         {p.quantite_stock}
                       </span>
                    </td>
                    <td>
                      {p.quantite_stock <= p.seuil_reapprovisionnement ? 
                        <span className="badge bg-danger-subtle text-danger px-3 rounded-pill">Rupture proche</span> :
                        <span className="badge bg-success-subtle text-success px-3 rounded-pill">Disponible</span>
                      }
                    </td>
                    <td className="text-center">
                      <div className="d-flex justify-content-center gap-2">
                        <button className="btn btn-sm btn-outline-dark rounded-circle p-2" title="Modifier stock/prix" onClick={() => openEdit(p)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger rounded-circle p-2" title="Retirer" onClick={() => deleteProduct(p.id_produit)}>
                          <i className="bi bi-trash"></i>
                        </button>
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
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="modal show d-block" 
            style={{ backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 1050 }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="modal-content border-0 shadow-lg" 
                style={{ borderRadius: '28px', padding: '10px' }}
              >
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-bold">{editProduct ? 'Modifier Stock' : 'Ajouter à l\'Inventaire'}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body">
                  {!editProduct && (
                    <div className="mb-4 position-relative">
                      <label className="form-label small fw-bold text-success"><i className="bi bi-search me-2"></i>RECHERCHER DANS LE CATALOGUE GLOBAL</label>
                      <input 
                        type="text" 
                        className="form-control border-success border-opacity-25 py-3 rounded-4" 
                        placeholder="Tapez le nom d'un médicament..." 
                        value={catalogSearch}
                        onChange={(e) => handleCatalogSearch(e.target.value)}
                      />
                      {catalogResults.length > 0 && (
                        <div className="position-absolute w-100 bg-white shadow-lg rounded-4 mt-1 overflow-hidden" style={{ zIndex: 1100, maxHeight: '200px', overflowY: 'auto' }}>
                          {catalogResults.map(item => (
                            <div 
                              key={item.id_base} 
                              className="p-3 border-bottom cursor-pointer hover-bg-light d-flex align-items-center gap-3"
                              style={{ cursor: 'pointer' }}
                              onClick={() => selectCatalogItem(item)}
                            >
                              <div className="bg-light p-1 rounded" style={{ width: 30, height: 30 }}><img src={item.image_path ? `${STATIC_URL}${item.image_path}` : '/PC.png'} alt="" className="img-fluid" /></div>
                              <div>
                                <div className="fw-bold small">{item.nom}</div>
                                <div className="text-muted" style={{ fontSize: '0.7rem' }}>{item.categorie?.nomcategorie}</div>
                              </div>
                              <i className="bi bi-plus-circle ms-auto text-success"></i>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                      <div className="col-12 mb-3">
                        <label className="form-label small fw-bold text-muted">NOM DU PRODUIT</label>
                        <input type="text" className="form-control bg-light border-0 py-3 rounded-4" value={form.nomproduit} onChange={e => setForm({ ...form, nomproduit: e.target.value })} required />
                      </div>
                      <div className="col-6 mb-3">
                        <label className="form-label small fw-bold text-muted">PRIX DE VENTE (FCFA)</label>
                        <input type="number" className="form-control bg-success bg-opacity-10 border-0 py-3 rounded-4 fw-bold text-success" value={form.prixunitaire} onChange={e => setForm({ ...form, prixunitaire: e.target.value })} required />
                      </div>
                      <div className="col-6 mb-3">
                        <label className="form-label small fw-bold text-muted">QUANTITÉ EN STOCK</label>
                        <input type="number" className="form-control bg-light border-0 py-3 rounded-4" value={form.quantite_stock} onChange={e => setForm({ ...form, quantite_stock: e.target.value })} required />
                      </div>
                    </div>
                    <div className="mb-3">
                       <label className="form-label small fw-bold text-muted">CATÉGORIE</label>
                       <select className="form-select bg-light border-0 py-3 rounded-4" value={form.id_categorie} onChange={e => setForm({ ...form, id_categorie: e.target.value })} required>
                         {categories.map(c => <option key={c.id_categorie} value={c.id_categorie}>{c.nomcategorie}</option>)}
                       </select>
                    </div>
                    <button type="submit" className="btn btn-success w-100 py-3 rounded-4 shadow-sm fs-5 fw-bold">
                      {editProduct ? 'Mettre à jour le stock' : 'Enregistrer dans mon inventaire'}
                    </button>
                  </form>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminProduits;


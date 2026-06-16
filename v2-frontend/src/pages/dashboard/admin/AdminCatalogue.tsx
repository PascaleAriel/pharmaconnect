import { useState, useEffect } from 'react';
import { catalogAPI, productsAPI, STATIC_URL } from '../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

interface CatalogProduct {
  id_base: number;
  nom: string;
  description: string | null;
  image_path: string | null;
  id_categorie: number | null;
  code_barre: string | null;
  ordonnance_requise: boolean;
  categorie?: any;
}

interface Category { id_categorie: number; nomcategorie: string; }

const AdminCatalogue = () => {
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<CatalogProduct | null>(null);
  const [search, setSearch] = useState('');
  
  const [form, setForm] = useState({ 
    nom: '', 
    description: '', 
    id_categorie: '', 
    code_barre: '', 
    ordonnance_requise: false 
  });

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const [catRes, categRes] = await Promise.all([
        catalogAPI.getAll(search),
        productsAPI.getCategories()
      ]);
      setCatalog(catRes.data);
      setCategories(categRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditProduct(null);
    setForm({ 
      nom: '', 
      description: '', 
      id_categorie: categories[0]?.id_categorie?.toString() || '', 
      code_barre: '', 
      ordonnance_requise: false 
    });
    setShowModal(true);
  };

  const openEdit = (p: CatalogProduct) => {
    setEditProduct(p);
    setForm({ 
      nom: p.nom, 
      description: p.description || '', 
      id_categorie: String(p.id_categorie), 
      code_barre: p.code_barre || '', 
      ordonnance_requise: p.ordonnance_requise 
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = { 
      ...form, 
      id_categorie: parseInt(form.id_categorie),
    };
    try {
      if (editProduct) { await catalogAPI.update(editProduct.id_base, data); }
      else { await catalogAPI.create(data); }
      setShowModal(false); load();
    } catch (err) { alert('Erreur lors de la sauvegarde'); }
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Supprimer ce produit du catalogue ? (Cela peut affecter les inventaires en pharmacie)')) return;
    try { await catalogAPI.delete(id); load(); } catch (err) { alert('Erreur lors de la suppression'); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Catalogue Officiel</h2>
          <p className="text-muted small">Définissez les fiches produits standards pour toutes les pharmacies.</p>
        </div>
        <div className="d-flex gap-2">
          <div className="position-relative">
            <input 
              type="text" 
              className="form-control rounded-pill border-0 shadow-sm px-4" 
              placeholder="Rechercher..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && load()}
            />
            <i className="bi bi-search position-absolute end-0 top-50 translate-middle-y me-3 text-muted"></i>
          </div>
          <button className="btn btn-dark rounded-pill px-4 shadow-sm" onClick={openAdd}>
            <i className="bi bi-plus-lg me-2"></i> Ajouter au Catalogue
          </button>
        </div>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: '24px' }}>
        <div className="card-body p-4">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-success"></div></div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr className="small text-muted">
                    <th className="border-0 rounded-start ps-4">PRODUIT</th>
                    <th className="border-0">CODE BARRE</th>
                    <th className="border-0">CATÉGORIE</th>
                    <th className="border-0">ORD.</th>
                    <th className="border-0 rounded-end text-center">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.map(p => (
                    <tr key={p.id_base}>
                      <td className="ps-4">
                        <div className="d-flex align-items-center">
                          <div className="bg-light rounded-3 p-1 me-3 d-flex align-items-center justify-content-center" style={{ width: 45, height: 45 }}>
                             <img 
                               src={p.image_path ? `${STATIC_URL}${p.image_path}` : '/PC.png'} 
                               alt="" 
                               style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
                             />
                          </div>
                          <div className="fw-bold">{p.nom}</div>
                        </div>
                      </td>
                      <td className="text-muted small">{p.code_barre || '-'}</td>
                      <td><span className="badge rounded-pill bg-light text-dark border px-3">{p.categorie?.nomcategorie}</span></td>
                      <td>
                        {p.ordonnance_requise ? 
                          <i className="bi bi-file-earmark-medical text-danger fs-5" title="Ordonnance requise"></i> : 
                          <i className="bi bi-check-circle text-success fs-5" title="Vente libre"></i>
                        }
                      </td>
                      <td className="text-center">
                        <div className="d-flex justify-content-center gap-2">
                          <button className="btn btn-sm btn-outline-dark rounded-circle p-2" onClick={() => openEdit(p)}>
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger rounded-circle p-2" onClick={() => deleteProduct(p.id_base)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
                  <h5 className="modal-title fw-bold">{editProduct ? 'Modifier Fiche Catalogue' : 'Ajouter au Catalogue'}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-muted">NOM OFFICIEL</label>
                      <input type="text" className="form-control bg-light border-0 py-3 rounded-4" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-muted">DESCRIPTION STANDARD</label>
                      <textarea className="form-control bg-light border-0 py-2 rounded-4" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}></textarea>
                    </div>
                    <div className="row g-3">
                      <div className="col-12 mb-3">
                        <label className="form-label small fw-bold text-muted">CODE BARRE (EAN)</label>
                        <input type="text" className="form-control bg-light border-0 py-3 rounded-4" value={form.code_barre} onChange={e => setForm({ ...form, code_barre: e.target.value })} />
                      </div>
                    </div>
                    <div className="mb-3">
                       <label className="form-label small fw-bold text-muted">CATÉGORIE</label>
                       <select className="form-select bg-light border-0 py-3 rounded-4" value={form.id_categorie} onChange={e => setForm({ ...form, id_categorie: e.target.value })} required>
                         {categories.map(c => <option key={c.id_categorie} value={c.id_categorie}>{c.nomcategorie}</option>)}
                       </select>
                    </div>
                    <div className="mb-4 form-check form-switch p-3 bg-light rounded-4 ms-0">
                       <input type="checkbox" className="form-check-input ms-0 me-3" checked={form.ordonnance_requise} onChange={e => setForm({ ...form, ordonnance_requise: e.target.checked })} style={{ cursor: 'pointer', transform: 'scale(1.2)' }} />
                       <label className="form-check-label fw-bold small">ORDONNANCE OBLIGATOIRE</label>
                    </div>
                    <button type="submit" className="btn btn-success w-100 py-3 rounded-4 shadow-sm fs-5 fw-bold">
                      {editProduct ? 'Mettre à jour la fiche' : 'Ajouter au catalogue global'}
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

export default AdminCatalogue;

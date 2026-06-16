import { useState, useEffect } from 'react';
import { productsAPI, STATIC_URL } from '../../../services/api';

interface Product { id_produit: number; nomproduit: string; prixunitaire: number; quantite_stock: number; seuil_reapprovisionnement: number; date_expiration: string; image_path: string | null; code_barre: string; description: string | null; categorie: any; }

const PharmacienStocks = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [reapproProduct, setReapproProduct] = useState<number | null>(null);
  const [reapproQty, setReapproQty] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const res = await productsAPI.getAll(); setProducts(res.data.sort((a: Product, b: Product) => a.quantite_stock - b.quantite_stock)); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const stockStatus = (p: Product) => {
    if (p.quantite_stock <= p.seuil_reapprovisionnement) return 'danger';
    if (p.quantite_stock <= p.seuil_reapprovisionnement * 2) return 'warning';
    return 'success';
  };

  const submitReappro = () => {
    alert('Demande de réapprovisionnement enregistrée');
    setReapproProduct(null); setReapproQty('');
  };

  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2><i className="bi bi-box me-2"></i>Gestion des Stocks</h2>
      </div>
      <div className="card"><div className="card-body">
        <div className="table-responsive">
          <table className="table table-striped">
            <thead><tr><th>Image</th><th>Produit</th><th>Catégorie</th><th>Stock</th><th>Seuil</th><th>Prix</th><th>Expiration</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id_produit}>
                  <td><img src={p.image_path ? `${STATIC_URL}${p.image_path}` : '/PC.png'} alt="" width={50} height={50} className="img-thumbnail" style={{ objectFit: 'cover', borderRadius: 5 }} /></td>
                  <td>{p.nomproduit}</td>
                  <td>{p.categorie?.nomcategorie}</td>
                  <td><span className={`badge bg-${stockStatus(p)}`}>{p.quantite_stock}</span></td>
                  <td>{p.seuil_reapprovisionnement}</td>
                  <td>{Number(p.prixunitaire).toLocaleString('fr-FR')} FCFA</td>
                  <td>{p.date_expiration ? new Date(p.date_expiration).toLocaleDateString('fr-FR') : '-'}</td>
                  <td>
                    <button className="btn btn-sm btn-warning me-1" onClick={() => { setReapproProduct(p.id_produit); setReapproQty(''); }}><i className="bi bi-plus-circle me-1"></i>Réappro</button>
                    <button className="btn btn-sm btn-info" onClick={() => setDetailProduct(p)}><i className="bi bi-eye me-1"></i>Détails</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div></div>

      {/* Modal Réappro */}
      {reapproProduct && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog"><div className="modal-content">
            <div className="modal-header"><h5 className="modal-title">Demande de réapprovisionnement</h5><button type="button" className="btn-close" onClick={() => setReapproProduct(null)}></button></div>
            <div className="modal-body"><div className="mb-3"><label className="form-label">Quantité à commander</label><input type="number" className="form-control" value={reapproQty} onChange={e => setReapproQty(e.target.value)} min="1" required /></div></div>
            <div className="modal-footer"><button className="btn btn-secondary" onClick={() => setReapproProduct(null)}>Annuler</button><button className="btn btn-primary" onClick={submitReappro}>Valider</button></div>
          </div></div>
        </div>
      )}

      {/* Modal Détails */}
      {detailProduct && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog"><div className="modal-content">
            <div className="modal-header"><h5 className="modal-title">Détails du produit</h5><button type="button" className="btn-close" onClick={() => setDetailProduct(null)}></button></div>
            <div className="modal-body">
              <div className="text-center mb-3"><img src={detailProduct.image_path ? `${STATIC_URL}${detailProduct.image_path}` : '/PC.png'} alt="" className="img-fluid" style={{ maxHeight: 150 }} /></div>
              <table className="table">
                <tbody>
                  <tr><th>Produit</th><td>{detailProduct.nomproduit}</td></tr>
                  <tr><th>Catégorie</th><td>{detailProduct.categorie?.nomcategorie}</td></tr>
                  <tr><th>Stock actuel</th><td>{detailProduct.quantite_stock}</td></tr>
                  <tr><th>Prix unitaire</th><td>{Number(detailProduct.prixunitaire).toLocaleString('fr-FR')} FCFA</td></tr>
                  <tr><th>Date expiration</th><td>{detailProduct.date_expiration ? new Date(detailProduct.date_expiration).toLocaleDateString('fr-FR') : '-'}</td></tr>
                  <tr><th>Description</th><td>{detailProduct.description || 'Non renseigné'}</td></tr>
                  <tr><th>Code barre</th><td>{detailProduct.code_barre || 'Non renseigné'}</td></tr>
                </tbody>
              </table>
            </div>
          </div></div>
        </div>
      )}
    </div>
  );
};

export default PharmacienStocks;

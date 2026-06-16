import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI, STATIC_URL } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

interface Product {
  id_produit: number;
  nomproduit: string;
  description: string | null;
  prixunitaire: number;
  quantite_stock: number;
  ordonnance_requise: boolean;
  image_path: string | null;
  categorie: { id_categorie: number; nomcategorie: string } | null;
}

interface Category {
  id_categorie: number;
  nomcategorie: string;
}

const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productsAPI.getAll(),
        productsAPI.getCategories(),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCategory = !selectedCategory || p.categorie?.id_categorie === parseInt(selectedCategory);
    const matchSearch = !searchTerm || p.nomproduit?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const addToCart = (productId: number) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find((item: any) => item.id_produit === productId);
    if (existing) {
      existing.quantite += 1;
    } else {
      const product = products.find((p) => p.id_produit === productId);
      if (product) {
        cart.push({
          id_produit: product.id_produit,
          nomproduit: product.nomproduit,
          prixunitaire: product.prixunitaire,
          quantite: 1,
          image_path: product.image_path,
        });
      }
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Produit ajouté au panier avec succès');
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold mb-2">Catalogue Pharmaceutique</h1>
        <p className="text-muted fs-5 fw-light">Explorez notre sélection de médicaments et produits de parapharmacie.</p>
      </div>

      {/* Filters Section - Minimalist */}
      <div className="row g-3 mb-5 align-items-center">
        <div className="col-md-4">
          <div className="input-group bg-white border rounded-pill px-3 py-1">
            <span className="input-group-text bg-transparent border-0"><i className="bi bi-search text-muted"></i></span>
            <input
              type="text"
              className="form-control border-0 shadow-none bg-transparent"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="col-md-8">
          <div className="d-flex gap-2 flex-wrap justify-content-md-end">
            <button 
              className={`btn btn-sm rounded-pill px-4 ${!selectedCategory ? 'btn-success shadow-sm' : 'btn-outline-dark'}`}
              onClick={() => setSelectedCategory('')}
            >
              Tous
            </button>
            {categories.map((cat) => (
              <button 
                key={cat.id_categorie}
                className={`btn btn-sm rounded-pill px-4 ${selectedCategory === cat.id_categorie.toString() ? 'btn-success shadow-sm' : 'btn-outline-dark'}`}
                onClick={() => setSelectedCategory(cat.id_categorie.toString())}
              >
                {cat.nomcategorie}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {filteredProducts.map((produit, index) => (
            <motion.div 
              className="col-6 col-md-3 col-lg-2" 
              key={produit.id_produit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="card h-100 border-0 shadow-sm p-2 product-card-modern" style={{ borderRadius: '16px' }}>
                <div className="position-relative mb-2">
                  {produit.ordonnance_requise && (
                    <span className="badge rounded-pill bg-danger-subtle text-danger border border-danger-subtle position-absolute top-0 start-0 m-1 px-2 py-1" style={{ zIndex: 10, fontSize: '0.65rem' }}>
                      <i className="bi bi-prescription2 me-1"></i> Ordonnance
                    </span>
                  )}
                  <div className="bg-light rounded-3 overflow-hidden text-center" style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img
                      src={produit.image_path ? `${STATIC_URL}${produit.image_path}` : '/PC.png'}
                      alt={produit.nomproduit}
                      style={{ maxHeight: '110px', maxWidth: '80%', objectFit: 'contain' }}
                      className="transition-transform"
                    />
                  </div>
                </div>

                <div className="card-body p-1 d-flex flex-column">
                  <small className="text-success fw-bold text-uppercase" style={{ fontSize: '0.65rem', letterSpacing: '0.05em' }}>
                    {produit.categorie?.nomcategorie}
                  </small>
                  <h6 className="fw-bold mb-1 text-dark" style={{ fontSize: '0.9rem' }}>{produit.nomproduit}</h6>
                  <p className="text-muted mb-2 flex-grow-1" style={{ fontSize: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {produit.description || 'Pas de description disponible.'}
                  </p>
                  
                  <div className="d-flex justify-content-between align-items-center mt-auto">
                    <div className="fw-bold text-dark" style={{ fontSize: '1rem' }}>
                      {Number(produit.prixunitaire).toLocaleString('fr-FR')} <small className="fw-normal" style={{ fontSize: '0.7rem' }}>FCFA</small>
                    </div>
                  </div>

                  <div className="mt-3">
                    {isAuthenticated ? (
                      <button
                        className="btn btn-dark w-100 rounded-pill py-2 d-flex align-items-center justify-content-center gap-2"
                        onClick={() => addToCart(produit.id_produit)}
                      >
                        <i className="bi bi-cart-plus fs-5"></i> Ajouter
                      </button>
                    ) : (
                      <Link to="/login" className="btn btn-outline-dark w-100 rounded-pill py-2">
                        Se connecter
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && filteredProducts.length === 0 && (
        <div className="text-center py-5">
           <i className="bi bi-search display-1 text-light mb-3"></i>
           <p className="text-muted">Aucun produit ne correspond à votre recherche.</p>
           <button className="btn btn-link text-success" onClick={() => {setSearchTerm(''); setSelectedCategory('');}}>Réinitialiser les filtres</button>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;

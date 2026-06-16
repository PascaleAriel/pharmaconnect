import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroImg from '../../assets/img/hero.png';
import { useAuth } from '../../context/AuthContext';
import { pharmaciesAPI, ordersAPI, productsAPI } from '../../services/api';

const calcDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const [nearbyPharmacies, setNearbyPharmacies] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [homeSearch, setHomeSearch] = useState('');
  const [searchMode, setSearchMode] = useState<'pharmacie' | 'produit'>('pharmacie');
  const [productResults, setProductResults] = useState<any[]>([]);
  const [productLoading, setProductLoading] = useState(false);
  const [userPosition, setUserPosition] = useState<{lat: number; lng: number} | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      loadUserData();
    }
    loadPublicData();
    // Get user geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log('Géolocalisation refusée')
      );
    }
  }, [isAuthenticated]);

  const handleProductSearch = useCallback(async (query: string) => {
    if (query.length < 2) { setProductResults([]); return; }
    setProductLoading(true);
    try {
      const res = await productsAPI.searchGlobal(query);
      setProductResults(res.data || []);
    } catch { setProductResults([]); }
    finally { setProductLoading(false); }
  }, []);

  useEffect(() => {
    if (searchMode === 'produit') {
      const timer = setTimeout(() => handleProductSearch(homeSearch), 400);
      return () => clearTimeout(timer);
    }
  }, [homeSearch, searchMode, handleProductSearch]);

  const getDistanceText = (lat?: any, lng?: any) => {
    if (!userPosition || !lat || !lng) return null;
    const d = calcDistance(userPosition.lat, userPosition.lng, parseFloat(lat), parseFloat(lng));
    return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`;
  };

  const filteredPharmacies = Array.isArray(nearbyPharmacies) ? nearbyPharmacies.filter((p: any) => 
    p?.nom?.toLowerCase().includes(homeSearch.toLowerCase()) ||
    p?.ville?.toLowerCase().includes(homeSearch.toLowerCase()) ||
    p?.adresse?.toLowerCase().includes(homeSearch.toLowerCase())
  ) : [];

  const loadUserData = async () => {
    try {
      const ordersRes = await ordersAPI.getClient();
      setRecentOrders(ordersRes.data.slice(0, 3));
    } catch (err) { console.error(err); }
  };

  const loadPublicData = async () => {
    try {
      const res = await pharmaciesAPI.getAll();
      setNearbyPharmacies(res.data); // Load all for local filtering
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  // Render Connected Client View
  const [showPharmacyModal, setShowPharmacyModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const handleActionClick = (action: string) => {
    setPendingAction(action);
    setShowPharmacyModal(true);
  };

  const handlePharmacySelect = (pharmacyId: number) => {
    setShowPharmacyModal(false);
    if (pendingAction === 'commandes') {
      navigate(`/client/historique?id=${pharmacyId}`);
    } else if (pendingAction === 'messagerie') {
      navigate(`/client/messagerie?id=${pharmacyId}`);
    } else {
      navigate(`/client/commander?id=${pharmacyId}`);
    }
  };

  // Render Connected Client View
  if (isAuthenticated && user?.idrole === 4) {
    return (
      <div className="bg-light min-vh-100 position-relative" style={{ fontFamily: "'Outfit', sans-serif" }}>
        {/* Modal Selection Pharmacie */}
        {showPharmacyModal && (
          <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ zIndex: 1050, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
            <div className="bg-white rounded-4 shadow-lg p-4 m-3" style={{ maxWidth: '500px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }}>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold mb-0">Choisir une pharmacie</h4>
                <button className="btn-close" onClick={() => setShowPharmacyModal(false)}></button>
              </div>
              <p className="text-muted small mb-4">Pour accéder à cet espace, veuillez sélectionner une pharmacie avec laquelle vous souhaitez interagir.</p>
              
              <div className="d-grid gap-3">
                {nearbyPharmacies.length > 0 ? nearbyPharmacies.map((p: any) => (
                  <button 
                    key={p.id_pharmacie} 
                    className="btn btn-light text-start p-3 border-0 rounded-4 shadow-sm hover-up transition-all d-flex align-items-center gap-3"
                    onClick={() => handlePharmacySelect(p.id_pharmacie)}
                  >
                    <div className="bg-success bg-opacity-10 rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48 }}>
                      <i className="bi bi-hospital text-success fs-4"></i>
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">{p.nom}</h6>
                      <small className="text-muted"><i className="bi bi-geo-alt me-1"></i>{p.ville}</small>
                    </div>
                    <i className="bi bi-chevron-right ms-auto text-muted opacity-50"></i>
                  </button>
                )) : (
                   <div className="text-center p-4 text-muted">Aucune pharmacie disponible.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Hero / Search Section for Clients */}
        <section className="bg-success text-white py-5 shadow-sm position-relative overflow-hidden" style={{ borderRadius: '0 0 40px 40px' }}>
          <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)' }}></div>
          <div className="container py-3 py-md-5 text-center position-relative z-1">
            <h1 className="display-5 fw-bold mb-3" style={{ letterSpacing: '-0.03em' }}>Bonjour, {user.prenom} ! 👋</h1>
            <p className="lead opacity-75 mb-4 mb-md-5 fs-6 fs-md-5">Recherchez un produit ou une pharmacie.</p>
            {/* Search Mode Toggle */}
            <div className="d-flex justify-content-center gap-2 mb-4">
              <button className={`btn btn-sm rounded-pill px-4 py-2 fw-bold ${searchMode === 'pharmacie' ? 'btn-light text-success' : 'btn-outline-light opacity-75'}`} onClick={() => { setSearchMode('pharmacie'); setHomeSearch(''); }}>
                <i className="bi bi-hospital me-1"></i> Pharmacie
              </button>
              <button className={`btn btn-sm rounded-pill px-4 py-2 fw-bold ${searchMode === 'produit' ? 'btn-light text-success' : 'btn-outline-light opacity-75'}`} onClick={() => { setSearchMode('produit'); setHomeSearch(''); }}>
                <i className="bi bi-capsule me-1"></i> Produit
              </button>
            </div>
            <div className="col-lg-8 mx-auto position-relative">
              <div className="bg-white p-2 rounded-pill shadow-lg d-flex align-items-center">
                <i className={`bi ${searchMode === 'produit' ? 'bi-capsule' : 'bi-search'} text-success ms-3 fs-5`}></i>
                <input 
                  type="text" 
                  className="form-control border-0 bg-transparent fs-6 px-3 py-2 py-md-3 shadow-none" 
                  placeholder={searchMode === 'produit' ? 'Paracétamol, Vitamine C, Doliprane...' : 'Nom de pharmacie, ville...'}
                  value={homeSearch}
                  onChange={(e) => setHomeSearch(e.target.value)}
                />
              </div>

              {/* Autocomplete Dropdown - Pharmacies */}
              {searchMode === 'pharmacie' && homeSearch.length > 0 && (
                <div className="position-absolute w-100 mt-2 bg-white shadow-lg rounded-4 overflow-hidden border border-success border-opacity-10 text-start" style={{ zIndex: 1000 }}>
                  {filteredPharmacies.length > 0 ? filteredPharmacies.slice(0, 5).map((p: any) => (
                    <button key={p?.id_pharmacie} onClick={() => navigate(`/client/commander?id=${p?.id_pharmacie}`)} className="w-100 text-start bg-transparent border-0 d-flex align-items-center gap-3 p-3 border-bottom hover-bg-light transition-all" style={{ color: '#1d1d1f' }}>
                      <div className="bg-success bg-opacity-10 p-2 rounded-3 flex-shrink-0"><i className="bi bi-hospital text-success"></i></div>
                      <div className="flex-grow-1 text-truncate">
                        <div className="fw-bold small text-truncate">{p?.nom}</div>
                        <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>{p?.ville}, {p?.adresse}</div>
                      </div>
                      <i className="bi bi-arrow-right text-success opacity-50 flex-shrink-0"></i>
                    </button>
                  )) : (
                    <div className="p-4 text-center text-muted"><span className="fw-bold small">Aucune correspondance</span></div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Product Search Results */}
        {searchMode === 'produit' && homeSearch.length >= 2 && (
          <div className="container py-4">
            <h5 className="fw-bold mb-4"><i className="bi bi-capsule me-2 text-success"></i>Résultats pour "{homeSearch}"</h5>
            {productLoading ? (
              <div className="text-center py-5"><div className="spinner-border text-success"></div></div>
            ) : productResults.length > 0 ? (
              <div className="row g-3">
                {productResults.map((prod: any) => {
                  const dist = getDistanceText(prod.pharmacie?.latitude, prod.pharmacie?.longitude);
                  return (
                    <div className="col-md-6 col-lg-4" key={prod.id_produit}>
                      <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white hover-up transition-all">
                        <div className="d-flex align-items-start gap-3">
                          <div className="bg-success bg-opacity-10 rounded-4 p-3 d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 56, height: 56 }}>
                            <i className="bi bi-capsule text-success fs-4"></i>
                          </div>
                          <div className="flex-grow-1">
                            <h6 className="fw-bold mb-1 text-truncate">{prod.nomproduit}</h6>
                            <span className="badge bg-success rounded-pill mb-1">{Number(prod.prixunitaire).toLocaleString()} FCFA</span>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>Stock: {prod.quantite_stock} unités</div>
                          </div>
                        </div>
                        {prod.pharmacie && (
                          <div className="mt-3 p-2 bg-light rounded-3">
                            <div className="d-flex align-items-center justify-content-between">
                              <div>
                                <div className="fw-semibold small"><i className="bi bi-hospital text-success me-1"></i>{prod.pharmacie.nom}</div>
                                <div className="text-muted" style={{ fontSize: '0.7rem' }}><i className="bi bi-geo-alt me-1"></i>{prod.pharmacie.ville} — {prod.pharmacie.adresse}</div>
                                {prod.pharmacie.telephone && <div className="text-muted" style={{ fontSize: '0.7rem' }}><i className="bi bi-telephone me-1"></i>{prod.pharmacie.telephone}</div>}
                              </div>
                              {dist && <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2 py-1 flex-shrink-0" style={{ fontSize: '0.7rem' }}><i className="bi bi-compass me-1"></i>{dist}</span>}
                            </div>
                          </div>
                        )}
                        <button className="btn btn-success btn-sm w-100 rounded-pill fw-bold mt-3" onClick={() => navigate(`/client/commander?id=${prod.pharmacie?.id_pharmacie}`)}>
                          Visiter la pharmacie
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                <i className="bi bi-search fs-2 text-muted opacity-50 mb-3"></i>
                <p className="fw-bold text-muted mb-0">Aucun produit trouvé pour "{homeSearch}"</p>
              </div>
            )}
          </div>
        )}

        <div className="container py-5">
          {/* Quick Actions */}
          <div className="row g-3 g-md-4 mb-5">
            <div className="col-6 col-md-3">
               <button onClick={() => handleActionClick('commandes')} className="btn w-100 p-0 text-start border-0">
                 <div className="card border-0 shadow-sm p-3 p-md-4 h-100 text-center rounded-4 hover-up transition-all bg-white">
                    <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-inline-block mx-auto mb-3">
                       <i className="bi bi-bag-check fs-4 fs-md-3"></i>
                    </div>
                    <h6 className="fw-bold mb-0" style={{ fontSize: '0.85rem' }}>Mes Commandes</h6>
                 </div>
               </button>
            </div>
            <div className="col-6 col-md-3">
               <button onClick={() => handleActionClick('messagerie')} className="btn w-100 p-0 text-start border-0">
                 <div className="card border-0 shadow-sm p-3 p-md-4 h-100 text-center rounded-4 hover-up transition-all bg-white">
                    <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-circle d-inline-block mx-auto mb-3">
                       <i className="bi bi-chat-dots fs-4 fs-md-3"></i>
                    </div>
                    <h6 className="fw-bold mb-0" style={{ fontSize: '0.85rem' }}>Messagerie</h6>
                 </div>
               </button>
            </div>
            <div className="col-6 col-md-3">
               <div className="card border-0 shadow-sm p-3 p-md-4 h-100 text-center rounded-4 bg-white position-relative">
                  <div className="bg-danger bg-opacity-10 text-danger p-3 rounded-circle d-inline-block mx-auto mb-3">
                     <i className="bi bi-bell fs-4 fs-md-3"></i>
                  </div>
                  <h6 className="fw-bold mb-0" style={{ fontSize: '0.85rem' }}>Alertes Santé</h6>
                  <span className="position-absolute top-0 end-0 mt-3 me-3 p-2 bg-danger border border-light rounded-circle"></span>
               </div>
            </div>
            <div className="col-6 col-md-3">
               <div className="card border-0 shadow-sm p-3 p-md-4 h-100 text-center rounded-4 bg-white">
                  <div className="bg-info bg-opacity-10 text-info p-3 rounded-circle d-inline-block mx-auto mb-3">
                     <i className="bi bi-geo-alt fs-4 fs-md-3"></i>
                  </div>
                  <h6 className="fw-bold mb-0" style={{ fontSize: '0.85rem' }}>Pharmacies de Garde</h6>
               </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Pharmacies Premium Display */}
            <div className="col-lg-8">
              <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Nos Pharmacies Partenaires</h5>
                  <p className="text-muted small mb-0">Trouvez la pharmacie la plus proche de chez vous.</p>
                </div>
                <Link to="/pharmacies" className="btn btn-sm btn-light rounded-pill fw-bold px-3">Tout voir <i className="bi bi-arrow-right ms-1"></i></Link>
              </div>
              
              <div className="row g-3">
                {filteredPharmacies.length > 0 ? filteredPharmacies.slice(0, 4).map((p: any) => (
                  <div className="col-md-6" key={p?.id_pharmacie}>
                    <div className="card border-0 p-3 h-100 rounded-4 hover-up shadow-sm bg-white" style={{ transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                      <div className="d-flex align-items-start gap-3">
                        <div className="bg-light rounded-4 p-3 d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 64, height: 64 }}>
                          <i className="bi bi-hospital text-success fs-3"></i>
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="fw-bold mb-1 text-dark">{p?.nom || 'Pharmacie'}</h6>
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <span className="badge bg-success-subtle text-success rounded-pill" style={{ fontSize: '0.65rem' }}>Ouvert</span>
                            <small className="text-muted" style={{ fontSize: '0.75rem' }}><i className="bi bi-geo-alt me-1"></i>{p?.ville}</small>
                          </div>
                          <p className="text-muted small mb-0 text-truncate" style={{ fontSize: '0.75rem', maxWidth: '180px' }}>{p?.adresse}</p>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-top border-light d-flex gap-2">
                        <Link to={`/client/commander?id=${p?.id_pharmacie}`} className="btn btn-success w-100 rounded-pill btn-sm fw-bold">
                          Visiter
                        </Link>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="col-12 text-center py-5 text-muted bg-white rounded-4 shadow-sm">
                    <i className="bi bi-search fs-2 mb-3 opacity-50"></i>
                    <p className="mb-0 fw-bold">Aucune pharmacie trouvée</p>
                  </div>
                )}
              </div>
            </div>

            {/* Side Banners */}
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm p-4 rounded-4 text-white mb-4 position-relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1d1d1f 0%, #434343 100%)' }}>
                <div className="position-relative z-1">
                  <span className="badge bg-warning text-dark rounded-pill mb-3 px-3 py-2 fw-bold" style={{ fontSize: '0.65rem' }}>NOUVEAU</span>
                  <h4 className="fw-bold mb-3">Envoyez votre ordonnance</h4>
                  <p className="opacity-75 small mb-4">Gagnez du temps en envoyant la photo de votre ordonnance directement à votre pharmacie.</p>
                  <button className="btn btn-light w-100 rounded-pill fw-bold text-dark shadow-sm">Scanner une ordonnance</button>
                </div>
                <i className="bi bi-file-medical position-absolute bottom-0 end-0 text-white opacity-10" style={{ fontSize: '120px', transform: 'translate(20px, 20px)' }}></i>
              </div>

              <div className="card border-0 shadow-sm p-4 rounded-4 bg-primary bg-opacity-10 text-primary">
                 <h6 className="fw-bold d-flex align-items-center gap-2 mb-3">
                   <i className="bi bi-info-circle-fill"></i> Rappel important
                 </h6>
                 <p className="small mb-0 opacity-75">N'oubliez pas que certains médicaments nécessitent la présentation d'une ordonnance physique lors du retrait.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Public Landing View (for non-authenticated users)
  return (
    <div className="home-container bg-white" style={{ fontFamily: "'Outfit', sans-serif", color: '#1d1d1f' }}>
      
      {/* Hero Section */}
      <section className="hero-section py-5 overflow-hidden position-relative bg-light" style={{ minHeight: '85vh', display: 'flex', alignItems: 'center' }}>
        <div className="container position-relative z-1">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <div className="d-inline-flex align-items-center px-4 py-2 mb-4 rounded-pill bg-success bg-opacity-10 text-success fw-bold small border border-success border-opacity-10 shadow-sm">
                <span className="me-2">🏥</span> Plateforme Multi-Pharmacie Centralisée
              </div>
              <h1 className="display-1 fw-bold mb-4" style={{ letterSpacing: '-0.05em', lineHeight: 1.1, color: '#1d1d1f' }}>
                Votre santé méritait <br/>
                <span className="text-success">plus de simplicité.</span>
              </h1>
              <p className="lead fs-4 text-muted mb-5 fw-light" style={{ maxWidth: '650px' }}>
                Accédez à toutes vos pharmacies préférées en un seul endroit. Commandez vos produits, gérez vos ordonnances et discutez avec vos pharmaciens en toute sécurité.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/pharmacies" className="btn btn-success btn-lg px-5 rounded-pill shadow-lg py-3 fs-6 d-flex align-items-center">
                  <i className="bi bi-geo-alt-fill me-2"></i> Trouver nos pharmacies
                </Link>
                <Link to="/login" className="btn btn-dark btn-lg px-5 rounded-pill shadow-lg py-3 fs-6">
                  Se connecter
                </Link>
                <Link to="/aide" className="btn btn-outline-dark btn-lg px-4 rounded-pill py-3 fs-6 border-2">
                  <i className="bi bi-info-circle me-2"></i> Instructions / Aide
                </Link>
              </div>
            </div>
            <div className="col-lg-5 d-none d-lg-block">
              <div className="position-relative">
                <div className="position-absolute top-50 start-50 translate-middle w-100 h-100 bg-success opacity-10 blur-3xl rounded-circle" style={{ filter: 'blur(120px)' }}></div>
                <img 
                  src={heroImg} 
                  alt="PharmaCare Hero" 
                  className="img-fluid rounded-4 position-relative z-1 shadow-2xl" 
                  style={{ borderRadius: '60px' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Pharmacies Section */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-5">
            <div>
              <h2 className="display-5 fw-bold mb-0">Pharmacies Populaires</h2>
              <p className="text-muted fs-5 mt-2">Découvrez les établissements les plus appréciés de notre réseau.</p>
            </div>
            <Link to="/pharmacies" className="btn btn-link text-success fw-bold text-decoration-none">
              Voir toutes les pharmacies <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>
          <div className="row g-4">
            {nearbyPharmacies.map((p: any) => (
              <div className="col-md-4" key={p.id_pharmacie}>
                <div className="card h-100 border-0 shadow-sm p-2" style={{ borderRadius: '32px' }}>
                  <div className="bg-light rounded-4 mb-3 overflow-hidden" style={{ height: '200px' }}>
                    <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted opacity-50">
                      <i className="bi bi-hospital fs-1"></i>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="fw-bold mb-0">{p.nom}</h5>
                      <span className="badge bg-success-subtle text-success rounded-pill px-3">Ouvert</span>
                    </div>
                    <p className="text-muted small mb-3">{p.ville}, {p.adresse}</p>
                    <Link to={`/login`} className="btn btn-light w-100 rounded-pill fw-bold">Se connecter pour commander</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-5 bg-light">
        <div className="container text-center">
           <h2 className="display-5 fw-bold mb-5">Nos Services</h2>
           <div className="row g-4">
              <div className="col-md-3">
                 <div className="p-4 bg-white rounded-4 shadow-sm h-100">
                    <i className="bi bi-truck text-success fs-1 mb-3 d-block"></i>
                    <h6 className="fw-bold">Livraison à domicile</h6>
                 </div>
              </div>
              <div className="col-md-3">
                 <div className="p-4 bg-white rounded-4 shadow-sm h-100">
                    <i className="bi bi-chat-heart text-primary fs-1 mb-3 d-block"></i>
                    <h6 className="fw-bold">Conseils Pharmaceutiques</h6>
                 </div>
              </div>
              <div className="col-md-3">
                 <div className="p-4 bg-white rounded-4 shadow-sm h-100">
                    <i className="bi bi-clipboard2-pulse text-danger fs-1 mb-3 d-block"></i>
                    <h6 className="fw-bold">Analyse d'ordonnance</h6>
                 </div>
              </div>
              <div className="col-md-3">
                 <div className="p-4 bg-white rounded-4 shadow-sm h-100">
                    <i className="bi bi-geo-alt text-info fs-1 mb-3 d-block"></i>
                    <h6 className="fw-bold">Pharmacies de Garde</h6>
                 </div>
              </div>
           </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

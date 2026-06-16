import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { panierAPI, ordersAPI, pharmaciesAPI } from '../../../services/api';
import cashImg from '../../../assets/img/cash.png';
import orangeImg from '../../../assets/img/orange-money.png';
import mtnImg from '../../../assets/img/mtn-momo.png';

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({ iconUrl: markerIcon, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const ClientCheckout = () => {
  const [searchParams] = useSearchParams();
  const pharmacieId = parseInt(searchParams.get('id') || '0');
  const navigate = useNavigate();

  const [panier, setPanier] = useState<any>(null);
  const [pharmacy, setPharmacy] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1=mode, 2=livraison details, 3=paiement, 4=confirmation

  // Order config
  const [deliveryMode, setDeliveryMode] = useState('retrait');
  const [payment, setPayment] = useState('Espèces');
  const [prescription, setPrescription] = useState<File | null>(null);

  // Delivery details
  const [address, setAddress] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [distance, setDistance] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  // Result
  const [orderResult, setOrderResult] = useState<any>(null);

  const handleSearch = async (query?: string) => {
    const q = query || searchQuery;
    if (!q) return;
    setSearching(true);
    setSuggestions([]);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&countrycodes=cm&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) {
        setLat(parseFloat(data[0].lat));
        setLng(parseFloat(data[0].lon));
        setAddress(data[0].display_name);
        setSearchQuery(data[0].display_name);
      } else {
        if (!query) alert('Lieu non trouvé.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const handleInputChange = async (val: string) => {
    setSearchQuery(val);
    if (val.length > 2) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&countrycodes=cm&limit=5`);
        const data = await res.json();
        setSuggestions(data);
      } catch (err) { console.error(err); }
    } else {
      setSuggestions([]);
    }
  };

  const ChangeView = ({ center }: { center: [number, number] }) => {
    const map = useMapEvents({});
    useEffect(() => {
      if (center[0] !== 0) {
        map.flyTo(center, 15, { animate: true, duration: 1.5 });
      }
    }, [center, map]);
    return null;
  };

  useEffect(() => {
    if (lat && lng && pharmacy?.latitude && pharmacy?.longitude) {
      setDistance(calculateDistance(Number(pharmacy.latitude), Number(pharmacy.longitude), lat, lng));
    }
  }, [lat, lng, pharmacy]);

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

  const items = panier?.items || [];
  const subtotal = items.reduce((s: number, i: any) => s + Number(i.produit?.prixunitaire || 0) * i.quantite, 0);
  
  // Frais de livraison: 200 FCFA par km, min 500, gratuit si > 15000 FCFA
  const calculatedFee = distance > 0 ? Math.max(500, Math.ceil(distance) * 200) : 0;
  const deliveryFee = deliveryMode === 'livraison' && subtotal < 15000 ? calculatedFee : 0;
  
  const total = subtotal + deliveryFee;
  const hasOrdonnance = items.some((i: any) => i.produit?.ordonnance_requise);

  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setLat(e.latlng.lat);
        setLng(e.latlng.lng);
      },
    });
    return lat && lng ? <Marker position={[lat, lng]} /> : null;
  };

  const handleSubmitOrder = async () => {
    if (hasOrdonnance && !prescription) {
      alert('Une ordonnance est requise pour certains produits.');
      return;
    }
    setSubmitting(true);
    try {
      const orderData = {
        id_pharmacie: pharmacieId,
        items: items.map((i: any) => ({ id_produit: i.produit.id_produit, quantite: i.quantite })),
        methode_paiement: payment,
        modelivraison: deliveryMode === 'livraison' ? 'livraison' : 'retrait en pharmacie',
        latitude: lat,
        longitude: lng,
        adresse_detaillee: addressDetail,
        notes_livraison: deliveryNotes,
      };
      const res = await ordersAPI.create(orderData);

      if (prescription) {
        const formData = new FormData();
        formData.append('file', prescription);
        await ordersAPI.uploadPrescription(res.data.id_commande, formData);
      }

      // Clear the cart
      await panierAPI.clear(pharmacieId);
      setOrderResult(res.data);
      setStep(4);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Erreur lors de la commande');
    }
    finally { setSubmitting(false); }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { setLat(pos.coords.latitude); setLng(pos.coords.longitude); },
        () => alert('Impossible de récupérer votre position.'),
        { enableHighAccuracy: true }
      );
    } else {
      alert('La géolocalisation n\'est pas supportée par votre navigateur.');
    }
  };

  if (!pharmacieId) return <div className="text-center py-5"><Link to="/" className="btn btn-success rounded-pill px-4">Retour</Link></div>;
  if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;
  if (items.length === 0 && step !== 4) return (
    <div className="text-center py-5">
      <i className="bi bi-cart-x text-muted" style={{ fontSize: '4rem' }}></i>
      <h4 className="fw-bold mt-3">Panier vide</h4>
      <Link to={`/client/commander?id=${pharmacieId}`} className="btn btn-success rounded-pill px-4 mt-3">Retour au catalogue</Link>
    </div>
  );

  return (
    <div style={{ fontFamily: "'Outfit', sans-serif", maxWidth: 900, margin: '0 auto' }}>
      {/* Progress Steps */}
      {step < 4 && (
        <div className="d-flex justify-content-center gap-2 mb-5">
          {[
            { n: 1, label: 'Mode', icon: 'bi-truck' },
            { n: 2, label: deliveryMode === 'livraison' ? 'Adresse' : 'Récapitulatif', icon: deliveryMode === 'livraison' ? 'bi-geo-alt' : 'bi-list-check' },
            { n: 3, label: 'Paiement', icon: 'bi-credit-card' },
          ].map((s) => (
            <div key={s.n} className="d-flex align-items-center gap-2">
              <div className={`rounded-circle d-flex align-items-center justify-content-center ${step >= s.n ? 'bg-success text-white' : 'bg-light text-muted'}`} style={{ width: 40, height: 40, transition: 'all 0.3s' }}>
                <i className={`bi ${s.icon}`}></i>
              </div>
              <span className={`small fw-bold d-none d-md-inline ${step >= s.n ? 'text-success' : 'text-muted'}`}>{s.label}</span>
              {s.n < 3 && <div className={`mx-2 ${step > s.n ? 'bg-success' : 'bg-light'}`} style={{ width: 40, height: 3, borderRadius: 2, transition: 'all 0.3s' }}></div>}
            </div>
          ))}
        </div>
      )}

      {/* Step 1: Delivery Mode */}
      {step === 1 && (
        <div className="card border-0 shadow-sm rounded-4 p-5">
          <h3 className="fw-bold mb-4 text-center">Comment souhaitez-vous récupérer votre commande ?</h3>
          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <div className={`card h-100 rounded-4 p-4 text-center cursor-pointer transition-all ${deliveryMode === 'retrait' ? 'border-success border-2 bg-success bg-opacity-10 shadow-sm' : 'border'}`}
                onClick={() => setDeliveryMode('retrait')} style={{ cursor: 'pointer' }}>
                <i className={`bi bi-shop fs-1 ${deliveryMode === 'retrait' ? 'text-success' : 'text-muted'} mb-3`}></i>
                <h5 className="fw-bold">Retrait en pharmacie</h5>
                <p className="text-muted small mb-2">Récupérez votre commande directement à la pharmacie.</p>
                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2">Gratuit</span>
              </div>
            </div>
            <div className="col-md-6">
              <div className={`card h-100 rounded-4 p-4 text-center cursor-pointer transition-all ${deliveryMode === 'livraison' ? 'border-success border-2 bg-success bg-opacity-10 shadow-sm' : 'border'}`}
                onClick={() => setDeliveryMode('livraison')} style={{ cursor: 'pointer' }}>
                <i className={`bi bi-truck fs-1 ${deliveryMode === 'livraison' ? 'text-success' : 'text-muted'} mb-3`}></i>
                <h5 className="fw-bold">Livraison à domicile</h5>
                <p className="text-muted small mb-2">Faites-vous livrer à l'adresse de votre choix.</p>
                <span className="badge bg-warning bg-opacity-10 text-warning rounded-pill px-3 py-2">
                  {subtotal >= 10000 ? 'Gratuit (> 10 000 FCFA)' : '1 000 FCFA'}
                </span>
              </div>
            </div>
          </div>
          <button className="btn btn-success rounded-pill py-3 px-5 fw-bold mx-auto d-block shadow-sm" onClick={() => setStep(2)}>
            Continuer <i className="bi bi-arrow-right ms-2"></i>
          </button>
        </div>
      )}

      {/* Step 2: Delivery Details or Summary */}
      {step === 2 && (
        <div className="card border-0 shadow-sm rounded-4 p-5">
          {deliveryMode === 'livraison' ? (
            <>
              <h3 className="fw-bold mb-4"><i className="bi bi-geo-alt text-success me-2"></i>Adresse de livraison</h3>
              <div className="mb-3">
                <label className="form-label fw-bold small">Adresse principale</label>
                <input type="text" className="form-control rounded-4 bg-light border-0 py-3 px-4" placeholder="Ex: Quartier Bastos, Rue 123" value={address} onChange={e => setAddress(e.target.value)} />
              </div>
              <div className="mb-3">
                <label className="form-label fw-bold small">Détails supplémentaires</label>
                <input type="text" className="form-control rounded-4 bg-light border-0 py-3 px-4" placeholder="Bâtiment, étage, repère..." value={addressDetail} onChange={e => setAddressDetail(e.target.value)} />
              </div>
              <div className="mb-4">
                <label className="form-label fw-bold small">Instructions pour le livreur</label>
                <textarea className="form-control rounded-4 bg-light border-0 py-3 px-4" rows={2} placeholder="Appeler à l'arrivée, sonner 2 fois..." value={deliveryNotes} onChange={e => setDeliveryNotes(e.target.value)} />
              </div>

              {/* Interactive Map with Search */}
              <div className="card border-0 rounded-4 overflow-hidden mb-4 bg-light shadow-sm">
                <div className="p-4 bg-white border-bottom">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0"><i className="bi bi-map me-2 text-success"></i>Point de livraison</h6>
                    <button className="btn btn-primary btn-sm rounded-pill px-4" onClick={handleGetLocation}>
                      <i className="bi bi-geo-alt-fill me-1"></i>Ma position
                    </button>
                  </div>
                  
                  {/* Search Bar with Autocomplete */}
                  <div className="position-relative">
                    <div className="input-group mb-0">
                      <input 
                        type="text" 
                        className="form-control border-0 bg-light rounded-start-pill px-4 py-3" 
                        placeholder="Rechercher un quartier (ex: Akwa, Bastos...)" 
                        value={searchQuery}
                        onChange={e => handleInputChange(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSearch()}
                      />
                      <button className="btn btn-success rounded-end-pill px-4" onClick={() => handleSearch()} disabled={searching}>
                        {searching ? <span className="spinner-border spinner-border-sm"></span> : <i className="bi bi-search"></i>}
                      </button>
                    </div>

                    {suggestions.length > 0 && (
                      <div className="position-absolute w-100 mt-1 bg-white shadow-lg rounded-4 overflow-hidden border-0" style={{ zIndex: 1000 }}>
                        {suggestions.map((s, i) => (
                          <div 
                            key={i} 
                            className="p-3 border-bottom cursor-pointer hover-bg-light transition-all" 
                            style={{ cursor: 'pointer', backgroundColor: '#fff' }}
                            onClick={() => {
                              setLat(parseFloat(s.lat));
                              setLng(parseFloat(s.lon));
                              setAddress(s.display_name);
                              setSearchQuery(s.display_name);
                              setSuggestions([]);
                            }}
                          >
                            <i className="bi bi-geo-alt me-2 text-success"></i>
                            <span className="small fw-bold">{s.display_name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ height: 350 }}>
                  <MapContainer 
                    center={lat && lng ? [lat, lng] : [4.05, 9.7]} 
                    zoom={13} 
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {lat && lng && <ChangeView center={[lat, lng]} />}
                    <LocationMarker />
                    {pharmacy?.latitude && pharmacy?.longitude && (
                      <Marker 
                        position={[Number(pharmacy.latitude), Number(pharmacy.longitude)]}
                        icon={L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/169/169837.png', iconSize: [32, 32] })}
                      />
                    )}
                  </MapContainer>
                </div>
                {distance > 0 && (
                  <div className={`p-3 text-center fw-bold small ${distance > 30 ? 'bg-danger bg-opacity-10 text-danger' : 'bg-success bg-opacity-10 text-success'}`}>
                    <i className={`bi ${distance > 30 ? 'bi-exclamation-octagon-fill' : 'bi-info-circle'} me-2`}></i>
                    {distance > 30 
                      ? `Distance trop grande (${distance.toFixed(1)} km). Nous ne livrons pas au-delà de 30 km de la pharmacie.` 
                      : `Distance estimée : ${distance.toFixed(1)} km | Frais : ${deliveryFee.toLocaleString()} FCFA`}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <h3 className="fw-bold mb-4"><i className="bi bi-shop text-success me-2"></i>Retrait en pharmacie</h3>
              <div className="card border rounded-4 p-4 bg-light mb-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-success bg-opacity-10 p-3 rounded-4"><i className="bi bi-hospital text-success fs-3"></i></div>
                  <div>
                    <h5 className="fw-bold mb-1">{pharmacy?.nom}</h5>
                    <p className="text-muted mb-0 small"><i className="bi bi-geo-alt me-1"></i>{pharmacy?.adresse}, {pharmacy?.ville}</p>
                    {pharmacy?.telephone && <p className="text-muted mb-0 small"><i className="bi bi-telephone me-1"></i>{pharmacy?.telephone}</p>}
                  </div>
                </div>
              </div>
              <p className="text-muted small">Votre commande sera prête pour retrait après validation par la pharmacie.</p>
            </>
          )}

          {/* Order Summary */}
          <h5 className="fw-bold mt-4 mb-3">Récapitulatif de la commande</h5>
          <div className="d-grid gap-2 mb-4">
            {items.map((item: any) => (
              <div key={item.id_details} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                <div>
                  <span className="fw-bold small">{item.produit?.nomproduit}</span>
                  <span className="text-muted small ms-2">x{item.quantite}</span>
                </div>
                <span className="fw-bold small">{(Number(item.produit?.prixunitaire) * item.quantite).toLocaleString()} FCFA</span>
              </div>
            ))}
            {deliveryFee > 0 && (
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Frais de livraison</span>
                <span className="fw-bold small">{deliveryFee.toLocaleString()} FCFA</span>
              </div>
            )}
            <div className="d-flex justify-content-between py-2">
              <span className="fw-bold">Total</span>
              <span className="fw-bold text-success fs-5">{total.toLocaleString()} FCFA</span>
            </div>
          </div>

          <div className="d-flex gap-3">
            <button className="btn btn-outline-dark rounded-pill py-3 px-4 flex-grow-1" onClick={() => setStep(1)}>
              <i className="bi bi-arrow-left me-2"></i>Retour
            </button>
            <button className="btn btn-success rounded-pill py-3 px-4 flex-grow-1 fw-bold shadow-sm" 
              onClick={() => setStep(3)} disabled={(deliveryMode === 'livraison' && (!address || distance > 30))}>
              Continuer vers le paiement <i className="bi bi-arrow-right ms-2"></i>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Payment */}
      {step === 3 && (
        <div className="card border-0 shadow-sm rounded-4 p-5">
          <h3 className="fw-bold mb-4"><i className="bi bi-credit-card text-success me-2"></i>Moyen de paiement</h3>
          <div className="row g-3 mb-4">
            {[{ id: 'Espèces', img: cashImg, label: 'Espèces' }, { id: 'Orange Money', img: orangeImg, label: 'Orange Money' }, { id: 'MTN MoMo', img: mtnImg, label: 'MTN MoMo' }].map(p => (
              <div className="col-md-4" key={p.id}>
                <div className={`card rounded-4 p-4 text-center cursor-pointer transition-all h-100 ${payment === p.id ? 'border-success border-2 bg-success bg-opacity-10 shadow-sm' : 'border'}`}
                  onClick={() => setPayment(p.id)} style={{ cursor: 'pointer' }}>
                  <img src={p.img} style={{ height: 48, objectFit: 'contain' }} alt="" className="mx-auto mb-3" />
                  <h6 className="fw-bold mb-0">{p.label}</h6>
                </div>
              </div>
            ))}
          </div>

          {['Orange Money', 'MTN MoMo'].includes(payment) && (
            <div className="mb-4 p-4 border border-primary border-opacity-25 rounded-4 bg-primary bg-opacity-10">
              <label className="form-label fw-bold small text-primary"><i className="bi bi-phone me-2"></i>Numéro de téléphone {payment}</label>
              <div className="input-group">
                <span className="input-group-text bg-white border-0 rounded-start-4">+237</span>
                <input type="tel" className="form-control rounded-end-4 bg-white border-0 py-3 px-3" placeholder="6xx xxx xxx" />
              </div>
              <p className="text-muted small mt-2 mb-0">Une demande de confirmation sera envoyée sur ce numéro.</p>
            </div>
          )}

          {hasOrdonnance && (
            <div className={`mb-4 p-4 border rounded-4 ${!prescription ? 'border-danger bg-danger bg-opacity-10' : 'border-success bg-success bg-opacity-10'}`}>
              <label className={`form-label fw-bold small ${!prescription ? 'text-danger' : 'text-success'}`}>
                <i className={`bi ${!prescription ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill'} me-2`}></i>
                {!prescription ? 'Une ordonnance est OBLIGATOIRE pour cette commande' : 'Ordonnance ajoutée avec succès'}
              </label>
              <input type="file" className="form-control rounded-3" accept="image/*,.pdf"
                onChange={e => setPrescription(e.target.files ? e.target.files[0] : null)} />
              {!prescription && <p className="text-danger small mt-2 mb-0">Certains articles de votre panier ne peuvent être délivrés sans prescription médicale valide.</p>}
            </div>
          )}

          {/* Final Summary */}
          <div className="bg-light rounded-4 p-4 mb-4">
            <div className="row">
              <div className="col-md-6">
                <small className="text-muted d-block mb-1">Mode</small>
                <span className="fw-bold"><i className={`bi ${deliveryMode === 'livraison' ? 'bi-truck' : 'bi-shop'} me-2 text-success`}></i>{deliveryMode === 'livraison' ? 'Livraison à domicile' : 'Retrait en pharmacie'}</span>
              </div>
              <div className="col-md-6 text-md-end">
                <small className="text-muted d-block mb-1">Total à payer</small>
                <span className="fw-bold fs-4 text-success">{total.toLocaleString()} FCFA</span>
              </div>
            </div>
          </div>

          <div className="d-flex gap-3">
            <button className="btn btn-outline-dark rounded-pill py-3 px-4 flex-grow-1" onClick={() => setStep(2)}>
              <i className="bi bi-arrow-left me-2"></i>Retour
            </button>
            <button className={`btn btn-success rounded-pill py-3 px-4 flex-grow-1 fw-bold shadow-sm ${hasOrdonnance && !prescription ? 'opacity-50' : ''}`} 
              onClick={async () => {
                if (hasOrdonnance && !prescription) {
                  return;
                }
                if (['Orange Money', 'MTN MoMo'].includes(payment)) {
                  setSubmitting(true);
                  // Simuler le traitement du paiement mobile
                  await new Promise(r => setTimeout(r, 2500));
                }
                handleSubmitOrder();
              }} 
              disabled={submitting || (hasOrdonnance && !prescription)}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  {['Orange Money', 'MTN MoMo'].includes(payment) ? 'Traitement paiement...' : 'Validation...'}
                </>
              ) : (
                <>
                  <i className={`bi ${hasOrdonnance && !prescription ? 'bi-lock-fill' : 'bi-check-circle'} me-2`}></i>
                  {hasOrdonnance && !prescription ? 'Ordonnance requise' : 'Confirmer la commande'}
                </>
              )}
            </button>
          </div>
          {hasOrdonnance && !prescription && (
            <div className="text-center mt-3">
              <span className="badge bg-danger bg-opacity-10 text-danger px-3 py-2 rounded-pill">
                <i className="bi bi-info-circle me-1"></i> Veuillez télécharger votre ordonnance pour continuer.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
          <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-4" style={{ width: 100, height: 100 }}>
            <i className="bi bi-check-lg text-success" style={{ fontSize: '3rem' }}></i>
          </div>
          <h2 className="fw-bold mb-2">Commande confirmée ! 🎉</h2>
          <p className="text-muted mb-1">Votre commande <strong>#{orderResult?.id_commande}</strong> a été enregistrée avec succès.</p>
          <p className="text-muted mb-4">
            {deliveryMode === 'livraison'
              ? 'Vous serez notifié dès que votre commande sera en route.'
              : `Rendez-vous à ${pharmacy?.nom} pour le retrait.`}
          </p>
          <div className="d-flex gap-3 justify-content-center">
            <Link to="/client/commandes" className="btn btn-success rounded-pill px-5 py-3 fw-bold shadow-sm">
              <i className="bi bi-bag-check me-2"></i>Voir mes commandes
            </Link>
            <Link to="/" className="btn btn-outline-dark rounded-pill px-5 py-3 fw-bold">
              <i className="bi bi-grid me-2"></i>Retour à l'accueil
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientCheckout;

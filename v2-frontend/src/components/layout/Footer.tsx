import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer-section mt-5 pt-5 pb-4 bg-dark text-white position-relative overflow-hidden" style={{ borderRadius: '40px 40px 0 0', fontFamily: "'Outfit', sans-serif" }}>
      {/* Decorative gradient orb */}
      <div className="position-absolute top-0 start-50 translate-middle w-100 h-100 bg-success opacity-10 blur-3xl rounded-circle" style={{ filter: 'blur(100px)', zIndex: 0 }}></div>
      
      <div className="container position-relative z-1 pt-4">
        <div className="row g-5 mb-5 pb-4 border-bottom border-white border-opacity-10">
          <div className="col-lg-4 text-center text-lg-start pe-lg-5">
            <h3 className="fw-bold text-white mb-3 d-flex align-items-center justify-content-center justify-content-lg-start gap-2">
              <i className="bi bi-shield-plus text-success"></i> PharmaCare
            </h3>
            <p className="text-muted mb-4" style={{ lineHeight: 1.8, fontSize: '0.9rem' }}>
              La première plateforme de santé connectée. Nous facilitons l'accès aux soins, simplifions vos commandes en pharmacie et sécurisons vos données médicales.
            </p>
            <div className="d-flex gap-3 justify-content-center justify-content-lg-start">
              <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}><i className="bi bi-facebook"></i></a>
              <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}><i className="bi bi-twitter-x"></i></a>
              <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}><i className="bi bi-instagram"></i></a>
              <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}><i className="bi bi-linkedin"></i></a>
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-2 ms-lg-auto">
            <h6 className="fw-bold mb-4 text-white">Navigation</h6>
            <ul className="list-unstyled d-flex flex-column gap-3">
              <li><Link to="/" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>Accueil</Link></li>
              <li><Link to="/pharmacies" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>Nos Pharmacies</Link></li>
              <li><Link to="/produits" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>Catalogue Produits</Link></li>
              <li><Link to="/garde" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>Pharmacies de Garde</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h6 className="fw-bold mb-4 text-white">Légal & Support</h6>
            <ul className="list-unstyled d-flex flex-column gap-3">
              <li><a href="#" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>Confidentialité</a></li>
              <li><a href="#" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>CGU / CGV</a></li>
              <li><a href="#" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>Centre d'Aide</a></li>
              <li><a href="mailto:contact@pharmacare.com" className="text-muted text-decoration-none hover-text-success transition-all" style={{ fontSize: '0.9rem' }}>Nous Contacter</a></li>
            </ul>
          </div>

          <div className="col-md-4 col-lg-3 text-center text-md-start">
            <h6 className="fw-bold mb-4 text-white">Application Mobile</h6>
            <p className="text-muted mb-4" style={{ fontSize: '0.85rem' }}>Emportez votre santé partout avec vous. Téléchargez l'application PharmaCare.</p>
            <div className="d-flex flex-column gap-2">
              <button className="btn btn-light rounded-pill px-4 py-2 fw-bold text-dark d-flex align-items-center justify-content-center gap-2 transition-all hover-scale">
                <i className="bi bi-apple fs-5"></i> App Store
              </button>
              <button className="btn btn-outline-light rounded-pill px-4 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 transition-all hover-scale mt-2">
                <i className="bi bi-google-play fs-5"></i> Google Play
              </button>
            </div>
          </div>
        </div>

        <div className="row align-items-center">
          <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
            <small className="text-muted opacity-75" style={{ fontSize: '0.8rem' }}>© 2026 PharmaCare Solutions. Tous droits réservés.</small>
          </div>
          <div className="col-md-6 text-center text-md-end">
            <div className="d-inline-flex align-items-center bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 border border-success border-opacity-25" style={{ fontSize: '0.75rem' }}>
              <span className="me-2 spinner-grow spinner-grow-sm text-success" role="status" style={{ width: '8px', height: '8px' }}></span>
              Systèmes Opérationnels
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

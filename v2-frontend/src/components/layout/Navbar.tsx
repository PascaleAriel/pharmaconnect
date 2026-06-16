import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePharmacie } from '../../context/PharmacieContext';
import logoImg from '../../assets/img/PC.png';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { pharmacieActive } = usePharmacie();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isPublicPage = location.pathname === '/' || location.pathname === '/pharmacies' || location.pathname === '/produits';

  return (
    <nav className="navbar navbar-expand-lg sticky-top bg-white px-3 px-lg-5" style={{
      borderBottom: '1px solid #f0f0f0',
      zIndex: 1060
    }}>
      <div className="container-fluid">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <img src={logoImg} alt="PharmaCare" style={{ height: '40px', marginRight: '10px' }} />
          <span className="fw-bold fs-4" style={{ color: '#198754', letterSpacing: '-0.03em' }}>Pharma<span className="text-dark">Care</span></span>
        </Link>
        
        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">
              <Link className={`nav-link px-3 fw-medium ${location.pathname === '/' ? 'text-success' : 'text-dark opacity-75'}`} to="/">Accueil</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link px-3 fw-medium ${location.pathname === '/pharmacies' ? 'text-success' : 'text-dark opacity-75'}`} to="/pharmacies">Nos Pharmacies</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link px-3 fw-medium ${location.pathname === '/produits' ? 'text-success' : 'text-dark opacity-75'}`} to="/produits">Catalogue</Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            {isAuthenticated ? (
              <div className="dropdown">
                <button className="btn btn-light rounded-pill px-4 d-flex align-items-center gap-3 border shadow-sm py-2" type="button" data-bs-toggle="dropdown">
                  <div className="text-end d-none d-md-block" style={{ lineHeight: 1.1 }}>
                     <div className="fw-bold small">{user?.prenom} {user?.nom}</div>
                     <small className="text-success" style={{ fontSize: '0.7rem' }}>{user?.roleName}</small>
                  </div>
                  <img src={`https://ui-avatars.com/api/?name=${user?.nom}&background=198754&color=fff`} className="rounded-circle" style={{ width: 32, height: 32 }} alt="" />
                </button>
                <ul className="dropdown-menu dropdown-menu-end border-0 shadow-lg mt-2 p-2" style={{ borderRadius: '20px', minWidth: '220px' }}>
                  <li>
                    <Link className="dropdown-item rounded-4 p-3 d-flex align-items-center gap-3" to={user?.idrole === 4 ? '/' : (user?.idrole === 1 ? '/admin' : user?.idrole === 2 ? '/pharmacien' : '/comptable')}>
                       <div className="bg-success bg-opacity-10 text-success p-2 rounded-3"><i className="bi bi-speedometer2"></i></div>
                       <span className="fw-bold">Mon Espace</span>
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item rounded-4 p-3 d-flex align-items-center gap-3" to={user?.idrole === 4 ? '/client/profil' : '/profil'}>
                       <div className="bg-primary bg-opacity-10 text-primary p-2 rounded-3"><i className="bi bi-person"></i></div>
                       <span className="fw-bold">Mon Profil</span>
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider opacity-50" /></li>
                  <li>
                    <button className="dropdown-item rounded-4 p-3 d-flex align-items-center gap-3 text-danger" onClick={handleLogout}>
                       <div className="bg-danger bg-opacity-10 text-danger p-2 rounded-3"><i className="bi bi-box-arrow-right"></i></div>
                       <span className="fw-bold">Déconnexion</span>
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link className="btn btn-success rounded-pill px-4 shadow-sm fw-bold" to="/login">Connexion</Link>
                <Link className="btn btn-dark rounded-pill px-4 shadow-sm fw-bold d-none d-md-inline-block" to="/signup">Créer un compte</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

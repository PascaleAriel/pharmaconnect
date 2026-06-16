import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePharmacie } from '../../context/PharmacieContext';
import { pharmaciesAPI, panierAPI, notificationsAPI } from '../../services/api';
import { notificationService } from '../../services/notification.service';
import AIAssistant from '../common/AIAssistant';
import { Toaster, toast } from 'react-hot-toast';
import logoImg from '../../assets/img/PC.png';

interface SidebarLink {
  path: string;
  icon: string;
  label: string;
  badge?: number;
}

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { pharmacieActive, setPharmacieActive } = usePharmacie();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [cartCount, setCartCount] = useState(0);
  const [notifCount, setNotifCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  // Real-time notifications connection
  useEffect(() => {
    if (user) {
      notificationService.connect();
      notificationService.onNotification((newNotif) => {
        setNotifCount(prev => prev + 1);
        setNotifications(prev => [newNotif, ...prev.slice(0, 7)]);
        toast.success(newNotif.contenu, { duration: 4000, icon: '🔔' });
      });
    }
    return () => notificationService.disconnect();
  }, [user]);

  // Sync pharmacy logic
  useEffect(() => {
    const sync = async () => {
      if (user?.id_pharmacie && (!pharmacieActive || pharmacieActive.id_pharmacie !== user.id_pharmacie)) {
        try {
          const res = await pharmaciesAPI.getOne(user.id_pharmacie);
          setPharmacieActive(res.data);
          return;
        } catch (err) { console.error(err); }
      }
      const urlPharmaId = searchParams.get('id');
      const pendingId = sessionStorage.getItem('pendingPharmacieSync');
      const targetId = urlPharmaId || pendingId;
      if (targetId && (!pharmacieActive || pharmacieActive.id_pharmacie !== parseInt(targetId))) {
        try {
          const res = await pharmaciesAPI.getAll();
          const pharmacie = res.data.find((p: any) => p.id_pharmacie === parseInt(targetId));
          if (pharmacie) {
            setPharmacieActive(pharmacie);
            sessionStorage.removeItem('pendingPharmacieSync');
          }
        } catch (err) { console.error(err); }
      }
    };
    sync();
  }, [user, searchParams]);

  useEffect(() => {
    if (user?.idrole === 4 && pharmacieActive) {
      panierAPI.getCount(pharmacieActive.id_pharmacie)
        .then(res => setCartCount(res.data.count))
        .catch(() => {});
    }
  }, [user, pharmacieActive, location]);

  useEffect(() => {
    if (user) {
      notificationsAPI.getUnreadCount()
        .then(res => setNotifCount(res.data.count || 0))
        .catch(() => {});
      notificationsAPI.getAll()
        .then(res => setNotifications((res.data || []).slice(0, 8)))
        .catch(() => {});
    }
  }, [user, location]);

  const handleLogout = () => { logout(); navigate('/'); };

  const getSidebarLinks = (): SidebarLink[] => {
    if (!user) return [];
    const pharmaQuery = pharmacieActive ? `?id=${pharmacieActive.id_pharmacie}` : '';
    switch (user.idrole) {
      case 1:
        if (!user.id_pharmacie) {
          return [
            { path: '/admin', icon: 'bi-house-door', label: 'Accueil' },
            { path: '/admin/pharmacies', icon: 'bi-hospital', label: 'Pharmacies' },
            { path: '/admin/utilisateurs', icon: 'bi-people', label: 'Utilisateurs' },
            { path: '/admin/catalogue', icon: 'bi-journal-medical', label: 'Catalogue Global' },
            { path: '/admin/messagerie', icon: 'bi-chat-dots', label: 'Messagerie' },
          ];
        }
        return [
          { path: '/admin', icon: 'bi-house-door', label: 'Accueil' },
          { path: '/admin/utilisateurs', icon: 'bi-people', label: 'Utilisateurs' },
          { path: '/admin/catalogue', icon: 'bi-journal-medical', label: 'Catalogue Global' },
          { path: '/admin/produits', icon: 'bi-box-seam', label: 'Inventaire local' },
          { path: '/admin/commandes', icon: 'bi-cart', label: 'Commandes' },
          { path: '/admin/messagerie', icon: 'bi-chat-dots', label: 'Messagerie' },
          { path: '/admin/statistiques', icon: 'bi-graph-up', label: 'Statistiques' },
        ];
      case 2:
        return [
          { path: '/pharmacien', icon: 'bi-house-door', label: 'Accueil' },
          { path: '/pharmacien/stocks', icon: 'bi-box-seam', label: 'Stocks' },
          { path: '/pharmacien/ventes-ligne', icon: 'bi-cart-check', label: 'Ventes en ligne' },
          { path: '/pharmacien/messagerie', icon: 'bi-chat-dots', label: 'Messagerie' },
        ];
      case 3:
        return [
          { path: '/comptable', icon: 'bi-house-door', label: 'Accueil' },
          { path: '/comptable/factures', icon: 'bi-receipt', label: 'Factures' },
          { path: '/comptable/messagerie', icon: 'bi-chat-dots', label: 'Messagerie' },
        ];
      case 4:
        return [
          { path: `/client/commander${pharmaQuery}`, icon: 'bi-search', label: 'Rechercher' },
          { path: `/client/commandes${pharmaQuery}`, icon: 'bi-bag-check', label: 'Commandes' },
          { path: `/client/panier${pharmaQuery}`, icon: 'bi-cart3', label: 'Panier', badge: cartCount },
          { path: '/client/messagerie', icon: 'bi-chat-dots', label: 'Messages' },
        ];
      default: return [];
    }
  };

  const getRoleName = () => {
    if (!user) return '';
    if (user.idrole === 1) return user.id_pharmacie ? 'Admin Pharmacie' : 'Admin Général';
    switch (user.idrole) {
      case 2: return 'Pharmacien';
      case 3: return 'Comptable';
      case 4: return 'Client';
      default: return '';
    }
  };

  return (
    <div className="wrapper" style={{ display: 'flex', minHeight: '100vh' }}>
      <Toaster position="top-right" />
      
      {/* Sidebar Overlay for Mobile */}
      {showSidebar && <div className="sidebar-overlay d-md-none" onClick={() => setShowSidebar(false)}></div>}

      <aside className={`sidebar shadow-sm ${showSidebar ? 'show' : ''} ${user?.idrole === 4 ? 'd-none d-md-flex flex-column' : ''}`}>
        <div className="sidebar-header text-center">
          <Link to="/" className="text-decoration-none d-flex align-items-center justify-content-center gap-2">
            <img src={logoImg} alt="PharmaCare" style={{ height: '32px' }} />
            <h3 className="fw-bold text-success mb-0">PharmaCare</h3>
          </Link>
          <div className="mt-2"><span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-2">{getRoleName()}</span></div>
          {user?.idrole === 4 && pharmacieActive && (
            <div className="mt-3 rounded-4 overflow-hidden" style={{ border: '1px solid #a5d6a7' }}>
              <div className="p-3" style={{ background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #43a047 100%)' }}>
                <div className="d-flex align-items-center gap-2">
                  <div className="bg-white bg-opacity-25 rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 40, height: 40 }}>
                    <i className="bi bi-hospital text-white fs-5"></i>
                  </div>
                  <div>
                    <small className="text-white fw-bold d-block opacity-75" style={{ fontSize: '0.6rem', letterSpacing: '0.1em' }}>PHARMACIE ACTIVE</small>
                    <strong className="text-white" style={{ fontSize: '0.9rem' }}>{pharmacieActive.nom}</strong>
                  </div>
                </div>
              </div>
              <div className="p-2" style={{ background: '#e8f5e9' }}>
                {pharmacieActive.adresse && (
                  <div className="d-flex align-items-start gap-2 py-1 px-1">
                    <i className="bi bi-geo-alt-fill text-success flex-shrink-0" style={{ fontSize: '0.75rem', marginTop: '2px' }}></i>
                    <small className="text-dark" style={{ fontSize: '0.75rem', lineHeight: 1.3 }}>{pharmacieActive.adresse}</small>
                  </div>
                )}
                {pharmacieActive.ville && (
                  <div className="d-flex align-items-center gap-2 py-1 px-1">
                    <i className="bi bi-building text-success flex-shrink-0" style={{ fontSize: '0.75rem' }}></i>
                    <small className="text-dark" style={{ fontSize: '0.75rem' }}>{pharmacieActive.ville}</small>
                  </div>
                )}
                {pharmacieActive.telephone && (
                  <div className="d-flex align-items-center gap-2 py-1 px-1">
                    <i className="bi bi-telephone-fill text-success flex-shrink-0" style={{ fontSize: '0.75rem' }}></i>
                    <small className="text-dark fw-semibold" style={{ fontSize: '0.75rem' }}>{pharmacieActive.telephone}</small>
                  </div>
                )}
                <button className="btn btn-sm btn-outline-success w-100 rounded-pill mt-2" style={{ fontSize: '0.7rem' }} onClick={() => navigate('/')}>
                  <i className="bi bi-arrow-repeat me-1"></i>Changer de pharmacie
                </button>
              </div>
            </div>
          )}
        </div>
        <nav className="sidebar-nav mt-3">
          <ul className="nav flex-column px-2">
            {getSidebarLinks().map((link) => (
              <li className="nav-item mb-1" key={link.path}>
                <Link className={`nav-link d-flex align-items-center rounded-3 ${location.pathname + location.search === link.path ? 'active shadow-sm' : ''}`} to={link.path}>
                  <i className={`bi ${link.icon} me-3`}></i> {link.label}
                  {link.badge !== undefined && link.badge > 0 && <span className="badge bg-danger rounded-pill ms-auto">{link.badge}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <main className="main-content flex-grow-1 bg-light">
        <header className="dashboard-header d-flex justify-content-between align-items-center mb-4 p-3 bg-white rounded-4 shadow-sm mx-2 mx-md-4 mt-2 mt-md-4">
          <div className="d-flex align-items-center gap-2 gap-md-3">
            {user?.idrole !== 4 && (
              <button className="hamburger-btn d-md-none" onClick={() => setShowSidebar(true)}>
                <i className="bi bi-list"></i>
              </button>
            )}
            {/* Logo visible on mobile for clients */}
            {user?.idrole === 4 && (
              <Link to="/" className="d-md-none">
                <img src={logoImg} alt="PharmaCare" style={{ height: '28px' }} />
              </Link>
            )}
            <h4 className="mb-0 fw-bold d-none d-md-block">Bienvenue, {user?.prenom}</h4>
            <h6 className="mb-0 fw-bold d-md-none text-truncate" style={{maxWidth: '120px'}}>{user?.prenom}</h6>
          </div>
          <div className="d-flex align-items-center gap-2 gap-md-3">
            {/* Pharmacie active pill on mobile for clients */}
            {user?.idrole === 4 && pharmacieActive && (
              <div className="d-md-none d-flex align-items-center gap-1 px-2 py-1 rounded-pill" style={{ background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)', fontSize: '0.7rem', maxWidth: '120px' }}>
                <i className="bi bi-hospital text-success" style={{ fontSize: '0.7rem' }}></i>
                <span className="text-dark fw-bold text-truncate">{pharmacieActive.nom}</span>
              </div>
            )}
            <button className="btn btn-light rounded-circle p-2 position-relative" style={{ width: 40, height: 40 }} onClick={() => setShowNotifs(!showNotifs)}>
              <i className="bi bi-bell fs-5 text-muted"></i>
              {notifCount > 0 && <span className="position-absolute top-0 end-0 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.55rem' }}>{notifCount}</span>}
            </button>
            <div className="dropdown">
              <div className="d-flex align-items-center gap-2 cursor-pointer dropdown-toggle no-caret" id="profileDropdown" data-bs-toggle="dropdown">
                <img src={logoImg} alt="PharmaCare" className="d-none d-md-block" style={{ height: '28px' }} />
                <img src={`https://ui-avatars.com/api/?name=${user?.prenom}+${user?.nom}&background=198754&color=fff`} className="rounded-circle border border-2 border-success" style={{ width: 38, height: 38 }} alt="P" />
              </div>
              <ul className="dropdown-menu dropdown-menu-end border-0 shadow-lg mt-3 p-2" style={{ borderRadius: '16px' }}>
                <li><button className="dropdown-item text-danger fw-bold" onClick={handleLogout}>Déconnexion</button></li>
              </ul>
            </div>
          </div>
        </header>
        <div className="p-2 p-md-4"><Outlet /></div>
      </main>

      {/* Mobile Bottom Navigation for Clients */}
      {user?.idrole === 4 && (
        <nav className="mobile-bottom-nav d-md-none">
          {getSidebarLinks().map((link) => (
            <Link 
              key={link.path} 
              to={link.path} 
              className={`nav-item ${location.pathname + location.search === link.path ? 'active' : ''}`}
            >
              <i className={`bi ${link.icon}`}></i>
              <span className="mt-1">{link.label}</span>
              {link.badge !== undefined && link.badge > 0 && (
                <span className="position-absolute top-0 start-50 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.55rem', transform: 'translate(10px, 0)'}}>
                  {link.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
      )}

      {user?.idrole === 4 && <AIAssistant />}
    </div>
  );
};

export default DashboardLayout;

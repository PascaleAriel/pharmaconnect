import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('info');

  if (!user) return null;

  const handleUpdateInfo = () => {
    alert('Informations : ' + user.nom + ' ' + user.prenom);
  };

  const handleUpdatePassword = () => {
    alert('Demande de changement de mot de passe reçue.');
  };

  return (
    <div className="container-fluid">
      <div className="mb-4">
        <h2 className="fw-bold text-dark">Mon Profil</h2>
        <p className="text-muted small">Gérez vos informations personnelles et vos paramètres de sécurité.</p>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 text-center h-100" style={{ borderRadius: '24px' }}>
            <div className="position-relative d-inline-block mx-auto mb-3">
              <img 
                src={user.photo_profil ? `http://localhost:3001/${user.photo_profil}` : `https://ui-avatars.com/api/?name=${user.nom}&size=150`} 
                className="rounded-circle border border-4 border-success-subtle shadow-sm" 
                style={{ width: 150, height: 150, objectFit: 'cover' }}
                alt="Avatar"
              />
              <button className="btn btn-success btn-sm rounded-circle position-absolute bottom-0 end-0 p-2 shadow" title="Changer la photo" type="button">
                <i className="bi bi-camera"></i>
              </button>
            </div>
            <h4 className="fw-bold mb-1 text-dark">{user.prenom} {user.nom}</h4>
            <div className="mb-3">
              <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2">
                {user.roleName || 'Utilisateur'}
              </span>
            </div>
            <p className="text-muted small mb-0">Membre depuis le {new Date(user.datecreation || Date.now()).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm overflow-hidden h-100" style={{ borderRadius: '24px' }}>
            <div className="card-header bg-white p-0 border-0">
              <div className="nav nav-tabs border-0 px-4 pt-3 gap-2">
                <button 
                  type="button"
                  className={`nav-link border-0 fw-bold px-4 py-3 position-relative ${activeTab === 'info' ? 'active text-success' : 'text-muted'}`}
                  onClick={() => setActiveTab('info')}
                  style={{ background: 'transparent', borderBottom: activeTab === 'info' ? '3px solid #198754' : 'none' }}
                >
                  Informations
                </button>
                <button 
                  type="button"
                  className={`nav-link border-0 fw-bold px-4 py-3 position-relative ${activeTab === 'security' ? 'active text-success' : 'text-muted'}`}
                  onClick={() => setActiveTab('security')}
                  style={{ background: 'transparent', borderBottom: activeTab === 'security' ? '3px solid #198754' : 'none' }}
                >
                  Sécurité
                </button>
              </div>
            </div>
            <div className="card-body p-4">
              {activeTab === 'info' ? (
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Nom</label>
                    <input type="text" className="form-control bg-light border-0 py-2 rounded-3" value={user.nom} readOnly />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Prénom</label>
                    <input type="text" className="form-control bg-light border-0 py-2 rounded-3" value={user.prenom} readOnly />
                  </div>
                  <div className="col-md-12">
                    <label className="form-label small fw-bold text-muted text-uppercase">Email</label>
                    <input type="email" className="form-control bg-light border-0 py-2 rounded-3" value={user.email} readOnly />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Téléphone</label>
                    <input type="text" className="form-control bg-light border-0 py-2 rounded-3" value={user.telephone || 'Non renseigné'} readOnly />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Genre</label>
                    <input type="text" className="form-control bg-light border-0 py-2 rounded-3" value={user.genre || 'Non renseigné'} readOnly />
                  </div>
                  <div className="col-md-12 mt-4">
                    <button className="btn btn-dark rounded-pill px-4 py-2 fw-bold" type="button" onClick={handleUpdateInfo}>
                      Modifier mes informations
                    </button>
                  </div>
                </div>
              ) : (
                <div className="row g-3">
                  <div className="col-md-12">
                    <label className="form-label small fw-bold text-muted text-uppercase">Mot de passe actuel</label>
                    <input type="password" placeholder="••••••••" className="form-control bg-light border-0 py-2 rounded-3" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Nouveau mot de passe</label>
                    <input type="password" placeholder="••••••••" className="form-control bg-light border-0 py-2 rounded-3" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold text-muted text-uppercase">Confirmer le mot de passe</label>
                    <input type="password" placeholder="••••••••" className="form-control bg-light border-0 py-2 rounded-3" />
                  </div>
                  <div className="col-md-12 mt-4">
                    <button className="btn btn-success rounded-pill px-4 py-2 fw-bold shadow-sm" type="button" onClick={handleUpdatePassword}>
                      Mettre à jour le mot de passe
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

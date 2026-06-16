import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import logoImg from '../../assets/img/PC.png';

const SignupPage = () => {
  const [formData, setFormData] = useState({
    nom: '', prenom: '', email: '', telephone: '',
    motdepasse: '', confirm_motdepasse: '',
    genre: '', date_naissance: '', adresse: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.motdepasse !== formData.confirm_motdepasse) {
      setError('Les mots de passe ne correspondent pas.'); return;
    }
    if (formData.motdepasse.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.'); return;
    }
    setLoading(true);
    try {
      await register(formData);
      setSuccess('Inscription réussie ! Redirection...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', display: 'flex', alignItems: 'center', padding: '40px 20px' }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-card mx-auto" 
        style={{ width: '100%', maxWidth: 750 }}
      >
        <div className="card shadow-lg p-4 p-md-5 border-0" style={{ borderRadius: '30px' }}>
          <div className="text-center mb-5">
            <Link to="/">
              <img src={logoImg} alt="PharmaCare" style={{ height: '60px' }} className="mb-3" />
            </Link>
            <h2 className="fw-bold">Créer votre compte</h2>
            <p className="text-muted">Rejoignez le réseau PharmaCare en quelques secondes</p>
          </div>

          {error && <div className="alert alert-danger border-0 mb-4 rounded-4">{error}</div>}
          {success && <div className="alert alert-success border-0 mb-4 rounded-4">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">PRÉNOM</label>
                <input type="text" className="form-control bg-light border-0 py-3" name="prenom" value={formData.prenom} onChange={handleChange} placeholder="Jean" required style={{ borderRadius: '15px' }} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">NOM</label>
                <input type="text" className="form-control bg-light border-0 py-3" name="nom" value={formData.nom} onChange={handleChange} placeholder="Dupont" required style={{ borderRadius: '15px' }} />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">ADRESSE E-MAIL</label>
                <input type="email" className="form-control bg-light border-0 py-3" name="email" value={formData.email} onChange={handleChange} placeholder="jean.dupont@email.com" required style={{ borderRadius: '15px' }} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">TÉLÉPHONE</label>
                <input type="tel" className="form-control bg-light border-0 py-3" name="telephone" value={formData.telephone} onChange={handleChange} placeholder="+237 ..." required style={{ borderRadius: '15px' }} />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">MOT DE PASSE</label>
                <input type="password" className="form-control bg-light border-0 py-3" name="motdepasse" value={formData.motdepasse} onChange={handleChange} placeholder="••••••••" required style={{ borderRadius: '15px' }} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">CONFIRMATION</label>
                <input type="password" className="form-control bg-light border-0 py-3" name="confirm_motdepasse" value={formData.confirm_motdepasse} onChange={handleChange} placeholder="••••••••" required style={{ borderRadius: '15px' }} />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">GENRE</label>
                <select className="form-select bg-light border-0 py-3" name="genre" value={formData.genre} onChange={handleChange} required style={{ borderRadius: '15px' }}>
                  <option value="">Choisir...</option>
                  <option value="Homme">Homme</option>
                  <option value="Femme">Femme</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label small fw-bold text-muted">DATE DE NAISSANCE</label>
                <input type="date" className="form-control bg-light border-0 py-3" name="date_naissance" value={formData.date_naissance} onChange={handleChange} required style={{ borderRadius: '15px' }} />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-bold text-muted">ADRESSE</label>
              <textarea className="form-control bg-light border-0 py-3" name="adresse" rows={2} value={formData.adresse} onChange={handleChange} placeholder="Votre adresse complète..." required style={{ borderRadius: '15px' }}></textarea>
            </div>

            <button type="submit" className="btn btn-success w-100 py-3 fs-5 shadow-sm mt-3" disabled={loading} style={{ borderRadius: '18px' }}>
              {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : 'Créer mon compte'}
            </button>
          </form>

          <div className="text-center mt-4">
             <p className="text-muted mb-0">Déjà inscrit ? <Link to="/login" className="text-success fw-bold text-decoration-none">Se connecter</Link></p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SignupPage;

import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import logoImg from '../../assets/img/PC.png';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [motdepasse, setMotdepasse] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, user: authUser } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && authUser) {
      if (authUser.idrole === 4) navigate('/');
      else if (authUser.idrole === 1) navigate('/admin');
      else if (authUser.idrole === 2) navigate('/pharmacien');
      else if (authUser.idrole === 3) navigate('/comptable');
    }
  }, [isAuthenticated, authUser, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !motdepasse) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(email, motdepasse);
      const loggedUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (loggedUser.idrole === 4) navigate('/');
      else if (loggedUser.idrole === 1) navigate('/admin');
      else if (loggedUser.idrole === 2) navigate('/pharmacien');
      else if (loggedUser.idrole === 3) navigate('/comptable');
      else navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      backgroundColor: '#f8f9fa',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="auth-card" 
        style={{ width: '100%', maxWidth: 400 }}
      >
        <div className="card shadow-lg p-3 p-md-4 border-0" style={{ borderRadius: '30px' }}>
          <div className="text-center mb-4">
            <Link to="/">
               <img src={logoImg} alt="PharmaCare" style={{ height: '50px' }} className="mb-2" />
            </Link>
            <h3 className="fw-bold fs-4">Bon retour !</h3>
            <p className="text-muted small">Connectez-vous à votre espace PharmaCare</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="alert alert-danger border-0 mb-3 py-2 small" 
              style={{ borderRadius: '15px', backgroundColor: '#fff5f5', color: '#e53e3e' }}
            >
              <i className="bi bi-exclamation-circle-fill me-2"></i>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold text-dark small ms-1" style={{ fontSize: '0.75rem' }}>ADRESSE E-MAIL</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-0 ps-3" style={{ borderRadius: '12px 0 0 12px' }}>
                  <i className="bi bi-envelope text-muted"></i>
                </span>
                <input
                  type="email"
                  className="form-control bg-light border-0 py-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@email.com"
                  required
                  style={{ borderRadius: '0 12px 12px 0', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold text-dark small ms-1" style={{ fontSize: '0.75rem' }}>MOT DE PASSE</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-0 ps-3" style={{ borderRadius: '12px 0 0 12px' }}>
                  <i className="bi bi-lock text-muted"></i>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control bg-light border-0 py-2"
                  value={motdepasse}
                  onChange={(e) => setMotdepasse(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ borderRadius: '0', fontSize: '0.9rem' }}
                />
                <button 
                  type="button" 
                  className="input-group-text bg-light border-0 pe-3" 
                  style={{ borderRadius: '0 12px 12px 0' }}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`bi ${showPassword ? 'bi-eye' : 'bi-eye-slash'} text-muted`}></i>
                </button>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-4">
               <div className="form-check">
                  <input type="checkbox" className="form-check-input" id="remember" style={{ cursor: 'pointer' }} />
                  <label className="form-check-label small text-muted" htmlFor="remember" style={{ cursor: 'pointer', fontSize: '0.8rem' }}>Se souvenir de moi</label>
               </div>
               <a href="#" className="text-success text-decoration-none fw-bold" style={{ fontSize: '0.8rem' }}>Mot de passe oublié ?</a>
            </div>

            <button
              type="submit"
              className="btn btn-success w-100 py-2 fs-6 shadow-sm"
              disabled={loading}
              style={{ borderRadius: '12px' }}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2"></span>
              ) : (
                'Continuer'
              )}
            </button>
          </form>

          <div className="text-center mt-4">
             <p className="text-muted" style={{ fontSize: '0.75rem' }}>© 2026 PharmaCare Platform. Tous droits réservés.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;

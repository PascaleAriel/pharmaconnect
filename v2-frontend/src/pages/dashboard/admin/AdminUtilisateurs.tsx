import { useState, useEffect } from 'react';
import { usersAPI } from '../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

interface User { 
  id_utilisateur: number; 
  nom: string; 
  prenom: string; 
  email: string; 
  telephone: string; 
  idrole: number; 
  statut_compte: string; 
  datecreation: string; 
  role: { role: string } | null; 
}

const AdminUtilisateurs = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filterRole, setFilterRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<Partial<User> | null>(null);
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', telephone: '', idrole: '4', password: '' });

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const res = await usersAPI.getAll(); setUsers(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditUser(null);
    setForm({ nom: '', prenom: '', email: '', telephone: '', idrole: '4', password: '' });
    setShowModal(true);
  };

  const openEdit = (u: User) => {
    setEditUser(u);
    setForm({ nom: u.nom, prenom: u.prenom, email: u.email, telephone: u.telephone, idrole: String(u.idrole), password: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editUser) {
        await usersAPI.update(editUser.id_utilisateur!, { ...form, idrole: parseInt(form.idrole) });
      } else {
        await usersAPI.create({ ...form, idrole: parseInt(form.idrole) });
      }
      setShowModal(false); load();
    } catch (err) { alert('Erreur lors de l\'enregistrement'); }
  };

  const toggleStatus = async (id: number, current: string) => {
    const newStatus = current === 'Actif' ? 'Inactif' : 'Actif';
    try { await usersAPI.toggleStatus(id, newStatus); load(); } catch (err) { alert('Erreur'); }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    try { await usersAPI.delete(id); load(); } catch (err) { alert('Erreur'); }
  };

  const roles: Record<number, string> = { 1: 'Admin', 2: 'Pharmacien', 3: 'Comptable', 4: 'Client', 5: 'Coursier', 6: 'Fournisseur' };
  const filtered = users.filter(u => !filterRole || u.idrole === parseInt(filterRole));

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-success" role="status"></div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Gestion des Utilisateurs</h2>
          <p className="text-muted small">Consultez et gérez les comptes de la plateforme.</p>
        </div>
        <div className="d-flex gap-2">
          <select 
            className="form-select rounded-pill px-4 border-0 shadow-sm" 
            style={{ backgroundColor: '#fff', width: '200px' }}
            value={filterRole} 
            onChange={e => setFilterRole(e.target.value)}
          >
            <option value="">Tous les rôles</option>
            {Object.entries(roles).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          <button className="btn btn-success rounded-pill px-4 shadow-sm" onClick={openAdd}>
            <i className="bi bi-plus-lg me-2"></i> Nouveau
          </button>
        </div>
      </div>

      <div className="card border-0 shadow-sm" style={{ borderRadius: '24px' }}>
        <div className="card-body p-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr className="small text-muted" style={{ letterSpacing: '0.05em' }}>
                  <th className="border-0 rounded-start ps-4">UTILISATEUR</th>
                  <th className="border-0">RÔLE</th>
                  <th className="border-0">STATUT</th>
                  <th className="border-0">INSCRIPTION</th>
                  <th className="border-0 rounded-end text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id_utilisateur}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center">
                        <img 
                          src={`https://ui-avatars.com/api/?name=${u.nom}&background=random`} 
                          className="rounded-circle me-3" 
                          style={{ width: 35, height: 35 }} 
                          alt="" 
                        />
                        <div>
                          <div className="fw-bold">{u.prenom} {u.nom}</div>
                          <div className="text-muted small">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge rounded-pill bg-light text-dark border px-3">
                        {roles[u.idrole] || u.role?.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge rounded-pill px-3 bg-${u.statut_compte === 'Actif' ? 'success' : 'danger'}-subtle text-${u.statut_compte === 'Actif' ? 'success' : 'danger'} border border-${u.statut_compte === 'Actif' ? 'success' : 'danger'}-subtle`}>
                        {u.statut_compte}
                      </span>
                    </td>
                    <td className="text-muted small">
                      {new Date(u.datecreation).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="text-center">
                      <div className="d-flex justify-content-center gap-2">
                        <button className="btn btn-sm btn-outline-dark rounded-circle p-2" onClick={() => openEdit(u)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button 
                          className={`btn btn-sm rounded-circle p-2 ${u.statut_compte === 'Actif' ? 'btn-outline-warning' : 'btn-outline-success'}`}
                          title={u.statut_compte === 'Actif' ? 'Désactiver' : 'Activer'}
                          onClick={() => toggleStatus(u.id_utilisateur, u.statut_compte)}
                        >
                          <i className={`bi ${u.statut_compte === 'Actif' ? 'bi-pause-fill' : 'bi-play-fill'}`}></i>
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger rounded-circle p-2" 
                          title="Supprimer"
                          onClick={() => deleteUser(u.id_utilisateur)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)', zIndex: 1060 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '24px' }}>
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-bold">{editUser ? 'Modifier l\'utilisateur' : 'Nouvel Utilisateur'}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                      <div className="col-6 mb-3"><label className="form-label small fw-bold text-muted">PRÉNOM</label><input type="text" className="form-control bg-light border-0 py-2 rounded-3" value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required /></div>
                      <div className="col-6 mb-3"><label className="form-label small fw-bold text-muted">NOM</label><input type="text" className="form-control bg-light border-0 py-2 rounded-3" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required /></div>
                    </div>
                    <div className="mb-3"><label className="form-label small fw-bold text-muted">EMAIL</label><input type="email" className="form-control bg-light border-0 py-2 rounded-3" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                    <div className="mb-3"><label className="form-label small fw-bold text-muted">TÉLÉPHONE</label><input type="text" className="form-control bg-light border-0 py-2 rounded-3" value={form.telephone} onChange={e => setForm({ ...form, telephone: e.target.value })} required /></div>
                    <div className="mb-3"><label className="form-label small fw-bold text-muted">RÔLE</label>
                      <select className="form-select bg-light border-0 py-2 rounded-3" value={form.idrole} onChange={e => setForm({ ...form, idrole: e.target.value })} required>
                        {Object.entries(roles).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                      </select>
                    </div>
                    {!editUser && (
                      <div className="mb-4"><label className="form-label small fw-bold text-muted">MOT DE PASSE</label><input type="password" className="form-control bg-light border-0 py-2 rounded-3" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></div>
                    )}
                    <button type="submit" className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow-sm">Enregistrer</button>
                  </form>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminUtilisateurs;

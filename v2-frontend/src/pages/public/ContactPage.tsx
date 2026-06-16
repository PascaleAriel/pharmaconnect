import { useState } from 'react';

const ContactPage = () => {
  const [form, setForm] = useState({ nom: '', email: '', sujet: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-5">Contactez-nous</h1>
      {sent && <div className="alert alert-success text-center">Votre message a été envoyé avec succès.</div>}
      <div className="row mb-5">
        <div className="col-md-4">
          <div style={{ backgroundColor: '#f8f9fa', padding: 20, borderRadius: 10 }}>
            {[{ icon: 'bi-geo-alt-fill', title: 'Adresse', value: 'Awae' },
              { icon: 'bi-telephone-fill', title: 'Téléphone', value: '692042589' },
              { icon: 'bi-envelope-fill', title: 'Email', value: 'contact@mapharmacie.com' },
              { icon: 'bi-clock-fill', title: "Horaires d'ouverture", value: 'Lun-Ven: 9h-19h\nSam: 9h-12h' }]
              .map(c => (
                <div className="text-center mb-4" key={c.title}>
                  <i className={`bi ${c.icon}`} style={{ fontSize: '2rem', color: '#198754', marginBottom: '1rem', display: 'block' }}></i>
                  <h4>{c.title}</h4>
                  <p style={{ whiteSpace: 'pre-line' }}>{c.value}</p>
                </div>
              ))}
          </div>
        </div>
        <div className="col-md-8">
          <div className="card"><div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Nom complet</label>
                <input type="text" className="form-control" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Sujet</label>
                <input type="text" className="form-control" value={form.sujet} onChange={e => setForm({...form, sujet: e.target.value})} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Message</label>
                <textarea className="form-control" rows={5} value={form.message} onChange={e => setForm({...form, message: e.target.value})} required></textarea>
              </div>
              <button type="submit" className="btn btn-success w-100"><i className="bi bi-send me-1"></i>Envoyer le message</button>
            </form>
          </div></div>
        </div>
      </div>
      <div style={{ height: 400, width: '100%', borderRadius: 10, overflow: 'hidden' }} className="mb-5">
        <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.7457453243897!2d11.5141!3d3.8667" width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy"></iframe>
      </div>
    </div>
  );
};

export default ContactPage;

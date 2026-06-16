import { Link } from 'react-router-dom';

const LivraisonPage = () => (
  <div className="container mt-5">
    <h1 className="text-center mb-5">Notre Service de Livraison</h1>
    <div className="row mb-5">
      <div className="col-md-6">
        <h2>Livraison à Domicile</h2>
        <p className="lead">Nous livrons vos médicaments directement chez vous en toute sécurité.</p>
        <ul className="list-unstyled"><strong>
          <li><i className="bi bi-check-circle-fill text-success me-2"></i>Livraison rapide sous 24h</li>
          <li><i className="bi bi-check-circle-fill text-success me-2"></i>Frais de livraison : 1 000 FCFA</li>
          <li><i className="bi bi-check-circle-fill text-success me-2"></i>Livraison gratuite à partir de 10 000 FCFA d'achat</li>
        </strong></ul>
      </div>
      <div className="col-md-6">
        <div className="card"><div className="card-body">
          <h3>Zones de Livraison</h3>
          <ul className="list-group list-group-flush">
            {['Yaoundé Centre', 'Bastos', 'Mvan', 'Nsam', 'Mvog-Mbi'].map(z => <li className="list-group-item" key={z}>{z}</li>)}
          </ul>
        </div></div>
      </div>
    </div>
    <div className="row mb-5">
      {[{ icon: 'bi-truck', title: 'Livraison Express', desc: 'Livraison rapide et sécurisée de vos médicaments.' },
        { icon: 'bi-shield-check', title: 'Sécurité Garantie', desc: 'Transport sécurisé avec respect de la chaîne du froid.' },
        { icon: 'bi-geo-alt', title: 'Suivi en Temps Réel', desc: 'Suivez votre livraison en temps réel.' }].map(f => (
        <div className="col-md-4" key={f.title}>
          <div className="card text-center" style={{ border: 'none', marginBottom: 20 }}>
            <div className="card-body">
              <i className={`bi ${f.icon}`} style={{ fontSize: '2.5rem', color: '#198754', marginBottom: '1rem', display: 'block' }}></i>
              <h4>{f.title}</h4><p>{f.desc}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
    <div className="card mb-5"><div className="card-body">
      <h3 className="card-title text-center mb-4">Comment ça marche ?</h3>
      <div className="row">
        {['Commandez', 'Validation', 'Préparation', 'Livraison'].map((s, i) => (
          <div className="col-md-3 text-center" key={s}>
            <div className="h1 text-success">{i + 1}</div><h5>{s}</h5>
            <p>{['Passez votre commande en ligne', 'Nous validons votre ordonnance', 'Nous préparons votre commande', 'Nous livrons à votre adresse'][i]}</p>
          </div>
        ))}
      </div>
    </div></div>
    <div className="text-center mb-5">
      <h3>Prêt à commander ?</h3>
      <p>Découvrez notre gamme de produits et profitez de notre service de livraison.</p>
      <Link to="/produits" className="btn btn-success btn-lg"><i className="bi bi-cart me-1"></i>Commander maintenant</Link>
    </div>
  </div>
);

export default LivraisonPage;

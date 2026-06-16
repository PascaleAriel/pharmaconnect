import { useState, useEffect } from 'react';
import { ordersAPI, invoicesAPI } from '../../../services/api';
import { generateInvoicePDF } from '../../../utils/pdfGenerator';

const ComptableFactures = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);
  const load = async () => {
    try { const res = await invoicesAPI.getAll(); setInvoices(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div>
      <h2 className="mb-4"><i className="bi bi-receipt me-2"></i>Gestion des Factures</h2>
      <div className="card"><div className="card-body">
        <div className="table-responsive">
          <table className="table table-striped">
            <thead><tr><th>#</th><th>Commande</th><th>Client</th><th>Date</th><th>Montant</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              {invoices.map((f: any) => (
                <tr key={f.id_facture}>
                  <td>#{f.id_facture}</td>
                  <td>#{f.id_commande}</td>
                  <td>{f.utilisateur?.prenom} {f.utilisateur?.nom}</td>
                  <td>{new Date(f.datefacture).toLocaleDateString('fr-FR')}</td>
                  <td>{Number(f.montanttotal).toLocaleString('fr-FR')} FCFA</td>
                  <td><span className={`badge bg-${f.statutfacture === 'payee' ? 'success' : 'warning'}`}>{f.statutfacture}</span></td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary" onClick={async () => {
                      const res = await ordersAPI.getOne(f.id_commande);
                      generateInvoicePDF(res.data);
                    }}>
                      <i className="bi bi-download"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 && <p className="text-center text-muted py-4">Aucune facture pour le moment.</p>}
        </div>
      </div></div>
    </div>
  );
};

export default ComptableFactures;

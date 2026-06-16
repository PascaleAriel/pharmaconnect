import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateInvoicePDF = (order: any) => {
  const doc = jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setTextColor(0, 128, 128); // Teal color matching PharmaCare
  doc.text('PharmaCare', 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Votre santé, notre priorité', 105, 26, { align: 'center' });

  // Invoice Info
  doc.setTextColor(0);
  doc.setFontSize(14);
  doc.text(`FACTURE N° ${order.id_commande}`, 20, 45);
  
  doc.setFontSize(10);
  doc.text(`Date: ${new Date(order.datecommande).toLocaleDateString('fr-FR')}`, 20, 52);
  doc.text(`Client: ${order.utilisateur?.prenom} ${order.utilisateur?.nom}`, 20, 58);
  doc.text(`Email: ${order.utilisateur?.email}`, 20, 64);

  // Table
  const tableData = order.detailscommande.map((d: any) => [
    d.produit?.nomproduit,
    d.quantite,
    `${Number(d.produit?.prixunitaire).toLocaleString('fr-FR')} FCFA`,
    `${Number(d.totalcommande).toLocaleString('fr-FR')} FCFA`,
  ]);

  autoTable(doc, {
    startY: 75,
    head: [['Produit', 'Qté', 'Prix Unitaire', 'Total']],
    body: tableData,
    headStyles: { fillColor: [0, 128, 128] },
  });

  // Totals
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.text(`TOTAL: ${Number(order.total).toLocaleString('fr-FR')} FCFA`, 200, finalY, { align: 'right' });
  
  doc.setFontSize(10);
  doc.text(`Méthode de paiement: ${order.methode_paiement}`, 20, finalY + 10);
  doc.text(`Mode de livraison: ${order.livraison?.[0]?.modelivraison || 'Standard'}`, 20, finalY + 16);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('PharmaCare Pharmacy - Douala, Cameroun - Tél: +237 6XX XXX XXX', 105, 285, { align: 'center' });

  doc.save(`facture-pharma-${order.id_commande}.pdf`);
};

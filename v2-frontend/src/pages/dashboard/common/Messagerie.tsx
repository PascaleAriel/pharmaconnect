import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { usePharmacie } from '../../../context/PharmacieContext';
import { chatService } from '../../../services/chat.service';
import { usersAPI, consultationsAPI, ordonnancesAPI, uploadAPI, STATIC_URL, conversationsAPI } from '../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id_message: number;
  id_utilisateur: number;
  id_destinataire?: number;
  id_conversation: number;
  contenumessage: string;
  statutmessage: string;
  datemessage: string;
  piece_jointe?: string;
  utilisateur?: { prenom: string; nom: string };
}

interface Consultation {
  id_consultation: number;
  id_client: number;
  id_pharmacien: number | null;
  id_pharmacie: number;
  motif: string;
  symptomes: string;
  antecedents: string;
  statut: string;
  date_creation: string;
  prescription_path: string | null;
  piece_jointe: string | null;
  client: any;
  pharmacien: any;
  conversation: any;
}

const Messagerie = () => {
  const { user } = useAuth();
  const { pharmacieActive } = usePharmacie();
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'consultations'>('chats');
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  
  // Modals & States
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showDetailsSidebar, setShowDetailsSidebar] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [consultForm, setConsultForm] = useState({ motif: '', symptomes: '', antecedents: '', piece_jointe: '' });
  const [prescriptionForm, setPrescriptionForm] = useState({
    duree_traitement: '',
    recommandations: '',
    medications: [{ name: '', dosage: '', frequency: '', duration: '' }]
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadContacts();
    loadConsultations();
    chatService.connect();
    
    chatService.onMessage((msg) => {
      // Check if message belongs to current selected conversation
      if (selectedContact) {
        setMessages((prev) => {
          if (prev.find(m => m.id_message === msg.id_message)) return prev;
          return [...prev, msg];
        });
      }
      // Reload contacts to update last message/unread count
      loadContacts();
    });

    return () => chatService.disconnect();
  }, [selectedContact]);

  useEffect(() => {
    if (selectedContact) loadMessages();
  }, [selectedContact]);

  const loadMessages = async () => {
    try {
      const res = await conversationsAPI.getMessages(selectedContact.id_utilisateur);
      setMessages(res.data);
    } catch (err) { console.error(err); }
  };

  const loadContacts = async () => {
    try {
      const res = await usersAPI.getAll();
      // Filter for current pharmacy context if user is pharmacist
      let filtered = res.data.filter((u: any) => u.id_utilisateur !== user?.id_utilisateur);
      if (user?.idrole === 2) {
        // Pharmacists only see their pharmacy's clients + AI
        filtered = filtered.filter((u: any) => u.idrole === 4 || u.email === 'ai@pharmacare.com');
      }
      setContacts(filtered);
    } catch (err) { console.error(err); }
  };

  const loadConsultations = async () => {
    try {
      const res = await consultationsAPI.getAll();
      setConsultations(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent, attachmentUrl?: string) => {
    e?.preventDefault();
    if (!newMessage.trim() && !attachmentUrl) return;
    
    chatService.sendMessage(
        selectedContact.id_utilisateur, 
        newMessage, 
        pharmacieActive?.id_pharmacie,
        selectedContact.email === 'ai@pharmacare.com',
        attachmentUrl
    );
    setNewMessage('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isConsultation = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await uploadAPI.uploadFile(formData);
      if (isConsultation) {
        setConsultForm({ ...consultForm, piece_jointe: res.data.url });
      } else {
        handleSendMessage(undefined, res.data.url);
      }
    } catch (err) {
      alert('Erreur lors du chargement du fichier');
    } finally {
      setUploading(false);
    }
  };

  const startConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pharmacieActive) { alert('Veuillez sélectionner une pharmacie.'); return; }
    
    try {
      await consultationsAPI.create({ 
        ...consultForm, 
        id_pharmacie: pharmacieActive.id_pharmacie 
      });
      setShowConsultModal(false);
      setConsultForm({ motif: '', symptomes: '', antecedents: '', piece_jointe: '' });
      loadConsultations();
      alert('Demande de consultation envoyée !');
    } catch (err) { alert('Erreur lors de la création'); }
  };

  const addMedication = () => {
    setPrescriptionForm({
      ...prescriptionForm,
      medications: [...prescriptionForm.medications, { name: '', dosage: '', frequency: '', duration: '' }]
    });
  };

  const updateMedication = (index: number, field: string, val: string) => {
    const nextMedications = [...prescriptionForm.medications];
    (nextMedications[index] as any)[field] = val;
    setPrescriptionForm({ ...prescriptionForm, medications: nextMedications });
  };

  const submitPrescription = async () => {
    const activeConsult = consultations.find(c => 
      c.statut === 'En_cours' && 
      c.id_client === selectedContact.id_utilisateur && 
      c.id_pharmacien === user?.id_utilisateur
    );

    if (!activeConsult) {
      alert('Aucune consultation active trouvée pour ce patient.');
      return;
    }

    try {
      await ordonnancesAPI.create({
        id_consultation: activeConsult.id_consultation,
        id_client: selectedContact.id_utilisateur,
        id_pharmacie: pharmacieActive?.id_pharmacie,
        duree_traitement: prescriptionForm.duree_traitement,
        recommandations: prescriptionForm.recommandations,
        contenu_json: prescriptionForm.medications
      });

      // Send a message to the client with the prescription
      const content = `📄 UNE ORDONNANCE NUMÉRIQUE A ÉTÉ GÉNÉRÉE.\nDurée: ${prescriptionForm.duree_traitement}\n\nVous pouvez maintenant la transformer en panier depuis vos documents.`;
      chatService.sendMessage(selectedContact.id_utilisateur, content, pharmacieActive?.id_pharmacie);

      setShowPrescriptionModal(false);
      setPrescriptionForm({ duree_traitement: '', recommandations: '', medications: [{ name: '', dosage: '', frequency: '', duration: '' }] });
      loadConsultations();
      alert('Ordonnance générée avec succès !');
    } catch (err) { alert('Erreur lors de la génération'); }
  };

  const acceptConsultation = async (id: number) => {
    try {
      await consultationsAPI.accept(id);
      loadConsultations();
      const consult = consultations.find(c => c.id_consultation === id);
      if (consult) {
        setSelectedContact(consult.client);
        setActiveTab('chats');
      }
    } catch (err) { alert('Erreur'); }
  };

  const activeConsultationForSelected = consultations.find(c => 
    (c.id_client === selectedContact?.id_utilisateur || c.id_client === user?.id_utilisateur) && 
    c.id_pharmacie === pharmacieActive?.id_pharmacie &&
    c.statut !== 'Termine'
  );

  return (
    <div className="container-fluid p-0">
      <div className="row g-0 bg-white shadow-sm rounded-4 overflow-hidden" style={{ height: 'calc(100vh - 140px)' }}>
        
        {/* Sidebar Contacts */}
        <div className="col-md-4 col-lg-3 border-end d-flex flex-column h-100">
          <div className="p-3 border-bottom">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Messagerie</h5>
              {user?.idrole === 4 && (
                <button className="btn btn-success btn-sm rounded-pill px-3 shadow-sm" onClick={() => setShowConsultModal(true)}>
                  <i className="bi bi-plus-lg me-1"></i> Consultation
                </button>
              )}
            </div>
            <div className="bg-light p-1 rounded-pill d-flex gap-1 mb-2">
              <button className={`btn btn-sm rounded-pill flex-grow-1 border-0 ${activeTab === 'chats' ? 'bg-white shadow-sm fw-bold' : 'text-muted'}`} onClick={() => setActiveTab('chats')}>Messages</button>
              <button className={`btn btn-sm rounded-pill flex-grow-1 border-0 ${activeTab === 'consultations' ? 'bg-white shadow-sm fw-bold' : 'text-muted'}`} onClick={() => setActiveTab('consultations')}>Consultations</button>
            </div>
          </div>

          <div className="flex-grow-1 overflow-auto">
            {activeTab === 'chats' ? (
              contacts.map(c => (
                <div 
                  key={c.id_utilisateur} 
                  className={`p-3 d-flex align-items-center cursor-pointer transition-all border-bottom ${selectedContact?.id_utilisateur === c.id_utilisateur ? 'bg-success bg-opacity-10 border-start border-4 border-success' : 'hover-bg-light'}`}
                  onClick={() => setSelectedContact(c)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="position-relative me-3">
                    <img src={c.email === 'ai@pharmacare.com' ? '/pc-ai.png' : `https://ui-avatars.com/api/?name=${c.prenom}+${c.nom}&background=008060&color=fff`} className="rounded-circle" style={{ width: 48, height: 48, objectFit: 'cover' }} alt="" />
                    <span className="position-absolute bottom-0 end-0 p-1 bg-success border border-2 border-white rounded-circle"></span>
                  </div>
                  <div className="flex-grow-1 overflow-hidden">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <h6 className="mb-0 fw-bold text-truncate">{c.prenom} {c.nom}</h6>
                      <small className="text-muted" style={{ fontSize: '0.7rem' }}>12:45</small>
                    </div>
                    <p className="mb-0 text-muted small text-truncate">{c.email === 'ai@pharmacare.com' ? 'Assistant Santé IA' : (c.role?.role || 'Patient')}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-2">
                {consultations.map(c => (
                  <div key={c.id_consultation} className={`p-3 mb-2 rounded-3 border ${c.statut === 'En_attente' ? 'border-warning bg-warning bg-opacity-5' : 'bg-light'}`}>
                    <div className="d-flex justify-content-between mb-2">
                      <span className={`badge rounded-pill ${c.statut === 'En_attente' ? 'bg-warning text-dark' : 'bg-success'}`}>{c.statut.replace('_', ' ')}</span>
                      <small className="text-muted">{new Date(c.date_creation).toLocaleDateString()}</small>
                    </div>
                    <h6 className="fw-bold mb-1">{user?.idrole === 4 ? (c.pharmacien ? `Dr. ${c.pharmacien.prenom}` : 'Recherche de pharmacien...') : `${c.client?.prenom} ${c.client?.nom}`}</h6>
                    <p className="small text-muted mb-3 text-truncate">{c.motif}</p>
                    {user?.idrole === 2 && c.statut === 'En_attente' ? (
                      <button className="btn btn-success btn-sm w-100 rounded-pill fw-bold shadow-sm" onClick={() => acceptConsultation(c.id_consultation)}>Prendre en charge</button>
                    ) : (
                      <button className="btn btn-outline-success btn-sm w-100 rounded-pill" onClick={() => { setSelectedContact(user?.idrole === 4 ? c.pharmacien : c.client); setActiveTab('chats'); }}>Ouvrir la discussion</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Content */}
        <div className="col d-flex flex-column h-100 bg-light bg-opacity-50 position-relative">
          {selectedContact ? (
            <>
              <div className="p-3 bg-white border-bottom d-flex align-items-center justify-content-between shadow-sm sticky-top">
                <div className="d-flex align-items-center">
                  <img src={selectedContact.email === 'ai@pharmacare.com' ? '/pc-ai.png' : `https://ui-avatars.com/api/?name=${selectedContact.prenom}+${selectedContact.nom}&background=008060&color=fff`} className="rounded-circle me-3" style={{ width: 40, height: 40 }} alt="" />
                  <div>
                    <h6 className="mb-0 fw-bold">{selectedContact.prenom} {selectedContact.nom}</h6>
                    <small className="text-success"><i className="bi bi-circle-fill me-1" style={{ fontSize: '0.5rem' }}></i> En ligne</small>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  {user?.idrole === 2 && activeConsultationForSelected?.statut === 'En_cours' && (
                    <button className="btn btn-outline-success btn-sm rounded-pill px-3 fw-bold" onClick={() => setShowPrescriptionModal(true)}>
                      <i className="bi bi-file-earmark-medical me-1"></i> Ordonnance
                    </button>
                  )}
                  <button className="btn btn-light rounded-circle" onClick={() => setShowDetailsSidebar(!showDetailsSidebar)}>
                    <i className="bi bi-info-circle"></i>
                  </button>
                </div>
              </div>

              <div className="flex-grow-1 p-4 overflow-auto d-flex flex-column gap-3" style={{ background: '#f8f9fa' }}>
                {messages.map((m, i) => {
                  const isMe = m.id_utilisateur === user?.id_utilisateur;
                  return (
                    <div key={i} className={`d-flex ${isMe ? 'justify-content-end' : 'justify-content-start'}`}>
                      <div className={`p-3 shadow-sm rounded-4 position-relative ${isMe ? 'bg-success text-white' : 'bg-white text-dark'}`} style={{ maxWidth: '75%', borderRadius: isMe ? '20px 20px 0 20px' : '20px 20px 20px 0' }}>
                        {m.piece_jointe && (
                          <div className="mb-2 rounded-3 overflow-hidden border">
                            {m.piece_jointe.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                              <img src={`${STATIC_URL}/${m.piece_jointe}`} className="img-fluid" style={{ maxHeight: '200px', cursor: 'pointer' }} onClick={() => window.open(`${STATIC_URL}/${m.piece_jointe}`)} alt="Attachment" />
                            ) : (
                              <div className="p-3 bg-light d-flex align-items-center gap-3" onClick={() => window.open(`${STATIC_URL}/${m.piece_jointe}`)} style={{ cursor: 'pointer' }}>
                                <i className="bi bi-file-earmark-pdf fs-2 text-danger"></i>
                                <span className="small text-truncate">Document Médical</span>
                              </div>
                            )}
                          </div>
                        )}
                        <p className="mb-1" style={{ whiteSpace: 'pre-wrap' }}>{m.contenumessage}</p>
                        <div className={`text-end ${isMe ? 'opacity-75' : 'text-muted'}`} style={{ fontSize: '0.6rem' }}>
                          {new Date(m.datemessage || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {isMe && <i className="bi bi-check2-all ms-1"></i>}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 bg-white border-top">
                <form onSubmit={handleSendMessage} className="d-flex align-items-center gap-2">
                  <button type="button" className="btn btn-light rounded-circle" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                    {uploading ? <span className="spinner-border spinner-border-sm"></span> : <i className="bi bi-paperclip fs-5"></i>}
                  </button>
                  <input type="file" ref={fileInputRef} className="d-none" onChange={(e) => handleFileUpload(e)} />
                  <input 
                    type="text" 
                    className="form-control border-0 bg-light rounded-pill px-4 py-2 shadow-none" 
                    placeholder="Écrivez votre message..." 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button type="submit" className="btn btn-success rounded-circle shadow-sm" style={{ width: 45, height: 45 }}>
                    <i className="bi bi-send-fill"></i>
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center p-5 opacity-25">
              <div className="bg-success bg-opacity-10 p-5 rounded-circle mb-4">
                <i className="bi bi-chat-heart text-success" style={{ fontSize: '5rem' }}></i>
              </div>
              <h4 className="fw-bold text-dark">Votre espace de santé privé</h4>
              <p className="text-muted">Sélectionnez une discussion ou demandez une consultation pour commencer à échanger avec nos experts.</p>
            </div>
          )}

          {/* Details Sidebar (Slide-over) */}
          <AnimatePresence>
            {showDetailsSidebar && selectedContact && (
              <motion.div 
                initial={{ x: '100%' }} 
                animate={{ x: 0 }} 
                exit={{ x: '100%' }}
                className="position-absolute end-0 top-0 bottom-0 bg-white shadow-lg border-start d-flex flex-column"
                style={{ width: '320px', zIndex: 100 }}
              >
                <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                  <h6 className="fw-bold mb-0">Détails de la consultation</h6>
                  <button className="btn-close" onClick={() => setShowDetailsSidebar(false)}></button>
                </div>
                <div className="p-4 overflow-auto">
                  <div className="text-center mb-4">
                    <img src={`https://ui-avatars.com/api/?name=${selectedContact.prenom}+${selectedContact.nom}&background=008060&color=fff`} className="rounded-circle mb-3" style={{ width: 80, height: 80 }} alt="" />
                    <h5 className="fw-bold mb-1">{selectedContact.prenom} {selectedContact.nom}</h5>
                    <span className="badge bg-light text-dark border">{selectedContact.email === 'ai@pharmacare.com' ? 'Assistant IA' : 'Patient'}</span>
                  </div>

                  {activeConsultationForSelected ? (
                    <>
                      <div className="mb-4 p-3 bg-light rounded-4">
                        <h6 className="small fw-bold text-success mb-2 text-uppercase">Motif</h6>
                        <p className="small mb-0">{activeConsultationForSelected.motif}</p>
                      </div>
                      <div className="mb-4">
                        <h6 className="small fw-bold text-muted mb-2 text-uppercase">Symptômes</h6>
                        <p className="small border-start border-3 ps-3">{activeConsultationForSelected.symptomes}</p>
                      </div>
                      {activeConsultationForSelected.piece_jointe && (
                        <div className="mb-4">
                          <h6 className="small fw-bold text-muted mb-2 text-uppercase">Fichier Joint</h6>
                          <div className="p-3 border rounded-3 bg-white d-flex align-items-center gap-3 cursor-pointer" onClick={() => window.open(`${STATIC_URL}/${activeConsultationForSelected.piece_jointe}`)}>
                             <i className="bi bi-file-earmark-medical fs-4 text-success"></i>
                             <span className="small text-truncate">Voir le document</span>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-5 opacity-50">
                      <p className="small">Aucune consultation active.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modal Nouvelle Consultation */}
      {showConsultModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="modal-content border-0 rounded-5 shadow-lg overflow-hidden">
              <div className="modal-header bg-success text-white p-4 border-0">
                <h5 className="modal-title fw-bold">Démarrer une consultation</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowConsultModal(false)}></button>
              </div>
              <div className="modal-body p-4 bg-light">
                <form onSubmit={startConsultation}>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Motif de consultation</label>
                    <input type="text" className="form-control rounded-3 py-2" placeholder="Ex: Maux de tête, toux..." value={consultForm.motif} onChange={e => setConsultForm({...consultForm, motif: e.target.value})} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Décrivez vos symptômes</label>
                    <textarea className="form-control rounded-3" rows={3} placeholder="Sensation, durée, intensité..." value={consultForm.symptomes} onChange={e => setConsultForm({...consultForm, symptomes: e.target.value})} required></textarea>
                  </div>
                  <div className="mb-4">
                    <label className="form-label small fw-bold">Joindre un document (Photo, ordonnance...)</label>
                    <div className="d-flex align-items-center gap-3 bg-white p-3 rounded-3 border">
                      <button type="button" className="btn btn-outline-success btn-sm rounded-pill" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                        {uploading ? 'Chargement...' : 'Choisir un fichier'}
                      </button>
                      <span className="small text-muted text-truncate">{consultForm.piece_jointe ? 'Fichier sélectionné ✓' : 'Aucun fichier'}</span>
                      <input type="file" ref={fileInputRef} className="d-none" onChange={(e) => handleFileUpload(e, true)} />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow-sm">Envoyer la demande</button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* Modal Ordonnance Numérique */}
      {showPrescriptionModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 1060 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="modal-content border-0 rounded-5 shadow-lg">
              <div className="modal-header bg-primary text-white p-4 border-0">
                <h5 className="modal-title fw-bold"><i className="bi bi-file-earmark-plus me-2"></i>Générer une ordonnance numérique</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowPrescriptionModal(false)}></button>
              </div>
              <div className="modal-body p-4 bg-light">
                <div className="row mb-4">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Durée du traitement</label>
                    <input type="text" className="form-control" placeholder="Ex: 5 jours, 1 mois..." value={prescriptionForm.duree_traitement} onChange={e => setPrescriptionForm({...prescriptionForm, duree_traitement: e.target.value})} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Recommandations</label>
                    <input type="text" className="form-control" placeholder="Ex: À prendre après le repas" value={prescriptionForm.recommandations} onChange={e => setPrescriptionForm({...prescriptionForm, recommandations: e.target.value})} />
                  </div>
                </div>

                <div className="bg-white p-4 rounded-4 shadow-sm mb-4">
                  <h6 className="fw-bold mb-3 d-flex justify-content-between">
                    Médicaments
                    <button className="btn btn-sm btn-link text-primary p-0" onClick={addMedication}>+ Ajouter</button>
                  </h6>
                  {prescriptionForm.medications.map((m, i) => (
                    <div key={i} className="row g-2 mb-3 align-items-end border-bottom pb-3">
                      <div className="col-md-4">
                        <label className="small text-muted">Nom du médicament</label>
                        <input type="text" className="form-control form-control-sm" placeholder="Ex: Amoxicilline" value={m.name} onChange={e => updateMedication(i, 'name', e.target.value)} />
                      </div>
                      <div className="col-md-3">
                        <label className="small text-muted">Dosage</label>
                        <input type="text" className="form-control form-control-sm" placeholder="Ex: 500mg" value={m.dosage} onChange={e => updateMedication(i, 'dosage', e.target.value)} />
                      </div>
                      <div className="col-md-3">
                        <label className="small text-muted">Fréquence</label>
                        <input type="text" className="form-control form-control-sm" placeholder="Ex: 3x / jour" value={m.frequency} onChange={e => updateMedication(i, 'frequency', e.target.value)} />
                      </div>
                      <div className="col-md-2 text-end">
                        <button className="btn btn-sm btn-outline-danger border-0" onClick={() => {
                          const next = [...prescriptionForm.medications];
                          next.splice(i, 1);
                          setPrescriptionForm({...prescriptionForm, medications: next});
                        }}><i className="bi bi-trash"></i></button>
                      </div>
                    </div>
                  ))}
                </div>

                <button className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-sm" onClick={submitPrescription}>Valider et envoyer au patient</button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messagerie;

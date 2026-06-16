import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { chatService } from '../../services/chat.service';
import { useAuth } from '../../context/AuthContext';

const AIAssistant = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (window as any).toggleAI = () => setIsOpen(true);
    return () => { delete (window as any).toggleAI; };
  }, []);

  useEffect(() => {
    if (isOpen) {
      chatService.connect();
      chatService.onMessage((msg) => {
        if (msg.id_utilisateur === 15 || msg.id_utilisateur === null || msg.utilisateur?.nom === 'IA') {
          setMessages(prev => [...prev, msg]);
          setIsTyping(false);
        }
      });
    }
  }, [isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = {
      id_utilisateur: user?.id_utilisateur,
      contenumessage: input,
      datemessage: new Date().toISOString(),
      isMe: true
    };

    setMessages(prev => [...prev, userMsg]);
    chatService.sendMessage(15, input, undefined, true); // AI ID is 15
    setInput('');
    setIsTyping(true);
  };

  return (
    <div className="ai-assistant-container">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="card shadow-lg border-0 mb-3 overflow-hidden"
            style={{ width: '350px', height: '450px', borderRadius: '24px' }}
          >
            <div className="card-header bg-success text-white p-3 border-0 d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <div className="bg-white rounded-circle p-1 me-2" style={{ width: 32, height: 32 }}>
                   <img src="/pc-ai.png" className="w-100 h-100 object-fit-contain" alt="" />
                </div>
                <h6 className="mb-0 fw-bold">Assistant Pharma IA</h6>
              </div>
              <button className="btn btn-sm btn-link text-white p-0" onClick={() => setIsOpen(false)}><i className="bi bi-x-lg"></i></button>
            </div>
            
            <div className="card-body p-3 overflow-auto bg-light" ref={scrollRef}>
              {messages.length === 0 && (
                <div className="text-center py-4 px-2">
                  <div className="bg-white rounded-4 p-3 shadow-sm mb-3">
                    <p className="small text-muted mb-0">Bonjour ! Je suis votre assistant santé virtuel. Comment puis-je vous aider aujourd'hui ?</p>
                  </div>
                  <div className="d-flex flex-wrap gap-2 justify-content-center">
                    <button className="btn btn-xs btn-outline-success rounded-pill" style={{ fontSize: '0.7rem' }} onClick={() => setInput('Conseils contre la fièvre')}>Fièvre ?</button>
                    <button className="btn btn-xs btn-outline-success rounded-pill" style={{ fontSize: '0.7rem' }} onClick={() => setInput('Comment prendre le paracétamol ?')}>Paracétamol ?</button>
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`d-flex mb-2 ${m.id_utilisateur === user?.id_utilisateur || m.isMe ? 'justify-content-end' : 'justify-content-start'}`}>
                  <div className={`p-2 rounded-4 shadow-sm small ${m.id_utilisateur === user?.id_utilisateur || m.isMe ? 'bg-success text-white' : 'bg-white text-dark'}`} style={{ maxWidth: '80%' }}>
                    {m.contenumessage}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="d-flex justify-content-start mb-2">
                  <div className="bg-white p-2 rounded-pill shadow-sm">
                    <div className="typing-loader"><span></span><span></span><span></span></div>
                  </div>
                </div>
              )}
            </div>

            <div className="card-footer bg-white border-0 p-3">
              <form onSubmit={handleSend} className="input-group">
                <input
                  type="text"
                  className="form-control border-0 bg-light rounded-pill-start px-3 shadow-none"
                  placeholder="Posez votre question..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button className="btn btn-success rounded-pill-end px-3" type="submit">
                  <i className="bi bi-send-fill"></i>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="btn btn-success rounded-circle shadow-lg d-flex align-items-center justify-content-center"
        style={{ width: '60px', height: '60px' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <i className="bi bi-chat-dots-fill fs-3"></i> : <img src="/pc-ai.png" style={{ width: '35px' }} alt="IA" />}
      </motion.button>
    </div>
  );
};

export default AIAssistant;

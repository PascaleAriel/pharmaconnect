import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PharmacieProvider } from './context/PharmacieContext';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
// Public Pages
import HomePage from './pages/public/HomePage';
import ProductsPage from './pages/public/ProductsPage';
import PharmaciesPage from './pages/public/PharmaciesPage';
import LoginPage from './pages/public/LoginPage';
import SignupPage from './pages/public/SignupPage';
import ContactPage from './pages/public/ContactPage';
import LivraisonPage from './pages/public/LivraisonPage';
// Dashboard Home
import AdminDashboard from './pages/dashboard/AdminDashboard';
import PharmacienDashboard from './pages/dashboard/PharmacienDashboard';
import ComptableDashboard from './pages/dashboard/ComptableDashboard';
import ClientDashboard from './pages/dashboard/ClientDashboard';
// Admin pages
import AdminUtilisateurs from './pages/dashboard/admin/AdminUtilisateurs';
import AdminProduits from './pages/dashboard/admin/AdminProduits';
import AdminCommandes from './pages/dashboard/admin/AdminCommandes';
import AdminPharmacies from './pages/dashboard/admin/AdminPharmacies';
import AdminCatalogue from './pages/dashboard/admin/AdminCatalogue';
// Pharmacien pages
import PharmacienStocks from './pages/dashboard/pharmacien/PharmacienStocks';
import PharmacienVentesLigne from './pages/dashboard/pharmacien/PharmacienVentesLigne';
// Client pages
import ClientCommander from './pages/dashboard/client/ClientCommander';
import ClientHistorique from './pages/dashboard/client/ClientHistorique';
import ClientPanier from './pages/dashboard/client/ClientPanier';
import ClientOrdonnances from './pages/dashboard/client/ClientOrdonnances';
import ClientCheckout from './pages/dashboard/client/ClientCheckout';
// Comptable pages
import ComptableFactures from './pages/dashboard/comptable/ComptableFactures';
import Messagerie from './pages/dashboard/common/Messagerie';
import ProfilePage from './pages/dashboard/common/ProfilePage';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './App.css';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: number[] }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-success"></div></div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (user && !allowedRoles.includes(user.idrole)) return <Navigate to="/" />;
  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <PharmacieProvider>
        <BrowserRouter>
          <Routes>
            {/* Public pages */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/pharmacies" element={<PharmaciesPage />} />
              <Route path="/produits" element={<ProductsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/livraison" element={<LivraisonPage />} />
            </Route>

            {/* Auth pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Admin Dashboard */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={[1]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="pharmacies" element={<AdminPharmacies />} />
              <Route path="utilisateurs" element={<AdminUtilisateurs />} />
              <Route path="catalogue" element={<AdminCatalogue />} />
              <Route path="produits" element={<AdminProduits />} />
              <Route path="commandes" element={<AdminCommandes />} />
              <Route path="messagerie" element={<Messagerie />} />
              <Route path="profil" element={<ProfilePage />} />
              <Route path="statistiques" element={<div className="p-4"><h4>Statistiques Avancées</h4><p className="text-muted">Module de statistiques en cours de chargement...</p></div>} />
            </Route>

            {/* Pharmacien Dashboard */}
            <Route path="/pharmacien" element={<ProtectedRoute allowedRoles={[2]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<PharmacienDashboard />} />
              <Route path="stocks" element={<PharmacienStocks />} />
              <Route path="ventes-ligne" element={<PharmacienVentesLigne />} />
              <Route path="messagerie" element={<Messagerie />} />
              <Route path="profil" element={<ProfilePage />} />
            </Route>

            {/* Comptable Dashboard */}
            <Route path="/comptable" element={<ProtectedRoute allowedRoles={[3]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<ComptableDashboard />} />
              <Route path="factures" element={<ComptableFactures />} />
              <Route path="messagerie" element={<Messagerie />} />
              <Route path="profil" element={<ProfilePage />} />
            </Route>

            {/* Client Dashboard */}
            <Route path="/client" element={<ProtectedRoute allowedRoles={[4]}><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<ClientDashboard />} />
              <Route path="commander" element={<ClientCommander />} />
              <Route path="commandes" element={<ClientHistorique />} />
              <Route path="historique" element={<ClientHistorique />} />
              <Route path="panier" element={<ClientPanier />} />
              <Route path="ordonnances" element={<ClientOrdonnances />} />
              <Route path="checkout" element={<ClientCheckout />} />
              <Route path="messagerie" element={<Messagerie />} />
              <Route path="profil" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </PharmacieProvider>
    </AuthProvider>
  );
}

export default App;

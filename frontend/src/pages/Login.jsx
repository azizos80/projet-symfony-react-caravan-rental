import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiLogIn } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Veuillez remplir tous les champs'); return; }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Bienvenue, ${user.nom_complet.split(' ')[0]} !`);
      navigate(user.role === 'ROLE_ADMIN' ? '/admin' : '/');
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-visual">
          <div className="auth-visual-content">
            <h2>Bienvenue sur<br/><span>Mouka Travel</span></h2>
            <p>Connectez-vous pour accéder à vos réservations et explorer nos caravanes en Afrique du Nord.</p>
          </div>
        </div>
        <div className="auth-form-side">
          <form className="auth-form animate-fade-in-up" onSubmit={handleSubmit}>
            <div className="auth-form-header">
              <h1>Connexion</h1>
              <p>Entrez vos identifiants pour continuer</p>
            </div>
            <div className="form-group">
              <label htmlFor="login-email"><FiMail /> Email</label>
              <input type="email" id="login-email" placeholder="votre@email.tn"
                value={form.email} onChange={e => setForm({...form, email:e.target.value})} />
            </div>
            <div className="form-group">
              <label htmlFor="login-password"><FiLock /> Mot de passe</label>
              <input type="password" id="login-password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({...form, password:e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading} id="login-btn">
              {loading ? 'Connexion...' : <><FiLogIn /> Se connecter</>}
            </button>
            <div className="auth-demo-accounts">
              <p className="demo-title">Comptes de démonstration :</p>
              <div className="demo-account" onClick={() => setForm({email:'admin@mouka.tn',password:'admin123'})}>
                <strong>Admin</strong> admin@mouka.tn / admin123
              </div>
              <div className="demo-account" onClick={() => setForm({email:'client@mouka.tn',password:'client123'})}>
                <strong>Client</strong> client@mouka.tn / client123
              </div>
              <div className="demo-account" onClick={() => setForm({email:'proprio@mouka.tn',password:'proprio123'})}>
                <strong>Propriétaire</strong> proprio@mouka.tn / proprio123
              </div>
            </div>
            <p className="auth-switch">Pas encore de compte ? <Link to="/register">Inscrivez-vous</Link></p>
          </form>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiUser, FiPhone, FiUserPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', phone:'', password:'', confirmPassword:'' });
  const [loading, setLoading] = useState(false);
  const up = (k,v) => setForm(p => ({...p,[k]:v}));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName||!form.lastName||!form.email||!form.password) return toast.error('Remplissez tous les champs');
    if (form.password !== form.confirmPassword) return toast.error('Mots de passe différents');
    if (form.password.length < 6) return toast.error('6 caractères minimum');
    setLoading(true);
    try { await register(form); toast.success('Bienvenue sur Mouka Travel !'); navigate('/'); }
    catch(err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-visual">
          <div className="auth-visual-content">
            <h2>Rejoignez<br/><span>Mouka Travel</span></h2>
            <p>Créez votre compte et explorez les caravanes d'Afrique du Nord.</p>
          </div>
        </div>
        <div className="auth-form-side">
          <form className="auth-form animate-fade-in-up" onSubmit={handleSubmit}>
            <div className="auth-form-header"><h1>Inscription</h1><p>Créez votre compte</p></div>
            <div className="form-row">
              <div className="form-group"><label htmlFor="r-fn"><FiUser/> Prénom</label><input id="r-fn" placeholder="Ahmed" value={form.firstName} onChange={e=>up('firstName',e.target.value)}/></div>
              <div className="form-group"><label htmlFor="r-ln"><FiUser/> Nom</label><input id="r-ln" placeholder="Ben Ali" value={form.lastName} onChange={e=>up('lastName',e.target.value)}/></div>
            </div>
            <div className="form-group"><label htmlFor="r-em"><FiMail/> Email</label><input type="email" id="r-em" placeholder="votre@email.tn" value={form.email} onChange={e=>up('email',e.target.value)}/></div>
            <div className="form-group"><label htmlFor="r-ph"><FiPhone/> Téléphone</label><input type="tel" id="r-ph" placeholder="+216 50 123 456" value={form.phone} onChange={e=>up('phone',e.target.value)}/></div>
            <div className="form-row">
              <div className="form-group"><label htmlFor="r-pw"><FiLock/> Mot de passe</label><input type="password" id="r-pw" placeholder="Min. 6 car." value={form.password} onChange={e=>up('password',e.target.value)}/></div>
              <div className="form-group"><label htmlFor="r-cp"><FiLock/> Confirmer</label><input type="password" id="r-cp" placeholder="Confirmez" value={form.confirmPassword} onChange={e=>up('confirmPassword',e.target.value)}/></div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading} id="register-btn">{loading?'...': <><FiUserPlus/> S'inscrire</>}</button>
            <p className="auth-switch">Déjà un compte ? <Link to="/login">Connectez-vous</Link></p>
          </form>
        </div>
      </div>
    </div>
  );
}

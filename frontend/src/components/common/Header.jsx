import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiChevronDown, FiGrid, FiLogOut, FiMenu, FiUser, FiX } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { vehicleTypes } from '../../data/mockData';
import './Header.css';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [typesOpen, setTypesOpen] = useState(false);
  const { user, logout, isAdmin, isProprietaire, isAuthenticated, firstName } = useAuth();
  const navigate = useNavigate();
  const caravanTypes = vehicleTypes.filter((type) => type.id !== 'all');

  const closeMenus = () => {
    setMenuOpen(false);
    setTypesOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    closeMenus();
  };

  return (
    <header className="header">
      <div className="header-inner container">
        <Link to="/" className="logo" onClick={closeMenus}>
          <div className="logo-emblem"><FiGrid /></div>
          <div className="logo-text">
            <span className="logo-name">Mouka<span className="logo-name--gold">Travel</span></span>
            <span className="logo-sub">Afrique du Nord</span>
          </div>
        </Link>

        <nav className={`nav ${menuOpen ? 'nav--open' : ''}`}>
          <Link to="/" className="nav-link" onClick={closeMenus}>Accueil</Link>

          <div className="nav-dropdown" onMouseLeave={() => setTypesOpen(false)}>
            <button
              type="button"
              className={`nav-link nav-dropdown-trigger ${typesOpen ? 'nav-link--active' : ''}`}
              onClick={() => setTypesOpen((open) => !open)}
              onMouseEnter={() => setTypesOpen(true)}
            >
              Caravanes <FiChevronDown />
            </button>
            <div className={`nav-dropdown-menu ${typesOpen ? 'nav-dropdown-menu--open' : ''}`}>
              <Link to="/search" onClick={closeMenus}>Toutes les caravanes</Link>
              {caravanTypes.map((type) => (
                <Link key={type.id} to={`/search?type=${encodeURIComponent(type.id)}`} onClick={closeMenus}>
                  {type.label}
                </Link>
              ))}
            </div>
          </div>

          {isAuthenticated ? (
            <>
              <Link to="/my-bookings" className="nav-link" onClick={closeMenus}>
                Mes Réservations
              </Link>
              {(isAdmin || isProprietaire) && (
                <Link to="/admin" className="nav-link nav-link--admin" onClick={closeMenus}>
                  <FiGrid /> {isAdmin ? 'Admin' : 'Gestion'}
                </Link>
              )}
              <div className="nav-user">
                <div className="user-avatar">
                  {user.nom_complet?.split(' ').map((name) => name[0]).join('').slice(0, 2)}
                </div>
                <span className="user-name">{firstName}</span>
                <button className="btn-logout" onClick={handleLogout} title="Déconnexion">
                  <FiLogOut />
                </button>
              </div>
            </>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenus}>
                <FiUser /> Connexion
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenus}>
                Inscription
              </Link>
            </div>
          )}
        </nav>

        <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Menu">
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </header>
  );
}

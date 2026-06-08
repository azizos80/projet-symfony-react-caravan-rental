import { Link } from 'react-router-dom';
import { FiFacebook, FiGrid, FiInstagram, FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-wave">
        <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 50L48 45C96 40 192 30 288 35C384 40 480 60 576 65C672 70 768 60 864 50C960 40 1056 30 1152 35C1248 40 1344 60 1392 70L1440 80V100H0V50Z" fill="currentColor" />
        </svg>
      </div>

      <div className="footer-content container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="logo-emblem"><FiGrid /></div>
              <div className="logo-text">
                <span className="logo-name">Mouka<span className="logo-name--gold">Travel</span></span>
                <span className="logo-sub">Afrique du Nord</span>
              </div>
            </div>
            <p className="footer-desc">
              Explorez l&apos;Afrique du Nord autrement. Louez une caravane et partez à l&apos;aventure
              de la Tunisie au Maroc, des plages méditerranéennes aux portes du Sahara.
            </p>
          </div>

          <div className="footer-links-group">
            <h4>Navigation</h4>
            <Link to="/">Accueil</Link>
            <Link to="/search">Nos Caravanes</Link>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
          </div>

          <div className="footer-links-group">
            <h4>Destinations</h4>
            <span>Tunisie: Hammamet, Djerba, Tozeur</span>
            <span>Algérie: Oran, Alger, Constantine</span>
            <span>Maroc: Marrakech, Tanger, Agadir</span>
          </div>

          <div className="footer-links-group">
            <h4>Contact</h4>
            <a href="tel:+21650123456"><FiPhone /> +216 50 123 456</a>
            <a href="mailto:contact@moukatravel.com"><FiMail /> contact@moukatravel.com</a>
            <a href="https://maps.google.com/?q=Tunis" target="_blank" rel="noreferrer"><FiMapPin /> Tunis, Tunisie</a>
            <div className="footer-social">
              <a href="https://facebook.com" className="social-btn" aria-label="Facebook"><FiFacebook /></a>
              <a href="https://instagram.com" className="social-btn" aria-label="Instagram"><FiInstagram /></a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Mouka Travel. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}

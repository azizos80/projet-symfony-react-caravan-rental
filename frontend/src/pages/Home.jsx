import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiBox,
  FiCalendar,
  FiCompass,
  FiGlobe,
  FiHome,
  FiMapPin,
  FiPackage,
  FiSearch,
  FiShield,
  FiStar,
  FiTruck,
  FiUsers,
} from 'react-icons/fi';
import { testimonials, vehicleTypes } from '../data/mockData';
import { caravanAPI } from '../services/api';
import CaravanCard from '../components/caravan/CaravanCard';
import './Home.css';

const categoryIcons = {
  'Van aménagé': FiTruck,
  'Grand capucine': FiHome,
  'Caravane classique': FiPackage,
  'Cellule amovible': FiBox,
};

const categoryImages = {
  'Van aménagé': 'https://tse3.mm.bing.net/th/id/OIP.wra4Q5pSgXuBp0azkj4l2QHaE8?w=640&h=427&rs=1&pid=ImgDetMain&o=7&rm=3',
  'Grand capucine': 'https://www.lemondeducampingcar.fr/wp/wp-content/uploads/2018/07/58353.jpg',
  'Caravane classique': 'https://tse4.mm.bing.net/th/id/OIP.lZMlXnyNDRqoPD_6o_CvMQHaFj?rs=1&pid=ImgDetMain&o=7&rm=3',
  'Cellule amovible': 'https://img4.autodeclics.com/annuaire/19209/zoom-cellule-amovible.jpg',
};

const destinations = [
  {
    name: 'Tozeur',
    country: 'Tunisie',
    img: 'https://th.bing.com/th/id/R.332ed67e9a302763ba863cc63ed609f7?rik=sq97SGGq1RUGbA&riu=http%3a%2f%2fwww.professionvoyages.com%2fwp-content%2fuploads%2f2015%2f11%2ftozeur2.jpg&ehk=yWlxhvxdpaoQfs%2bVYvcsiBmTpR%2b5M%2boIIHvnM6AKtlE%3d&risl=&pid=ImgRaw&r=0',
    count: 6,
    capacity: 4,
  },
  {
    name: 'Djerba',
    country: 'Tunisie',
    img: 'https://th.bing.com/th/id/R.938a2197bc61f3e40a95c64daef901ea?rik=yvT8LHI91CfkxA&pid=ImgRaw&r=0',
    count: 8,
    capacity: 3,
  },
  {
    name: 'Marrakech',
    country: 'Maroc',
    img: 'https://th.bing.com/th/id/R.4d6cdec4d4154b29105f1a70ab917e4d?rik=9X8Mt1gwRykpQA&riu=http%3a%2f%2fi.huffpost.com%2fgen%2f4228542%2fimages%2fo-MARRAKECH-facebook.jpg&ehk=3SE216771c%2bQjjAl2P%2bmIF1WauzdXsH0QWToQpiVn%2b0%3d&risl=&pid=ImgRaw&r=0',
    count: 10,
    capacity: 4,
  },
  {
    name: 'Oran',
    country: 'Algérie',
    img: 'https://assets.ferryscanner.com/media/2024/10/oran-algeria.jpg',
    count: 5,
    capacity: 2,
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [searchLocation, setSearchLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [caravans, setCaravans] = useState([]);

  useEffect(() => {
    caravanAPI.getAll().then(setCaravans).catch(console.error);
  }, []);

  const availableCaravans = caravans.filter((caravan) => caravan.status === 'disponible');
  const popularCaravans = availableCaravans.slice(0, 4);
  const today = new Date().toISOString().split('T')[0];

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchLocation) params.set('location', searchLocation);
    if (startDate) params.set('start', startDate);
    if (endDate) params.set('end', endDate);
    navigate(`/search?${params.toString()}`);
  };

  const openType = (type) => {
    navigate(`/search?type=${encodeURIComponent(type)}`);
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-bg">
          <img src="/hero-bg.png" alt="" className="hero-bg-img" />
          <div className="hero-overlay" />
        </div>

        <div className="hero-content container">
          <div className="hero-badge animate-fade-in-up">
            <span className="hero-badge__dot" />
            N°1 de la location de caravanes en Afrique du Nord
          </div>

          <h1 className="hero-title animate-fade-in-up delay-1">
            Explorez l&apos;Afrique du Nord
            <br />
            <span className="hero-title--accent">en toute liberté</span>
          </h1>

          <p className="hero-subtitle animate-fade-in-up delay-2">
            De Djerba à Marrakech, d&apos;Oran à Tozeur, choisissez un véhicule adapté à votre trajet
            et partez avec les équipements qu&apos;il vous faut.
          </p>

          <form className="hero-search glass animate-fade-in-up delay-3" onSubmit={handleSearch}>
            <div className="search-field">
              <FiMapPin className="search-icon" />
              <input
                type="text"
                placeholder="Où partez-vous ?"
                value={searchLocation}
                onChange={(event) => setSearchLocation(event.target.value)}
                list="city-suggestions"
              />
              <datalist id="city-suggestions">
                {destinations.map((destination) => (
                  <option key={destination.name} value={destination.name} />
                ))}
              </datalist>
            </div>
            <div className="search-field">
              <FiCalendar className="search-icon" />
              <input type="date" value={startDate} min={today} onChange={(event) => setStartDate(event.target.value)} />
            </div>
            <div className="search-field">
              <FiCalendar className="search-icon" />
              <input type="date" value={endDate} min={startDate || today} onChange={(event) => setEndDate(event.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg search-btn">
              <FiSearch /> Rechercher
            </button>
          </form>

          <div className="hero-stats animate-fade-in-up delay-4">
            <div className="stat"><span className="stat-value">50+</span><span className="stat-label">Caravanes</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-value">3</span><span className="stat-label">Pays</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-value">2K+</span><span className="stat-label">Voyageurs</span></div>
          </div>
        </div>
      </section>

      <section className="categories section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Choisir votre véhicule</span>
            <h2>Un format pour chaque <span className="text-accent">aventure</span></h2>
          </div>
          <div className="categories-grid">
            {vehicleTypes.filter((type) => type.id !== 'all').map((type, index) => {
              const Icon = categoryIcons[type.id] || FiCompass;
              const count = availableCaravans.filter((caravan) => caravan.type === type.id).length;
              return (
                <button
                  key={type.id}
                  type="button"
                  className={`category-card animate-fade-in-up delay-${index + 1}`}
                  onClick={() => openType(type.id)}
                >
                  <img src={categoryImages[type.id]} alt="" className="category-image" loading="lazy" />
                  <span className="category-shade" />
                  <span className="category-icon"><Icon /></span>
                  <span className="category-content">
                    <strong>{type.label}</strong>
                    <small>{type.description}</small>
                    <em>{count || '0'} disponible{count > 1 ? 's' : ''}</em>
                  </span>
                  <span className="category-arrow"><FiArrowRight /></span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="features section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Pourquoi Mouka Travel</span>
            <h2>Une expérience <span className="text-accent">fiable</span></h2>
          </div>
          <div className="features-grid">
            <div className="feature-card animate-fade-in-up delay-1">
              <div className="feature-icon feature-icon--sand"><FiShield /></div>
              <h3>Réservation sécurisée</h3>
              <p>Les dates sont vérifiées avant confirmation pour éviter les doubles réservations.</p>
            </div>
            <div className="feature-card animate-fade-in-up delay-2">
              <div className="feature-icon feature-icon--blue"><FiTruck /></div>
              <h3>Types clairs</h3>
              <p>Filtrez directement par van, grand capucine, caravane classique ou cellule amovible.</p>
            </div>
            <div className="feature-card animate-fade-in-up delay-3">
              <div className="feature-icon feature-icon--teal"><FiGlobe /></div>
              <h3>Carte intégrée</h3>
              <p>Repérez chaque modèle disponible en Tunisie, Algérie et Maroc.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="popular section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Les plus demandées</span>
            <h2>Caravanes <span className="text-accent">populaires</span></h2>
          </div>
          <div className="caravans-grid">
            {popularCaravans.map((caravan, index) => (
              <CaravanCard key={caravan.id} caravan={caravan} index={index} />
            ))}
          </div>
          <div className="section-cta">
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/search')}>
              Voir toutes les caravanes <FiArrowRight />
            </button>
          </div>
        </div>
      </section>

      <section className="destinations section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Explorer</span>
            <h2>Villes <span className="text-accent">populaires</span></h2>
          </div>
          <div className="dest-swipe-wrapper">
            {destinations.map((destination) => (
              <button key={destination.name} type="button" className="dest-card-style" onClick={() => navigate(`/search?location=${destination.name}`)}>
                <div className="dest-card-image-area">
                  <img src={destination.img} alt={destination.name} loading="lazy" />
                  <div className="badge-location"><FiMapPin /> {destination.country}</div>
                  <div className="badge-count">{destination.count} caravanes</div>
                </div>
                <div className="dest-card-content-area">
                  <div className="dest-card-header">
                    <h3>{destination.name}</h3>
                    <div className="dest-rating"><FiStar className="star-icon" /> 4.8</div>
                  </div>
                  <div className="dest-card-footer">
                    <span className="dest-capacity"><FiUsers /> {destination.capacity} voyageurs</span>
                    <span>{destination.country}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonials section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Communauté</span>
            <h2>Ce que disent nos <span className="text-accent">voyageurs</span></h2>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={testimonial.name} className={`testimonial-card glass animate-fade-in-up delay-${index + 1}`}>
                <div className="testimonial-stars">
                  {Array.from({ length: testimonial.rating }).map((_, starIndex) => (
                    <FiStar key={starIndex} className="star-filled" />
                  ))}
                </div>
                <p className="testimonial-text">“{testimonial.text}”</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{testimonial.avatar}</div>
                  <div>
                    <strong>{testimonial.name}</strong>
                    <span>{testimonial.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Prêt pour l&apos;aventure ?</h2>
            <p>Réservez votre caravane et partez explorer l&apos;Afrique du Nord.</p>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/search')}>
              Explorer les caravanes <FiArrowRight />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

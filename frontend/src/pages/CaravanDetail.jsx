import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCalendar,
  FiCheck,
  FiMapPin,
  FiPhone,
  FiStar,
  FiUser,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { caravanAPI, reservationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './CaravanDetail.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const equipmentLabels = {
  climatisation: 'Climatiseur',
  douche: 'Douche',
  wifi: 'WiFi',
  cuisine: 'Cuisine',
  toilettes: 'Toilette',
  gps_integre: 'GPS',
  panneau_solaire: 'Panneau solaire',
};

const fallbackImages = [
  'https://images.unsplash.com/photo-1533591380348-14193f1de18f?w=900&h=620&fit=crop&q=80',
  'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=900&h=620&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=900&h=620&fit=crop&q=80',
  'https://images.unsplash.com/photo-1509233725247-49e657c54213?w=900&h=620&fit=crop&q=80',
];

const formatDate = (date) => date.toISOString().split('T')[0];

const getRangeDates = (startDate, endDate) => {
  if (!startDate || !endDate) return [];

  const dates = [];
  for (
    let date = new Date(`${startDate}T00:00:00`);
    date < new Date(`${endDate}T00:00:00`);
    date.setDate(date.getDate() + 1)
  ) {
    dates.push(formatDate(date));
  }
  return dates;
};

export default function CaravanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [caravan, setCaravan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [calMonth, setCalMonth] = useState(new Date());

  useEffect(() => {
    setLoading(true);
    caravanAPI.getById(id)
      .then(setCaravan)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!caravan) return [];
    const uniqueImages = Array.from(new Set([caravan.photo_principale, ...(caravan.images || [])].filter(Boolean)));
    let fallbackIndex = 0;
    while (uniqueImages.length < 3) {
      uniqueImages.push(fallbackImages[fallbackIndex % fallbackImages.length]);
      fallbackIndex += 1;
    }
    return uniqueImages.slice(0, 4);
  }, [caravan]);

  const bookedDates = useMemo(() => new Set(caravan?.booked_dates || []), [caravan]);
  const selectedDates = useMemo(() => new Set(getRangeDates(startDate, endDate)), [startDate, endDate]);

  if (loading) {
    return (
      <div className="detail-page">
        <div className="container detail-loading"><h2>Chargement...</h2></div>
      </div>
    );
  }

  if (!caravan) {
    return (
      <div className="detail-page">
        <div className="container detail-loading">
          <h2>Caravane introuvable</h2>
          <button className="btn btn-secondary" onClick={() => navigate('/search')}>Retour à la recherche</button>
        </div>
      </div>
    );
  }

  const owner = caravan.proprietaire || { nom: 'Mehdi', telephone: '+216 98 456 789' };
  const days = startDate && endDate ? Math.max(0, Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000)) : 0;
  const totalPrice = days * caravan.prix_par_jour;
  const today = formatDate(new Date());
  const selectedRangeIsBooked = [...selectedDates].some((date) => bookedDates.has(date));

  const handleBooking = async () => {
    if (!isAuthenticated) {
      toast.error('Veuillez vous connecter');
      navigate('/login');
      return;
    }
    if (!startDate || !endDate) {
      toast.error('Sélectionnez les dates');
      return;
    }
    if (days <= 0) {
      toast.error('La date de fin doit être après la date de début');
      return;
    }
    if (selectedRangeIsBooked) {
      toast.error('Cette période contient déjà des dates réservées');
      return;
    }

    try {
      await reservationAPI.create({
        caravane_id: caravan.id,
        date_debut: startDate,
        date_fin: endDate,
        prix_total: totalPrice,
      });
      toast.success(`Demande envoyée. Total: ${totalPrice} TND`);
      navigate('/my-bookings');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const renderCalendar = () => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    const emptyCells = firstDay === 0 ? 6 : firstDay - 1;

    for (let index = 0; index < emptyCells; index += 1) {
      cells.push(<div key={`empty-${index}`} className="cal-empty" />);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isBooked = bookedDates.has(date);
      const isPast = date < today;
      const isSelected = selectedDates.has(date);

      cells.push(
        <div
          key={date}
          className={`cal-day ${isBooked ? 'cal-booked' : ''} ${isPast ? 'cal-past' : ''} ${isSelected ? 'cal-selected' : ''}`}
        >
          {day}
        </div>
      );
    }

    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    return (
      <div className="calendar">
        <div className="cal-header">
          <button onClick={() => setCalMonth(new Date(year, month - 1))}>&lt;</button>
          <span>{monthNames[month]} {year}</span>
          <button onClick={() => setCalMonth(new Date(year, month + 1))}>&gt;</button>
        </div>
        <div className="cal-weekdays">
          {['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map((day) => <div key={day}>{day}</div>)}
        </div>
        <div className="cal-grid">{cells}</div>
        <div className="cal-legend">
          <span><span className="cal-dot cal-dot--available" /> Disponible</span>
          <span><span className="cal-dot cal-dot--selected" /> Sélection</span>
          <span><span className="cal-dot cal-dot--booked" /> Réservé</span>
        </div>
      </div>
    );
  };

  return (
    <div className="detail-page">
      <div className="detail-hero">
        <div className="container">
          <button className="back-btn" onClick={() => navigate(-1)}><FiArrowLeft /> Retour</button>
        </div>
      </div>

      <div className="detail-content container">
        <div className="detail-layout">
          <div className="detail-gallery animate-fade-in-up">
            <div className="gallery-main">
              <img src={galleryImages[selectedImage]} alt={caravan.titre_annonce} />
            </div>
            <div className="gallery-thumbs">
              {galleryImages.map((image, index) => (
                <button key={image} className={`thumb ${selectedImage === index ? 'thumb--active' : ''}`} onClick={() => setSelectedImage(index)}>
                  <img src={image} alt={`${caravan.titre_annonce} ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="detail-info">
            <div className="detail-main-info animate-fade-in-up delay-1">
              <div className="detail-badges">
                <span className="detail-type-badge">{caravan.type}</span>
                <span className="detail-country-badge">{caravan.pays}</span>
              </div>
              <div className="detail-location"><FiMapPin /> {caravan.ville}, {caravan.pays}</div>
              <h1>{caravan.titre_annonce}</h1>
              <div className="detail-rating">
                <FiStar className="star-filled" /><strong>{caravan.rating}</strong><span>({caravan.reviews} avis)</span>
                <span className="detail-capacity"><FiUsers /> {caravan.capacite_voyageurs} voyageurs</span>
              </div>
              <p className="detail-desc">{caravan.description}</p>

              <div className="detail-features">
                <h3>Équipements</h3>
                <div className="features-list">
                  {Object.entries(equipmentLabels).map(([key, label]) => {
                    const enabled = Boolean(caravan.caracteristiques?.[key]);
                    return (
                      <div key={key} className={`feature-item ${enabled ? '' : 'feature-item--disabled'}`}>
                        <span>{label}</span>
                        {enabled ? <FiCheck className="feature-check" /> : <FiX className="feature-x" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="owner-card">
                <h3>Contact propriétaire</h3>
                <div className="owner-info">
                  <div className="owner-avatar"><FiUser /></div>
                  <div>
                    <strong>{owner.nom || 'Mehdi'}</strong>
                    <span><FiPhone /> {owner.telephone || '+216 98 456 789'}</span>
                  </div>
                </div>
              </div>

              <div className="availability-section">
                <h3>Calendrier de disponibilité</h3>
                {renderCalendar()}
              </div>

              {caravan.coords?.lat && caravan.coords?.lng && (
                <div className="detail-map-section">
                  <h3>Localisation</h3>
                  <div className="detail-map">
                    <MapContainer center={[caravan.coords.lat, caravan.coords.lng]} zoom={10} style={{ height: '100%', width: '100%', borderRadius: '8px' }}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[caravan.coords.lat, caravan.coords.lng]}>
                        <Popup>{caravan.titre_annonce}<br />{caravan.ville}</Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                </div>
              )}
            </div>

            <div className="booking-card glass animate-fade-in-up delay-2">
              <div className="booking-price">
                <span className="booking-amount">{caravan.prix_par_jour} TND</span>
                <span className="booking-unit">/ nuit</span>
              </div>
              <div className="booking-dates">
                <div className="date-field">
                  <label><FiCalendar /> Arrivée</label>
                  <input type="date" value={startDate} min={today} onChange={(event) => setStartDate(event.target.value)} />
                </div>
                <div className="date-field">
                  <label><FiCalendar /> Départ</label>
                  <input type="date" value={endDate} min={startDate || today} onChange={(event) => setEndDate(event.target.value)} />
                </div>
              </div>
              {days > 0 && (
                <div className="booking-summary">
                  <div className="summary-line"><span>{caravan.prix_par_jour} TND × {days} nuit{days > 1 ? 's' : ''}</span><span>{totalPrice} TND</span></div>
                  <div className="summary-line summary-total"><span>Total</span><span>{totalPrice} TND</span></div>
                  {selectedRangeIsBooked && <p className="booking-warning">Cette sélection chevauche une réservation existante.</p>}
                </div>
              )}
              <button
                className="btn btn-primary btn-lg booking-btn"
                onClick={handleBooking}
                disabled={caravan.status !== 'disponible' || selectedRangeIsBooked}
              >
                {caravan.status === 'disponible' ? 'Réserver maintenant' : 'Indisponible'}
              </button>
              {!isAuthenticated && <p className="booking-note">Connectez-vous pour réserver</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

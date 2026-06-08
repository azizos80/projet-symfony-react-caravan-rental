import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiStar, FiUsers, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import './CaravanCard.css';

const countryCode = { Tunisie: 'TN', Algérie: 'DZ', Maroc: 'MA' };

export default function CaravanCard({ caravan, index = 0 }) {
  const {
    id,
    titre_annonce,
    prix_par_jour,
    capacite_voyageurs,
    type,
    ville,
    pays,
    photo_principale,
    images,
    rating,
    reviews,
    status,
  } = caravan;

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Use images array if available, otherwise fall back to photo_principale
  const photoList = (images && images.length > 0) ? images : [photo_principale];
  const currentPhoto = photoList[currentImageIndex] || photo_principale;

  const handlePrevImage = (e) => {
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev === 0 ? photoList.length - 1 : prev - 1));
  };

  const handleNextImage = (e) => {
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev === photoList.length - 1 ? 0 : prev + 1));
  };
  const isAvailable = status === 'disponible';
  const reviewCount = Array.isArray(reviews) ? reviews.length : reviews;

  return (
    <Link to={`/caravan/${id}`} className={`caravan-card animate-fade-in-up delay-${Math.min((index % 4) + 1, 5)}`}>
      <div className="caravan-card__image">
        <img src={currentPhoto} alt={titre_annonce} loading="lazy" />
        
        {/* Image Navigation Arrows */}
        {photoList.length > 1 && (
          <>
            <button 
              className="caravan-card__arrow caravan-card__arrow--left"
              onClick={handlePrevImage}
              aria-label="Previous image"
            >
              <FiChevronLeft />
            </button>
            <button 
              className="caravan-card__arrow caravan-card__arrow--right"
              onClick={handleNextImage}
              aria-label="Next image"
            >
              <FiChevronRight />
            </button>
          </>
        )}

        {/* Image Dots Indicator */}
        {photoList.length > 1 && (
          <div className="caravan-card__dots">
            {photoList.map((_, idx) => (
              <button
                key={idx}
                className={`caravan-card__dot ${idx === currentImageIndex ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentImageIndex(idx);
                }}
                aria-label={`Image ${idx + 1}`}
              />
            ))}
          </div>
        )}

        <div className="caravan-card__overlay">
          <span className="caravan-card__location">
            <FiMapPin /> {ville}
          </span>
          {!isAvailable && (
            <span className="caravan-card__unavailable">
              {status === 'en_maintenance' ? 'En maintenance' : 'Indisponible'}
            </span>
          )}
        </div>
        <div className="caravan-card__price-tag">
          <span className="price-amount">{prix_par_jour}</span>
          <span className="price-unit">TND/nuit</span>
        </div>
        <span className="caravan-card__type-badge">{type}</span>
      </div>

      <div className="caravan-card__body">
        <div className="caravan-card__header">
          <h3 className="caravan-card__name">{titre_annonce}</h3>
          <div className="caravan-card__rating">
            <FiStar className="star-icon" />
            <span>{rating || 4.7}</span>
            <span className="review-count">({reviewCount || 0})</span>
          </div>
        </div>
        <div className="caravan-card__features">
          <span className="feature"><FiUsers /> {capacite_voyageurs} voyageurs</span>
          <span className="feature">{countryCode[pays] || pays} {pays}</span>
        </div>
      </div>
    </Link>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiMap, FiSearch, FiSliders, FiX } from 'react-icons/fi';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { countries, locations, vehicleTypes } from '../data/mockData';
import { caravanAPI } from '../services/api';
import CaravanCard from '../components/caravan/CaravanCard';
import './Search.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const defaultFilters = {
  location: 'Toutes',
  country: 'Tous',
  type: 'all',
  minCapacity: 0,
  maxPrice: 500,
  climatisation: false,
  cuisine: false,
  douche: false,
  search: '',
};

export default function Search() {
  const [searchParams] = useSearchParams();
  const searchKey = searchParams.toString();
  const [allCaravans, setAllCaravans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [filters, setFilters] = useState(defaultFilters);

  useEffect(() => {
    setFilters((previous) => ({
      ...previous,
      location: searchParams.get('location') || 'Toutes',
      type: searchParams.get('type') || 'all',
    }));
  }, [searchKey]);

  useEffect(() => {
    setLoading(true);
    caravanAPI.getAll()
      .then(setAllCaravans)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const updateFilter = (key, value) => {
    setFilters((previous) => ({ ...previous, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  const filteredCaravans = useMemo(() => {
    return allCaravans.filter((caravan) => {
      if (caravan.status === 'archive') return false;
      if (filters.location !== 'Toutes' && caravan.ville !== filters.location) return false;
      if (filters.country !== 'Tous' && caravan.pays !== filters.country) return false;
      if (filters.type !== 'all' && caravan.type !== filters.type) return false;
      if (caravan.capacite_voyageurs < filters.minCapacity) return false;
      if (caravan.prix_par_jour > filters.maxPrice) return false;
      if (filters.climatisation && !caravan.caracteristiques?.climatisation) return false;
      if (filters.cuisine && !caravan.caracteristiques?.cuisine) return false;
      if (filters.douche && !caravan.caracteristiques?.douche) return false;

      const text = `${caravan.titre_annonce} ${caravan.description} ${caravan.ville} ${caravan.type}`.toLowerCase();
      if (filters.search && !text.includes(filters.search.toLowerCase())) return false;

      return true;
    });
  }, [allCaravans, filters]);

  const activeFilterCount = [
    filters.location !== 'Toutes',
    filters.country !== 'Tous',
    filters.type !== 'all',
    filters.minCapacity > 0,
    filters.climatisation,
    filters.cuisine,
    filters.douche,
    filters.maxPrice < 500,
    filters.search.trim() !== '',
  ].filter(Boolean).length;

  const mapCaravans = filteredCaravans.filter((caravan) => caravan.coords?.lat && caravan.coords?.lng);
  const mapCenter = mapCaravans.length > 0
    ? [
        mapCaravans.reduce((sum, caravan) => sum + caravan.coords.lat, 0) / mapCaravans.length,
        mapCaravans.reduce((sum, caravan) => sum + caravan.coords.lng, 0) / mapCaravans.length,
      ]
    : [34.5, 5];

  return (
    <div className="search-page">
      <div className="search-hero">
        <div className="container">
          <h1 className="animate-fade-in-up">Trouvez votre caravane idéale</h1>
          <p className="animate-fade-in-up delay-1">
            {loading ? 'Chargement de la flotte...' : `${filteredCaravans.length} modèle${filteredCaravans.length > 1 ? 's' : ''} affiché${filteredCaravans.length > 1 ? 's' : ''}`}
          </p>
          <div className="search-bar animate-fade-in-up delay-2">
            <FiSearch />
            <input
              type="text"
              placeholder="Rechercher par nom, ville ou description..."
              value={filters.search}
              onChange={(event) => updateFilter('search', event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="search-content container">
        <button className="mobile-filter-toggle btn btn-secondary" onClick={() => setShowMobileFilters(true)}>
          <FiSliders /> Filtres {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
        </button>

        <div className="search-layout">
          <aside className={`filters-sidebar ${showMobileFilters ? 'filters--open' : ''}`}>
            <div className="filters-header">
              <h3><FiFilter /> Filtres</h3>
              <div className="filters-actions">
                {activeFilterCount > 0 && <button className="btn-reset" onClick={resetFilters}>Réinitialiser</button>}
                <button className="mobile-close" onClick={() => setShowMobileFilters(false)}><FiX /></button>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Type de véhicule</label>
              <select value={filters.type} onChange={(event) => updateFilter('type', event.target.value)}>
                {vehicleTypes.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Pays</label>
              <select value={filters.country} onChange={(event) => updateFilter('country', event.target.value)}>
                {countries.map((country) => <option key={country} value={country}>{country}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Ville</label>
              <select value={filters.location} onChange={(event) => updateFilter('location', event.target.value)}>
                {locations.map((location) => <option key={location} value={location}>{location}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Capacité minimum</label>
              <div className="beds-selector">
                {[0, 2, 3, 4, 5, 6].map((capacity) => (
                  <button
                    key={capacity}
                    className={`bed-btn ${filters.minCapacity === capacity ? 'bed-btn--active' : ''}`}
                    onClick={() => updateFilter('minCapacity', capacity)}
                  >
                    {capacity === 0 ? 'Tous' : `${capacity}+`}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Prix max / nuit : {filters.maxPrice} TND</label>
              <input
                type="range"
                min="50"
                max="500"
                step="10"
                value={filters.maxPrice}
                onChange={(event) => updateFilter('maxPrice', Number(event.target.value))}
                className="price-range"
              />
              <div className="range-labels"><span>50 TND</span><span>500 TND</span></div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Équipements</label>
              <div className="checkbox-group">
                {[
                  { key: 'climatisation', label: 'Climatisation' },
                  { key: 'cuisine', label: 'Cuisine' },
                  { key: 'douche', label: 'Douche' },
                ].map(({ key, label }) => (
                  <label key={key} className="checkbox-item">
                    <input type="checkbox" checked={filters[key]} onChange={(event) => updateFilter(key, event.target.checked)} />
                    <span className="checkbox-custom" />{label}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          <main className="search-results">
            <div className="map-toggle-bar">
              <button className={`map-toggle-btn ${showMap ? 'active' : ''}`} onClick={() => setShowMap((visible) => !visible)}>
                <FiMap /> {showMap ? 'Masquer la carte' : 'Afficher la carte'}
              </button>
            </div>

            {showMap && mapCaravans.length > 0 && (
              <div className="search-map animate-fade-in">
                <MapContainer center={mapCenter} zoom={5} style={{ height: '100%', width: '100%', borderRadius: '8px' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                  {mapCaravans.map((caravan) => (
                    <Marker key={caravan.id} position={[caravan.coords.lat, caravan.coords.lng]}>
                      <Popup>
                        <strong>{caravan.titre_annonce}</strong><br />
                        {caravan.type}<br />
                        {caravan.ville}, {caravan.pays}<br />
                        <b>{caravan.prix_par_jour} TND/nuit</b>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )}

            {loading ? (
              <div className="no-results"><h3>Chargement...</h3></div>
            ) : filteredCaravans.length > 0 ? (
              <div className="results-grid">
                {filteredCaravans.map((caravan, index) => (
                  <CaravanCard key={caravan.id} caravan={caravan} index={index} />
                ))}
              </div>
            ) : (
              <div className="no-results">
                <h3>Aucune caravane trouvée</h3>
                <p>Essayez de modifier le type, la ville ou le prix maximum.</p>
                <button className="btn btn-secondary" onClick={resetFilters}>Réinitialiser les filtres</button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

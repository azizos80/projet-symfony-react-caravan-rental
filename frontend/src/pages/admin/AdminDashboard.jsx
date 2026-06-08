import { useState, useEffect } from 'react';
import { FiUsers, FiTruck, FiCalendar, FiDollarSign, FiPlus, FiEdit2, FiTrash2, FiX, FiMapPin, FiTool, FiActivity } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { adminAPI } from '../../services/api';
import { maintenanceTypes, mockCaravans } from '../../data/mockData';
import './AdminDashboard.css';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Mouka map marker (Gold)
const customMarkerHtml = `<div style="background:linear-gradient(135deg, #D4A574, #8B5A2B); width:24px; height:24px; border-radius:50%; border:2px solid white; box-shadow:0 2px 4px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:12px;">🏕️</div>`;
const moukaIcon = L.divIcon({ html: customMarkerHtml, className: 'custom-leaflet-marker', iconSize: [24, 24], iconAnchor: [12, 12] });

const tabs = [
  { id:'stats', label:'Tableau de bord', icon:<FiActivity/> },
  { id:'caravans', label:'Flotte', icon:<FiTruck/> },
  { id:'maintenance', label:'Maintenance', icon:<FiTool/> },
  { id:'gps', label:'Suivi GPS', icon:<FiMapPin/> },
  { id:'revenue', label:'Bénéfices', icon:<FiDollarSign/> },
  { id:'bookings', label:'Réservations', icon:<FiCalendar/> },
  { id:'users', label:'Utilisateurs', icon:<FiUsers/> },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('stats');
  const [showModal, setShowModal] = useState(false);
  const [showMaintModal, setShowMaintModal] = useState(false);

  const [data, setData] = useState({
    stats: { total_caravans: 0, active_bookings: 0, total_users: 0, site_gains: 0 },
    caravans: [],
    reservations: [],
    users: [],
    maintenance: [],
    gps: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [stats, caravans, reservations, users, maintenance] = await Promise.all([
          adminAPI.getStats(),
          adminAPI.getCaravans(),
          adminAPI.getReservations(),
          adminAPI.getUsers(),
          adminAPI.getMaintenance()
        ]);
        setData({ stats, caravans, reservations, users, maintenance, gps: [] });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeTab]); // Refetch on tab change or once

  const stats = [
    { label:'Total Caravanes', value:data.stats.total_caravans, icon:<FiTruck/>, color:'sand' },
    { label:'Réservations Actives', value:data.stats.active_bookings, icon:<FiCalendar/>, color:'blue' },
    { label:'Utilisateurs', value:data.stats.total_users, icon:<FiUsers/>, color:'teal' },
    { label:'Gains Site (Commissions)', value:`${data.stats.site_gains} TND`, icon:<FiDollarSign/>, color:'green' },
  ];

  const statusMap = {
    en_attente:{ label:'En attente', cls:'badge-warning' },
    confirmee:{ label:'Confirmée', cls:'badge-success' },
    annulee:{ label:'Annulée', cls:'badge-error' },
    terminee:{ label:'Terminée', cls:'badge-info' }
  };

  const caravanStatusMap = {
    disponible:{ label:'Disponible', color:'green' },
    en_maintenance:{ label:'En Maintenance', color:'orange' },
    archive:{ label:'Archivé', color:'red' }
  };

  if (loading) {
    return <div className="admin-page"><div className="admin-main" style={{display:'flex', alignItems:'center', justifyContent:'center'}}><h2>Chargement...</h2></div></div>;
  }

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h3>🏕️ Mouka Travel</h3>
          <span>Admin Panel</span>
        </div>
        <nav className="sidebar-nav">
          {tabs.map(t => (
            <button key={t.id} className={`sidebar-link ${activeTab===t.id?'sidebar-link--active':''}`} onClick={()=>setActiveTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        <div className="admin-header">
          <h1>{tabs.find(t=>t.id===activeTab)?.label}</h1>
          {activeTab==='caravans' && <button className="btn btn-primary" onClick={()=>setShowModal(true)}><FiPlus/> Ajouter Caravane</button>}
          {activeTab==='maintenance' && <button className="btn btn-primary" onClick={()=>setShowMaintModal(true)}><FiPlus/> Nouvelle Intervention</button>}
        </div>

        {/* 1. DASHBOARD STATS */}
        {activeTab==='stats' && (
          <div className="admin-content">
            <div className="stats-grid">
              {stats.map((s,i) => (
                <div key={i} className={`stat-card stat-card--${s.color} animate-fade-in-up delay-${i+1}`}>
                  <div className="stat-card-icon">{s.icon}</div>
                  <div className="stat-card-value">{s.value}</div>
                  <div className="stat-card-label">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="admin-grid-2">
              <div className="admin-card">
                <h3>Carte en Temps Réel (Allocations)</h3>
                <div style={{height:'300px', borderRadius:'12px', overflow:'hidden'}}>
                  <MapContainer center={[34.0, 9.0]} zoom={5} style={{height:'100%', width:'100%'}}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {data.gps.map(gps => {
                      const car = data.caravans.find(c => c.id === gps.caravane_id);
                      return car ? (
                        <Marker key={gps.caravane_id} position={[gps.latitude_actuelle, gps.longitude_actuelle]} icon={moukaIcon}>
                          <Popup><strong>{car.titre_annonce}</strong><br/>{car.ville}<br/>Vitesse: {gps.derniere_vitesse_enregistree} km/h</Popup>
                        </Marker>
                      ) : null;
                    })}
                  </MapContainer>
                </div>
              </div>
              <div className="admin-card">
                <h3>Dernières réservations</h3>
                <div className="mini-table">
                  {data.reservations.slice(0,4).map(b => {
                    const car = data.caravans.find(c => c.id === b.caravane_id);
                    return (
                      <div key={b.id} className="mini-row">
                        <span>{car?.titre_annonce}</span>
                        <span className={`badge ${statusMap[b.status].cls}`}>{statusMap[b.status].label}</span>
                        <span className="mini-price">{b.prix_total} TND</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. FLEET MANAGEMENT */}
        {activeTab==='caravans' && (
          <div className="admin-content">
            <div className="admin-card">
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead><tr><th>Image</th><th>Titre</th><th>Type</th><th>Lieu</th><th>Prix/j</th><th>Statut</th><th>Actions</th></tr></thead>
                  <tbody>
                    {data.caravans.map(c => (
                      <tr key={c.id}>
                        <td><img src={c.photo_principale} alt={c.titre_annonce} className="table-img"/></td>
                        <td><strong>{c.titre_annonce}</strong></td>
                        <td>{c.type}</td>
                        <td>{c.ville}, {c.pays}</td>
                        <td>{c.prix_par_jour} TND</td>
                        <td>
                          <span className={`status-indicator status-${caravanStatusMap[c.status].color}`}>
                            {caravanStatusMap[c.status].label}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button className="action-btn action-edit"><FiEdit2/></button>
                            <button className="action-btn action-delete"><FiTrash2/></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. MAINTENANCE MODULE */}
        {activeTab==='maintenance' && (
          <div className="admin-content">
            <div className="admin-card">
              <h3>Historique de Maintenance</h3>
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead><tr><th>Date</th><th>Caravane</th><th>Type Intervention</th><th>Coût</th><th>Commentaires</th></tr></thead>
                  <tbody>
                    {data.maintenance.map(m => {
                      const car = data.caravans.find(c => c.id === m.caravane_id);
                      return (
                        <tr key={m.id}>
                          <td>{m.date_maintenance}</td>
                          <td><strong>{car?.titre_annonce}</strong></td>
                          <td><span className="badge badge-info">{m.type_intervention}</span></td>
                          <td>{m.cout} TND</td>
                          <td>{m.commentaires}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. GPS TRACKING */}
        {activeTab==='gps' && (
          <div className="admin-content" style={{height: '70vh'}}>
            <div className="admin-card" style={{height: '100%', padding: 0, display:'flex', flexDirection:'row', overflow:'hidden'}}>
              <div style={{flex: 1, position:'relative'}}>
                <MapContainer center={[33.5, 9.0]} zoom={6} style={{height:'100%', width:'100%'}}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {/* Geofencing Example (Tunisia borders roughly) */}
                  <Circle center={[34.0, 9.5]} radius={300000} pathOptions={{color:'orange', fillColor:'orange', fillOpacity:0.1}} />
                  {data.gps.map(gps => {
                    const car = data.caravans.find(c => c.id === gps.caravane_id);
                    return car ? (
                      <Marker key={gps.caravane_id} position={[gps.latitude_actuelle, gps.longitude_actuelle]} icon={moukaIcon}>
                        <Popup>
                          <div style={{textAlign:'center'}}>
                            <strong>{car.titre_annonce}</strong><br/>
                            <span style={{fontSize:'12px', color:'#666'}}>{car.ville}</span><br/>
                            <hr style={{margin:'5px 0'}}/>
                            <span style={{color: gps.derniere_vitesse_enregistree > 80 ? 'red' : 'green'}}>
                              Vitesse: {gps.derniere_vitesse_enregistree} km/h
                            </span><br/>
                            <small>MAJ: {new Date(gps.derniere_mise_a_jour).toLocaleTimeString()}</small>
                          </div>
                        </Popup>
                      </Marker>
                    ) : null;
                  })}
                </MapContainer>
                <div className="gps-legend glass-dark">
                  <strong>Géofencing Actif</strong><br/>
                  <small>Alerte si sortie de zone</small>
                </div>
              </div>
              <div className="gps-sidebar">
                <h3>Véhicules Alloués</h3>
                {data.gps.map(gps => {
                  const car = data.caravans.find(c => c.id === gps.caravane_id);
                  return (
                    <div key={gps.caravane_id} className="gps-list-item">
                      <strong>{car?.titre_annonce}</strong>
                      <div className="gps-item-stats">
                        <span>{gps.derniere_vitesse_enregistree} km/h</span>
                        <span className={gps.derniere_vitesse_enregistree > 0 ? 'text-success' : 'text-warning'}>
                          {gps.derniere_vitesse_enregistree > 0 ? 'En mouvement' : 'À l\'arrêt'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 5. REVENUE & REPORTS */}
        {activeTab==='revenue' && (
          <div className="admin-content">
            <div className="admin-grid-2">
              <div className="admin-card">
                <h3>Bénéfices du Site (Commissions)</h3>
                <div style={{height: 300}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.reservations.map(r => ({ date_transaction: r.date_debut, gain_net_site: r.prix_total * 0.15 }))}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5E0" />
                      <XAxis dataKey="date_transaction" axisLine={false} tickLine={false} tick={{fill:'#78716C', fontSize:12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill:'#78716C', fontSize:12}} />
                      <Tooltip cursor={{fill: 'rgba(212,165,116,0.1)'}} contentStyle={{borderRadius:'8px', border:'none', boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}} />
                      <Bar dataKey="gain_net_site" name="Commission Site" fill="#D4A574" radius={[4,4,0,0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="admin-card">
                <h3>Résumé des Revenus</h3>
                <div className="revenue-summary">
                  <div className="rev-box">
                    <span className="rev-label">Total Réservations</span>
                    <span className="rev-value">{data.reservations.reduce((a,r)=>a+r.prix_total,0)} TND</span>
                  </div>
                  <div className="rev-box rev-highlight">
                    <span className="rev-label">Gains Nets (15%)</span>
                    <span className="rev-value">{data.stats.site_gains} TND</span>
                  </div>
                  <div className="rev-box">
                    <span className="rev-label">À reverser aux proprios</span>
                    <span className="rev-value">{data.reservations.reduce((a,r)=>a+r.prix_total,0) * 0.85} TND</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="admin-card" style={{marginTop:'var(--space-6)'}}>
              <h3>Tableau Détaillé des Gains</h3>
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead><tr><th>Date</th><th>Réservation ID</th><th>Montant Total</th><th>Commission Site</th><th>Gain Propriétaire</th></tr></thead>
                  <tbody>
                    {data.reservations.map(r => (
                      <tr key={r.id}>
                        <td>{r.date_debut}</td>
                        <td>#{r.id}</td>
                        <td>{r.prix_total} TND</td>
                        <td style={{color:'var(--sand-700)', fontWeight:'bold'}}>+{(r.prix_total * 0.15).toFixed(2)} TND</td>
                        <td>{(r.prix_total * 0.85).toFixed(2)} TND</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 6. BOOKINGS */}
        {activeTab==='bookings' && (
          <div className="admin-content">
            <div className="admin-card">
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead><tr><th>ID</th><th>Client</th><th>Caravane</th><th>Dates</th><th>Total</th><th>Statut</th></tr></thead>
                  <tbody>
                    {data.reservations.map(b => {
                      return (
                        <tr key={b.id}>
                          <td>#{b.id}</td>
                          <td>{b.client_name}</td>
                          <td><strong>{b.caravane_titre}</strong></td>
                          <td>{b.date_debut} → {b.date_fin}</td>
                          <td>{b.prix_total} TND</td>
                          <td><span className={`badge ${statusMap[b.status]?.cls || 'badge-info'}`}>{statusMap[b.status]?.label || b.status}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 7. USERS */}
        {activeTab==='users' && (
          <div className="admin-content">
            <div className="admin-card">
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead><tr><th>Nom Complet</th><th>Email</th><th>Téléphone</th><th>Rôle</th><th>Inscrit le</th></tr></thead>
                  <tbody>
                    {data.users.map(u => (
                      <tr key={u.id}>
                        <td><strong>{u.nom_complet}</strong></td>
                        <td>{u.email}</td>
                        <td>{u.telephone}</td>
                        <td>
                          <span className={`badge ${u.role==='ROLE_ADMIN'?'badge-error': u.role==='ROLE_PROPRIETAIRE'?'badge-warning':'badge-info'}`}>
                            {u.role.replace('ROLE_','')}
                          </span>
                        </td>
                        <td>{u.date_inscription}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add Caravan Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal animate-scale-in" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h2>Nouvelle Caravane</h2><button className="modal-close" onClick={()=>setShowModal(false)}><FiX/></button></div>
            <form className="modal-body" onSubmit={e=>{e.preventDefault();setShowModal(false);}}>
              <div className="form-group"><label>Titre de l'annonce</label><input placeholder="Ex: Van Aménagé Luxe"/></div>
              <div className="form-row">
                <div className="form-group"><label>Prix/nuit (TND)</label><input type="number" placeholder="150"/></div>
                <div className="form-group"><label>Capacité</label><input type="number" placeholder="4"/></div>
              </div>
              <div className="form-group"><label>Type</label><select><option>Van aménagé</option><option>Grand camping-car</option><option>Cellule amovible</option></select></div>
              <div className="form-group"><label>Ville</label><input placeholder="Hammamet"/></div>
              <div className="form-group"><label>Description</label><textarea rows="3" placeholder="Description..."></textarea></div>
              <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={()=>setShowModal(false)}>Annuler</button><button type="submit" className="btn btn-primary">Ajouter</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Add Maintenance Modal */}
      {showMaintModal && (
        <div className="modal-overlay" onClick={()=>setShowMaintModal(false)}>
          <div className="modal animate-scale-in" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h2>Nouvelle Intervention</h2><button className="modal-close" onClick={()=>setShowMaintModal(false)}><FiX/></button></div>
            <form className="modal-body" onSubmit={e=>{e.preventDefault();setShowMaintModal(false);}}>
              <div className="form-group">
                <label>Caravane</label>
                <select>
                  {mockCaravans.map(c => <option key={c.id} value={c.id}>{c.titre_annonce}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Type d'intervention</label>
                <select>
                  {maintenanceTypes.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Coût (TND)</label><input type="number" placeholder="0" /></div>
              <div className="form-group"><label>Commentaires</label><textarea rows="3" placeholder="Détails de l'intervention..."></textarea></div>
              <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={()=>setShowMaintModal(false)}>Annuler</button><button type="submit" className="btn btn-primary">Enregistrer</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

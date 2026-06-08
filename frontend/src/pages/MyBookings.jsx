import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiMessageCircle, FiUser, FiSend } from 'react-icons/fi';
import { reservationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './MyBookings.css';

const statusMap = {
  en_attente: { label:'En attente', cls:'badge-warning' },
  confirmee: { label:'Confirmée', cls:'badge-success' },
  annulee: { label:'Annulée', cls:'badge-error' },
  terminee: { label:'Terminée', cls:'badge-info' }
};

const tabs = [
  { id:'reservations', label:'Mes Réservations', icon:<FiCalendar/> },
  { id:'messages', label:'Mes Messages', icon:<FiMessageCircle/> },
  { id:'profil', label:'Mon Profil', icon:<FiUser/> }
];

export default function MyBookings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('reservations');
  const [msgInput, setMsgInput] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      reservationAPI.getMyBookings().then(data => {
        setBookings(data);
        setLoading(false);
      }).catch(err => {
        console.error(err);
        setLoading(false);
      });
    }
  }, [user]);

  const conversations = []; // TODO: Implement messaging API

  return (
    <div className="bookings-page">
      <div className="bookings-hero">
        <div className="container">
          <h1>Tableau de bord</h1>
          <p>Bienvenue, {user?.nom_complet?.split(' ')[0]} 👋</p>
        </div>
      </div>

      <div className="container bookings-content">
        {/* Tabs */}
        <div className="dashboard-tabs">
          {tabs.map(t => (
            <button key={t.id} className={`dash-tab ${activeTab===t.id?'dash-tab--active':''}`}
              onClick={() => setActiveTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Reservations */}
        {activeTab === 'reservations' && (
          <>
            {bookings.length === 0 ? (
              <div className="no-bookings">
                <div className="no-bookings-icon">📋</div>
                <h3>Aucune réservation</h3>
                <p>Vous n'avez pas encore de réservation</p>
                <button className="btn btn-primary" onClick={() => navigate('/search')}>Explorer les caravanes</button>
              </div>
            ) : (
              <div className="bookings-list">
                {bookings.map((b, i) => {
                  const st = statusMap[b.status] || statusMap.en_attente;
                  return (
                    <div key={b.id} className={`booking-item card animate-fade-in-up delay-${i+1}`}>
                      <div className="booking-image">
                        <img src={b.caravane?.photo_principale} alt={b.caravane?.titre_annonce}/>
                      </div>
                      <div className="booking-details">
                        <div className="booking-top">
                          <div>
                            <h3>{b.caravane?.titre_annonce}</h3>
                            <span className="booking-loc"><FiMapPin/> {b.caravane?.ville}, {b.caravane?.pays}</span>
                          </div>
                          <span className={`badge ${st.cls}`}>{st.label}</span>
                        </div>
                        <div className="booking-dates-info">
                          <div className="booking-date"><FiCalendar/><div><small>Arrivée</small><strong>{b.date_debut}</strong></div></div>
                          <div className="booking-arrow">→</div>
                          <div className="booking-date"><FiCalendar/><div><small>Départ</small><strong>{b.date_fin}</strong></div></div>
                        </div>
                        <div className="booking-bottom">
                          <span className="booking-total">{b.prix_total} TND</span>
                          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/caravan/${b.caravane_id}`)}>Voir</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Messages */}
        {activeTab === 'messages' && (
          <div className="messages-section">
            {conversations.length === 0 ? (
              <div className="no-bookings"><div className="no-bookings-icon">💬</div><h3>Aucun message</h3></div>
            ) : (
              conversations.map(conv => {
                const otherUserId = conv.from_user_id === user?.id ? conv.to_user_id : conv.from_user_id;
                const otherUser = getUser(otherUserId);
                const reservation = mockReservations.find(r => r.id === conv.reservation_id);
                const caravane = reservation ? getCaravan(reservation.caravane_id) : null;
                return (
                  <div key={conv.id} className="message-thread card animate-fade-in-up">
                    <div className="thread-header">
                      <div className="thread-user">
                        <div className="thread-avatar">{otherUser?.nom_complet?.split(' ').map(n=>n[0]).join('')}</div>
                        <div>
                          <strong>{otherUser?.nom_complet}</strong>
                          <span>{caravane?.titre_annonce}</span>
                        </div>
                      </div>
                    </div>
                    <div className="thread-messages">
                      {conv.messages.map((msg, j) => {
                        const isMine = msg.sender_id === user?.id;
                        return (
                          <div key={j} className={`msg-bubble ${isMine ? 'msg-mine' : 'msg-other'}`}>
                            <p>{msg.text}</p>
                            <span className="msg-time">{new Date(msg.date).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="thread-input">
                      <input placeholder="Écrire un message..." value={msgInput} onChange={e => setMsgInput(e.target.value)} />
                      <button className="btn btn-primary btn-sm"><FiSend /></button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Profile */}
        {activeTab === 'profil' && (
          <div className="profile-section card animate-fade-in-up">
            <div className="profile-header">
              <div className="profile-avatar">{user?.nom_complet?.split(' ').map(n=>n[0]).join('')}</div>
              <div><h2>{user?.nom_complet}</h2><span className="badge badge-info">{user?.role?.replace('ROLE_','')}</span></div>
            </div>
            <form className="profile-form" onSubmit={e => e.preventDefault()}>
              <div className="form-group">
                <label>Nom complet</label>
                <input defaultValue={user?.nom_complet} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" defaultValue={user?.email} />
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input type="tel" defaultValue="+216 55 789 012" />
              </div>
              <button type="submit" className="btn btn-primary">Sauvegarder</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

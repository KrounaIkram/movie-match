// src/pages/Match.tsx
import React, { useEffect, useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonText,
  IonSpinner,
  IonAvatar,
  IonIcon,
  IonButtons,
  IonPopover,
  IonCard,
  IonCardContent,
  IonChip,
  IonRippleEffect,
  IonButton,
} from '@ionic/react';
import { 
  flame, 
  personCircle, 
  logOut, 
  settings,
  sparkles,
  people
} from 'ionicons/icons';
import { getAllUsers } from '../services/firestoreService';
import "./Match.css";

interface Movie {
  tmdbId: number;
  title: string;
  poster: string;
}

interface UserProfile {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  favorites?: Movie[];
  disabled?: boolean;
  photo?: string;
}

/* ============================================================
   Jaccard : % de films en commun
============================================================ */
const jaccard = (a: Movie[], b: Movie[]) => {
  const idsA = new Set(a.map(m => m.tmdbId));
  const idsB = new Set(b.map(m => m.tmdbId));
  const inter = new Set([...idsA].filter(x => idsB.has(x))).size;
  const uni = idsA.size + idsB.size - inter;
  return uni === 0 ? 0 : inter / uni;
};

/* ============================================================
   Composant Match
============================================================ */
const Match: React.FC = () => {
  const [matches, setMatches] = useState<{ user: UserProfile; score: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // === RÉCUPÉRATION UTILISATEUR ===
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      setCurrentUser(JSON.parse(stored));
    }
  }, []);

  // === CHARGEMENT MATCHS ===
  useEffect(() => {
    if (!currentUser) return;

    (async () => {
      setLoading(true);
      try {
        const users: UserProfile[] = await getAllUsers();
        const myFavs = currentUser.favorites || [];

        const res = users
          .filter(u => u.id !== currentUser.email && !u.disabled)
          .map(u => ({
            user: u,
            score: jaccard(myFavs, u.favorites || []),
          }))
          .filter(x => x.score >= 0.75)
          .sort((a, b) => b.score - a.score);

        setMatches(res);
      } catch (err) {
        console.error('Erreur matching:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [currentUser]);

  // === DÉCONNEXION ===
  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar className="toolbar-gradient">
            <IonTitle className="title-glow">
              <IonIcon icon={flame} /> Matching
            </IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="match-bg">
          <div className="loading-center">
            <IonSpinner name="crescent" className="match-spinner" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="toolbar-gradient">
          <IonTitle className="title-glow">
            <IonIcon icon={flame} /> Matching
          </IonTitle>

          {/* === MENU PROFIL === */}
          <IonButtons slot="end">
            <IonButton id="profile-trigger" className="profile-btn">
              <IonAvatar className="profile-avatar">
                <img
                  src={currentUser?.photo || `https://ui-avatars.com/api/?name=${currentUser?.firstName}+${currentUser?.lastName}&background=ff6b6b&color=fff`}
                  alt="Profil"
                />
              </IonAvatar>
            </IonButton>
          </IonButtons>

          <IonPopover trigger="profile-trigger" dismissOnSelect={true} side="bottom" alignment="end">
            <IonContent className="popover-content">
              <IonList lines="none" className="profile-menu">
                <IonItem button onClick={() => window.location.href = '/profile'} className="menu-item">
                  <IonIcon icon={personCircle} slot="start" color="primary" />
                  <IonLabel>Mon Profil</IonLabel>
                </IonItem>
                <IonItem button onClick={() => window.location.href = '/settings'} className="menu-item">
                  <IonIcon icon={settings} slot="start" color="medium" />
                  <IonLabel>Paramètres</IonLabel>
                </IonItem>
                <IonItem button onClick={handleLogout} className="menu-item logout-item">
                  <IonIcon icon={logOut} slot="start" color="danger" />
                  <IonLabel color="danger">Déconnexion</IonLabel>
                </IonItem>
              </IonList>
            </IonContent>
          </IonPopover>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="match-bg">
        <div className="match-container">

          {/* === HERO === */}
          <div className="hero-section">
            <div className="hero-content">
              <h1 className="hero-title">
                Vos <span className="highlight">âmes cinéphiles</span>
              </h1>
              <p className="hero-subtitle">
                {matches.length} match{matches.length > 1 ? 's' : ''} à ≥75% de compatibilité
              </p>
            </div>
            <IonIcon icon={people} className="hero-icon" />
          </div>

          {/* === LISTE === */}
          {matches.length === 0 ? (
            <div className="empty-state">
              <IonIcon icon={flame} className="empty-flame" />
              <IonText color="medium">
                <h3>Aucun match trouvé</h3>
                <p>Ajoutez plus de favoris pour augmenter vos chances !</p>
              </IonText>
              <IonButton fill="outline" onClick={() => window.location.href = '/home'}>
                Découvrir
              </IonButton>
            </div>
          ) : (
            <IonList className="matches-list">
              {matches.map((m, index) => (
                <IonCard 
                  key={m.user.id} 
                  className={`match-card ${index % 2 === 0 ? 'slide-left' : 'slide-right'}`}
                >
                  <IonCardContent className="match-content ion-activatable">
                    <IonRippleEffect />
                    <div className="match-header">
                      <IonAvatar className="match-avatar">
                        <img 
                          src={m.user.photo || `https://ui-avatars.com/api/?name=${m.user.firstName}+${m.user.lastName}&background=667eea&color=fff`} 
                          alt={m.user.firstName}
                        />
                      </IonAvatar>
                      <div className="match-info">
                        <h2 className="match-name">
                          {m.user.firstName} {m.user.lastName}
                        </h2>
                        <p className="match-email">{m.user.email}</p>
                      </div>
                      <IonChip 
                        className="score-chip"
                        color={m.score >= 0.9 ? 'danger' : m.score >= 0.8 ? 'warning' : 'tertiary'}
                      >
                        <IonIcon icon={flame} />
                        <IonLabel>{Math.round(m.score * 100)}%</IonLabel>
                      </IonChip>
                    </div>
                  </IonCardContent>
                </IonCard>
              ))}
            </IonList>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Match;
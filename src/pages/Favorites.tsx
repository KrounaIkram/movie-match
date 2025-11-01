// src/pages/Favorites.tsx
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
  IonButton,
  IonText,
  IonImg,
  IonThumbnail,
  IonSpinner,
  IonAvatar,
  IonIcon,
  IonButtons,
  IonPopover,
  IonRippleEffect,
} from '@ionic/react';
import { 
  heart, 
  heartOutline, 
  personCircle, 
  logOut, 
  settings,
  sparkles,
  film
} from 'ionicons/icons';
import { getDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import "./Favorites.css";

interface Movie {
  tmdbId: number;
  title: string;
  poster: string;
  overview?: string;
}

const Favorites: React.FC = () => {
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // === RÉCUPÉRATION UTILISATEUR ===
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const u = JSON.parse(stored);
      setUser(u);
      loadFavorites(u.email);
    } else {
      setLoading(false);
    }
  }, []);

  // === CHARGEMENT FAVORIS ===
  const loadFavorites = async (email: string) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', email));
      if (userDoc.exists()) {
        const data = userDoc.data();
        const favs: Movie[] = data.favorites || [];
        setFavorites(favs);
      }
    } catch (err) {
      console.error('Erreur chargement favoris:', err);
    } finally {
      setLoading(false);
    }
  };

  // === SUPPRESSION FAVORI ===
  const removeFavorite = async (tmdbId: number) => {
    if (!user) return;

    try {
      const userRef = doc(db, 'users', user.email);
      const updatedFavorites = favorites.filter(m => m.tmdbId !== tmdbId);
      
      await updateDoc(userRef, {
        favorites: updatedFavorites
      });

      setFavorites(updatedFavorites);
    } catch (err) {
      console.error('Erreur suppression:', err);
      alert('Erreur lors de la suppression');
    }
  };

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
              <IonIcon icon={sparkles} /> Mes Favoris
            </IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="favorites-bg">
          <div className="loading-center">
            <IonSpinner name="crescent" className="fav-spinner" />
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
            <IonIcon icon={heart} /> Mes Favoris
          </IonTitle>

          {/* === MENU PROFIL === */}
          <IonButtons slot="end">
            <IonButton id="profile-trigger" className="profile-btn">
              <IonAvatar className="profile-avatar">
                <img
                  src={user?.photo || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=ff6b6b&color=fff`}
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

      <IonContent fullscreen className="favorites-bg">
        <div className="favorites-container">

          {/* === HERO === */}
          <div className="hero-section">
            <div className="hero-content">
              <h1 className="hero-title">
                Coups de cœur de <span className="user-name">{user?.firstName}</span>
              </h1>
              <p className="hero-subtitle">
                {favorites.length} film{favorites.length > 1 ? 's' : ''} dans votre liste
              </p>
            </div>
            <IonIcon icon={film} className="hero-icon" />
          </div>

          {/* === LISTE === */}
          {favorites.length === 0 ? (
            <div className="empty-state">
              <IonIcon icon={heartOutline} className="empty-icon" />
              <IonText color="medium">
                <h3>Aucun favori</h3>
                <p>Parcourez les films et ajoutez vos préférés !</p>
              </IonText>
              <IonButton fill="outline" onClick={() => window.location.href = '/home'}>
                Découvrir
              </IonButton>
            </div>
          ) : (
            <IonList className="favorites-list">
              {favorites.map((movie, index) => (
                <IonItem 
                  key={movie.tmdbId} 
                  className={`fav-item ${index % 2 === 0 ? 'slide-left' : 'slide-right'}`}
                  lines="none"
                >
                  <IonThumbnail slot="start" className="fav-thumbnail">
                    <IonImg
                      src={`https://image.tmdb.org/t/p/w92${movie.poster}`}
                      alt={movie.title}
                      className="fav-poster"
                    />
                  </IonThumbnail>

                  <IonLabel className="fav-label">
                    <h2 className="fav-title">{movie.title}</h2>
                    {movie.overview && (
                      <p className="fav-overview">
                        {movie.overview.substring(0, 100)}...
                      </p>
                    )}
                  </IonLabel>

                  <IonButton
                    color="danger"
                    size="small"
                    className="remove-btn ion-activatable"
                    onClick={() => removeFavorite(movie.tmdbId)}
                  >
                    <IonRippleEffect />
                    <IonIcon icon={heartOutline} slot="icon-only" />
                  </IonButton>
                </IonItem>
              ))}
            </IonList>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Favorites;
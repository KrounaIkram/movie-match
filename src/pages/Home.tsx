// src/pages/Home.tsx
import React, { useEffect, useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonGrid,
  IonRow,
  IonCol,
  IonFab,
  IonFabButton,
  IonIcon,
  useIonRouter,
  IonChip,
  useIonToast,
  IonAvatar,
  IonPopover,
  IonList,
  IonItem,
  IonLabel,
  IonButtons,
  IonButton,
  IonRippleEffect,
} from '@ionic/react';
import { 
  heart, 
  flame, 
  personCircle, 
  logOut, 
  sparkles,
  settings,
  home as homeIcon
} from 'ionicons/icons';
import { popularMovies, searchMovies } from '../services/tmdb';
import { MovieCard } from '../components/MovieCard';
import { addToFavorites, removeFromFavorites, isFavorite } from '../services/firestoreService';
import { getAllUsers } from '../services/firestoreService';
import { useAuth } from '../auth/AuthContext';
import "./Home.css";

const Home: React.FC = () => {
  const { user, logout } = useAuth();
  const router = useIonRouter();
  const [present] = useIonToast();

  const [movies, setMovies] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [matchCount, setMatchCount] = useState(0);

  // === RÉCUPÉRATION UTILISATEUR ===
  useEffect(() => {
    if (user) {
      loadFavorites(user.email);
    }
  }, [user]);

  const loadFavorites = async (email: string) => {
    try {
      const favs = await isFavorite.getAll(email);
      setFavorites(new Set(favs || []));
    } catch (err) {
      console.error('Erreur favoris:', err);
    }
  };

  // === CHARGEMENT FILMS POPULAIRES ===
  useEffect(() => {
    (async () => {
      try {
        const res = await popularMovies();
        setMovies(res.results || []);
      } catch (err) {
        console.error('Erreur films:', err);
      }
    })();
  }, []);

  // === RECHERCHE ===
  const handleSearch = async (ev: any) => {
    const s = ev.detail.value || '';
    setQuery(s);
    if (!s.trim()) {
      const res = await popularMovies();
      setMovies(res.results || []);
      return;
    }
    try {
      const res = await searchMovies(s);
      setMovies(res.results || []);
    } catch (err) {
      console.error('Erreur recherche:', err);
    }
  };

  // === FAVORIS ===
  const toggleFavorite = async (movie: any) => {
    if (!user) {
      present({ message: 'Veuillez vous connecter.', color: 'warning', duration: 2000 });
      return;
    }

    const movieId = movie.id;
    try {
      if (favorites.has(movieId)) {
        await removeFromFavorites(user.email, movieId);
        setFavorites(prev => {
          const next = new Set(prev);
          next.delete(movieId);
          return next;
        });
      } else {
        await addToFavorites(user.email, {
          tmdbId: movieId,
          title: movie.title,
          poster: movie.poster_path,
          overview: movie.overview || '',
        });
        setFavorites(prev => new Set(prev).add(movieId));
      }
    } catch (err) {
      present({ message: 'Erreur favoris.', color: 'danger', duration: 2000 });
    }
  };

  const goTo = (path: string) => router.push(path, 'forward');

  // === CALCUL NOMBRE DE MATCHS ===
  useEffect(() => {
    if (!user?.email || favorites.size === 0) {
      setMatchCount(0);
      return;
    }

    const calculateMatches = async () => {
      try {
        const allUsers = await getAllUsers();
        const myFavs = Array.from(favorites);

        let count = 0;
        for (const u of allUsers) {
          if (u.id === user.email) continue;
          const theirFavs = await isFavorite.getAll(u.id);
          const intersection = myFavs.filter(id => theirFavs.includes(id));
          const union = new Set([...myFavs, ...theirFavs]).size;
          if (union > 0 && intersection.length / union >= 0.75) {
            count++;
          }
        }
        setMatchCount(count);
      } catch (err) {
        console.error('Erreur calcul matchs:', err);
      }
    };

    calculateMatches();
  }, [user, favorites]);

  // === CLIC SUR MATCHING ===
  const goToMatching = () => {
    if (favorites.size === 0) {
      present({
        message: 'Ajoutez des films à vos favoris pour voir les matchs !',
        color: 'warning',
        duration: 3000,
        position: 'top',
        icon: flame,
      });
      return;
    }
    goTo('/match');
  };

  // === DÉCONNEXION ===
  const handleLogout = () => {
    logout();
    router.push('/login', 'root');
    present({
      message: 'Déconnecté avec succès',
      color: 'success',
      duration: 2000,
      icon: logOut,
    });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="toolbar-gradient">
          <IonTitle className="title-glow">
            <IonIcon icon={sparkles} /> MovieMatch
          </IonTitle>

          {/* === MENU PROFIL === */}
          <IonButtons slot="end">
            <IonButton id="profile-trigger" className="profile-btn">
              <IonAvatar className="profile-avatar">
                <img 
                  src={user?.photo || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=667eea&color=fff`} 
                  alt="Profil" 
                />
              </IonAvatar>
            </IonButton>
          </IonButtons>

          {/* === POPOVER MENU === */}
          <IonPopover 
            trigger="profile-trigger" 
            dismissOnSelect={true}
            side="bottom"
            alignment="end"
          >
            <IonContent className="popover-content">
              <IonList lines="none" className="profile-menu">
                <IonItem 
                  button 
                  onClick={() => goTo('/profile')} 
                  className="menu-item"
                  detail={false}
                >
                  <IonIcon icon={personCircle} slot="start" color="primary" />
                  <IonLabel>Mon Profil</IonLabel>
                </IonItem>
                <IonItem 
                  button 
                  onClick={() => goTo('/settings')} 
                  className="menu-item"
                  detail={false}
                >
                  <IonIcon icon={settings} slot="start" color="medium" />
                  <IonLabel>Paramètres</IonLabel>
                </IonItem>
                <IonItem 
                  button 
                  onClick={handleLogout} 
                  className="menu-item logout-item"
                  detail={false}
                >
                  <IonIcon icon={logOut} slot="start" color="danger" />
                  <IonLabel color="danger">Déconnexion</IonLabel>
                </IonItem>
              </IonList>
            </IonContent>
          </IonPopover>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="home-bg">
        <div className="home-container">

          {/* === HERO SECTION === */}
          <div className="hero-section">
            <div className="hero-content">
              <h1 className="hero-title">
                Bonjour, <span className="user-name">{user?.firstName}</span>
              </h1>
              <p className="hero-subtitle">Trouvez votre âme cinéphile</p>
            </div>
            <IonChip className="match-chip" onClick={goToMatching}>
              <IonIcon icon={flame} />
              <IonLabel>{matchCount} Match{matchCount > 1 ? 's' : ''}</IonLabel>
            </IonChip>
          </div>

          {/* === BARRE DE RECHERCHE === */}
          <IonSearchbar
            value={query}
            onIonInput={handleSearch}
            placeholder="Rechercher un film..."
            debounce={500}
            className="searchbar-glow"
            showCancelButton="focus"
          />

          {/* === GRILLE DE FILMS === */}
          <IonGrid className="movies-grid">
            <IonRow>
              {movies.map((m, index) => (
                <IonCol size="6" sizeSm="4" sizeMd="3" key={m.id}>
                  <div className={`movie-wrapper ${index % 2 === 0 ? 'slide-left' : 'slide-right'}`}>
                    <MovieCard
                      movie={m}
                      isFavorite={favorites.has(m.id)}
                      onFavorite={() => toggleFavorite(m)}
                    />
                  </div>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>

          {/* === BOUTONS FLOTTANTS === */}
          <IonFab vertical="bottom" horizontal="end" slot="fixed" className="fab-stack">
            <IonFabButton 
              color="danger" 
              onClick={() => goTo('/favorites')} 
              className="fab-heart ion-activatable"
            >
              <IonRippleEffect />
              <IonIcon icon={heart} />
            </IonFabButton>

            <IonFabButton 
              color="tertiary" 
              onClick={goToMatching}
              className="fab-flame ion-activatable"
              style={{ marginBottom: '70px' }}
            >
              <IonRippleEffect />
              <IonIcon icon={flame} />
              {matchCount > 0 && (
                <IonChip className="match-badge">
                  {matchCount}
                </IonChip>
              )}
            </IonFabButton>
          </IonFab>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
// src/pages/Admin.tsx
import React, { useEffect, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonToggle, IonButton,
  IonInput, IonImg, IonSpinner, useIonToast,
  IonIcon, IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonButtons, IonAvatar, IonPopover, IonRippleEffect,
  IonChip, IonSearchbar, IonBadge
} from '@ionic/react';
import { 
  add, search, logOut, personCircle, settings, 
  sparkles, people, film, checkmarkCircle, closeCircle
} from 'ionicons/icons';
import { collection, getDocs, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../auth/AuthContext';
import { searchMovies } from '../services/tmdb';
import { useIonRouter } from '@ionic/react';
import "./Admin.css";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  disabled: boolean;
  photo?: string;
}

const Admin: React.FC = () => {
  const { user, logout } = useAuth();
  const router = useIonRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddMovie, setShowAddMovie] = useState(false);
  const [movieQuery, setMovieQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [present] = useIonToast();

  const isAdmin = user?.role === 'admin' || user?.email === 'admin@example.com';

  useEffect(() => {
    if (!isAdmin) {
      router.push('/home', 'root');
      return;
    }
    loadUsers();
  }, [isAdmin]);

  const loadUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      const userList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as User));
      setUsers(userList.filter(u => u.email !== user?.email));
    } catch (err) {
      present({ message: 'Erreur chargement utilisateurs', color: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  const toggleUser = async (userId: string, disabled: boolean) => {
    try {
      await updateDoc(doc(db, 'users', userId), { disabled: !disabled });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, disabled: !disabled } : u));
      present({ 
        message: `Utilisateur ${disabled ? 'activé' : 'désactivé'}`, 
        color: 'success',
        icon: disabled ? checkmarkCircle : closeCircle
      });
    } catch (err) {
      present({ message: 'Erreur mise à jour', color: 'danger' });
    }
  };

  const searchTMDB = async () => {
    if (!movieQuery.trim()) return;
    try {
      const res = await searchMovies(movieQuery);
      setSearchResults(res.results.slice(0, 6));
    } catch (err) {
      present({ message: 'Erreur recherche TMDB', color: 'danger' });
    }
  };

  const addMovieToDB = async (movie: any) => {
    try {
      const movieRef = doc(db, 'movies', movie.id.toString());
      await setDoc(movieRef, {
        tmdbId: movie.id,
        title: movie.title,
        poster: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
        overview: movie.overview,
        addedBy: user?.email,
        addedAt: serverTimestamp()
      }, { merge: true });
      present({ 
        message: `"${movie.title}" ajouté !`, 
        color: 'success',
        icon: film
      });
      setSearchResults([]);
      setMovieQuery('');
    } catch (err) {
      present({ message: 'Erreur ajout film', color: 'danger' });
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login', 'root');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="toolbar-gradient">
          <IonTitle className="title-glow">
            <IonIcon icon={sparkles} /> Dashboard Admin
          </IonTitle>

          {/* === MENU PROFIL === */}
          <IonButtons slot="end">
            <IonButton id="profile-trigger" className="profile-btn">
              <IonAvatar className="profile-avatar">
                <img
                  src={user?.photo || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=667eea&color=fff`}
                  alt="Admin"
                />
              </IonAvatar>
            </IonButton>
          </IonButtons>

          <IonPopover trigger="profile-trigger" dismissOnSelect={true} side="bottom" alignment="end">
            <IonContent className="popover-content">
              <IonList lines="none" className="profile-menu">
                <IonItem button onClick={() => router.push('/profile')} className="menu-item">
                  <IonIcon icon={personCircle} slot="start" color="primary" />
                  <IonLabel>Mon Profil</IonLabel>
                </IonItem>
                <IonItem button onClick={() => router.push('/settings')} className="menu-item">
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

      <IonContent fullscreen className="admin-bg">
        <div className="admin-container">

          {/* === HERO CARD === */}
          <IonCard className="welcome-card">
            <IonCardHeader>
              <IonCardTitle className="welcome-title">
                <IonIcon icon={sparkles} /> Bienvenue, {user?.firstName}
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <p className="welcome-text">
                Gérez les utilisateurs et enrichissez la base de films.
              </p>
              <div className="stats-row">
                <IonChip color="primary">
                  <IonIcon icon={people} />
                  <IonLabel>{users.length} utilisateurs</IonLabel>
                </IonChip>
                <IonChip color="success">
                  <IonIcon icon={checkmarkCircle} />
                  <IonLabel>{users.filter(u => !u.disabled).length} actifs</IonLabel>
                </IonChip>
              </div>
            </IonCardContent>
          </IonCard>

          {/* === UTILISATEURS === */}
          <div className="section-header">
            <h2 className="section-title">
              <IonIcon icon={people} /> Gérer les utilisateurs
            </h2>
          </div>

          {loading ? (
            <div className="loading-center">
              <IonSpinner name="crescent" className="admin-spinner" />
            </div>
          ) : (
            <IonList className="users-list">
              {users.map((u, index) => (
                <IonCard 
                  key={u.id} 
                  className={`user-card ${index % 2 === 0 ? 'slide-left' : 'slide-right'}`}
                >
                  <IonCardContent className="user-content ion-activatable">
                    <IonRippleEffect />
                    <div className="user-info">
                      <IonAvatar className="user-avatar">
                        <img 
                          src={u.photo || `https://ui-avatars.com/api/?name=${u.firstName}+${u.lastName}&background=667eea&color=fff`} 
                          alt={u.firstName}
                        />
                      </IonAvatar>
                      <div className="user-details">
                        <h3 className="user-name">{u.firstName} {u.lastName}</h3>
                        <p className="user-email">{u.email}</p>
                      </div>
                    </div>
                    <IonToggle
                      checked={!u.disabled}
                      onIonChange={() => toggleUser(u.id, u.disabled)}
                      className="status-toggle"
                    />
                  </IonCardContent>
                </IonCard>
              ))}
            </IonList>
          )}

          {/* === AJOUTER FILM === */}
          <div className="section-header">
            <h2 className="section-title">
              <IonIcon icon={film} /> Ajouter un film
            </h2>
            <IonButton 
              fill="outline" 
              size="small" 
              onClick={() => setShowAddMovie(!showAddMovie)}
              className="toggle-btn"
            >
              <IonIcon icon={showAddMovie ? closeCircle : add} slot="icon-only" />
            </IonButton>
          </div>

          {showAddMovie && (
            <IonCard className="add-movie-card">
              <IonCardHeader>
                <IonCardTitle>Rechercher sur TMDB</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonSearchbar
                  value={movieQuery}
                  onIonInput={e => setMovieQuery(e.detail.value!)}
                  placeholder="Ex: Inception, Avatar..."
                  debounce={500}
                  className="tmdb-search"
                  showCancelButton="focus"
                  onIonClear={() => setSearchResults([])}
                />
                <IonButton 
                  expand="block" 
                  onClick={searchTMDB}
                  disabled={!movieQuery.trim()}
                  className="search-btn"
                >
                  <IonIcon icon={search} slot="start" />
                  Rechercher
                </IonButton>

                <div className="results-grid">
                  {searchResults.map(movie => (
                    <IonCard 
                      key={movie.id} 
                      button 
                      onClick={() => addMovieToDB(movie)}
                      className="movie-result ion-activatable"
                    >
                      <IonRippleEffect />
                      <div className="movie-poster">
                        {movie.poster_path ? (
                          <IonImg 
                            src={`https://image.tmdb.org/t/p/w154${movie.poster_path}`}
                            alt={movie.title}
                          />
                        ) : (
                          <div className="no-poster">
                            <IonIcon icon={film} />
                          </div>
                        )}
                      </div>
                      <div className="movie-info">
                        <h3 className="movie-title">{movie.title}</h3>
                        <p className="movie-year">
                          {movie.release_date?.split('-')[0] || 'N/A'}
                        </p>
                      </div>
                      <IonBadge color="success" className="add-badge">
                        <IonIcon icon={add} />
                      </IonBadge>
                    </IonCard>
                  ))}
                </div>
              </IonCardContent>
            </IonCard>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Admin;
// src/pages/Movies.tsx
import React, { useEffect, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonGrid, IonRow, IonCol, IonCard, IonCardContent,
  IonCardHeader, IonCardTitle, IonImg, IonText,
  IonSpinner, IonChip, IonIcon, useIonToast,
  IonLabel
} from '@ionic/react';
import { star, person } from 'ionicons/icons';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import './Movies.css';

interface Movie {
  id: string;
  tmdbId: number;
  title: string;
  poster: string | null;
  overview: string;
  addedBy: string;
  addedAt: any;
}

const Movies: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [present] = useIonToast();

  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'movies'));
      const movieList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Movie));

      // Trie par date d'ajout (plus récent en haut)
      movieList.sort((a, b) => {
        const dateA = a.addedAt?.toDate?.() || new Date(0);
        const dateB = b.addedAt?.toDate?.() || new Date(0);
        return dateB.getTime() - dateA.getTime();
      });

      setMovies(movieList);
    } catch (err) {
      console.error('Erreur chargement films:', err);
      present({
        message: 'Impossible de charger les films',
        color: 'danger',
        duration: 3000
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar color="primary">
            <IonTitle>Films ajoutés</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <div className="loading-center">
            <IonSpinner name="crescent" />
            <p>Chargement des films...</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Films ajoutés</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="movies-content" fullscreen>
        <div className="movies-header">
          <h2>Films exclusifs</h2>
          <IonText color="medium">
            <p>Ajoutés manuellement par l'administrateur</p>
          </IonText>
        </div>

        {movies.length === 0 ? (
          <IonText color="medium">
            <p className="no-movies">Aucun film ajouté pour le moment.</p>
          </IonText>
        ) : (
          <IonGrid>
            <IonRow>
              {movies.map(movie => (
                <IonCol size="6" sizeSm="4" sizeMd="3" key={movie.id}>
                  <IonCard className="movie-card" button routerLink={`/movie/${movie.tmdbId}`}>
                    <IonImg
                      src={movie.poster || '/assets/no-poster.png'}
                      alt={movie.title}
                      className="movie-poster"
                    />
                    <IonCardHeader className="movie-header">
                      <IonCardTitle className="movie-title">
                        {movie.title}
                      </IonCardTitle>
                    </IonCardHeader>
                    <IonCardContent className="movie-content">
                      <IonText color="medium">
                        <p className="movie-overview">
                          {movie.overview?.substring(0, 100)}...
                        </p>
                      </IonText>
                      <div className="movie-footer">
                        <IonChip color="warning" className="admin-chip">
                          <IonIcon icon={person} />
                          <IonLabel>Admin</IonLabel>
                        </IonChip>
                        {movie.addedAt && (
                          <IonText color="medium" className="added-date">
                            {new Date(movie.addedAt.toDate()).toLocaleDateString()}
                          </IonText>
                        )}
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Movies;
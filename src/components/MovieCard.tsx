// src/components/MovieCard.tsx
import { IonCard, IonImg, IonCardContent, IonButton, IonIcon } from '@ionic/react';
import { heart, heartOutline } from 'ionicons/icons';

interface MovieCardProps {
  movie: any;
  isFavorite: boolean;
  onFavorite: () => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, isFavorite, onFavorite }) => {
  return (
    <IonCard>
      <IonImg
        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
        alt={movie.title}
        style={{ height: '200px', objectFit: 'cover' }}
      />
      <IonCardContent>
        <h2 style={{ fontSize: '14px', margin: '8px 0' }}>{movie.title}</h2>
        <IonButton fill="clear" onClick={onFavorite} size="small">
          <IonIcon icon={isFavorite ? heart : heartOutline} color={isFavorite ? 'danger' : 'medium'} />
        </IonButton>
      </IonCardContent>
    </IonCard>
  );
};
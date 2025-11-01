// src/pages/Profile.tsx
import React from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonAvatar,
  IonIcon,
  IonButton,
  IonButtons,
  IonPopover,
  IonList,
  IonItem,
  IonLabel,
  IonText,
  IonRippleEffect,
} from '@ionic/react';
import { 
  personCircle, 
  logOut, 
  settings, 
  camera, 
  mail, 
  create 
} from 'ionicons/icons';
import { useAuth } from '../auth/AuthContext';
import { useIonRouter } from '@ionic/react';
import "./Profile.css";

const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const router = useIonRouter();

  const handleLogout = () => {
    logout();
    router.push('/login', 'root');
  };

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    `${user?.firstName || 'U'} ${user?.lastName || 'N'}`
  )}&background=667eea&color=fff&size=128`;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="toolbar-gradient">
          <IonTitle className="title-glow">
            <IonIcon icon={personCircle} /> Profil
          </IonTitle>

          {/* === MENU PROFIL === */}
          <IonButtons slot="end">
            <IonButton id="menu-trigger" className="menu-btn">
              <IonIcon icon={settings} size="large" />
            </IonButton>
          </IonButtons>

          <IonPopover trigger="menu-trigger" dismissOnSelect={true} side="bottom" alignment="end">
            <IonContent className="popover-content">
              <IonList lines="none" className="profile-menu">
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

      <IonContent fullscreen className="profile-bg">
        <div className="profile-container">

          {/* === HERO PROFIL === */}
          <div className="hero-section">
            <div className="avatar-wrapper">
              <IonAvatar className="profile-avatar">
                <img 
                  src={user?.photo || defaultAvatar} 
                  alt="Profil"
                  className="avatar-img"
                />
              </IonAvatar>
              <IonButton 
                fill="outline" 
                size="small" 
                className="camera-btn"
                onClick={() => alert('Fonctionnalité photo en cours...')}
              >
                <IonIcon icon={camera} slot="icon-only" />
              </IonButton>
            </div>

            <div className="user-info">
              <h1 className="user-name">
                {user?.firstName} {user?.lastName}
              </h1>
              <p className="user-email">
                <IonIcon icon={mail} /> {user?.email}
              </p>
            </div>
          </div>

          {/* === CARTE INFO === */}
          <IonCard className="info-card ion-activatable">
            <IonRippleEffect />
            <IonCardContent className="info-content">
              <div className="info-row">
                <IonText color="medium">
                  <strong>Statut :</strong>
                </IonText>
                <IonText color="success">
                  {user?.disabled === false ? 'Actif' : 'Désactivé'}
                </IonText>
              </div>

              <div className="info-row">
                <IonText color="medium">
                  <strong>Rôle :</strong>
                </IonText>
                <IonText color="primary">
                  {user?.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                </IonText>
              </div>

              <div className="info-row">
                <IonText color="medium">
                  <strong>Favoris :</strong>
                </IonText>
                <IonText>
                  {user?.favorites?.length || 0} film{user?.favorites?.length !== 1 ? 's' : ''}
                </IonText>
              </div>

              <IonButton 
                expand="block" 
                className="edit-btn"
                onClick={() => alert('Édition profil en cours...')}
              >
                <IonIcon icon={create} slot="start" />
                Modifier le profil
              </IonButton>
            </IonCardContent>
          </IonCard>

          {/* === ACTIONS === */}
          <div className="action-buttons">
            <IonButton 
              fill="outline" 
              expand="block" 
              onClick={() => router.push('/favorites')}
              className="action-btn"
            >
              Voir mes favoris
            </IonButton>
            <IonButton 
              fill="outline" 
              expand="block" 
              onClick={() => router.push('/match')}
              className="action-btn"
            >
              Voir mes matchs
            </IonButton>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Profile;
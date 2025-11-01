// src/pages/Auth/Login.tsx
import React, { useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonButton,
  IonText,
  IonSpinner,
  useIonToast,
  IonIcon,
  IonRippleEffect,
  IonCard,
  IonCardContent,
} from '@ionic/react';
import { mail, lockClosed, logIn, sparkles, personCircle } from 'ionicons/icons';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import bcrypt from 'bcryptjs';
import { useIonRouter } from '@ionic/react';
import { useAuth } from '../../auth/AuthContext';
import "./Login.css";

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [present] = useIonToast();
  const router = useIonRouter();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email.trim() || !password) {
      setError('Veuillez remplir tous les champs.');
      setLoading(false);
      return;
    }

    try {
      const userDoc = await getDoc(doc(db, 'users', email.trim()));
      if (!userDoc.exists()) {
        setError('Email ou mot de passe incorrect.');
        setLoading(false);
        return;
      }

      const userData = userDoc.data();
      if (!userData.passwordHash) {
        setError('Compte mal configuré.');
        setLoading(false);
        return;
      }

      const isValid = await bcrypt.compare(password, userData.passwordHash);
      if (!isValid) {
        setError('Email ou mot de passe incorrect.');
        setLoading(false);
        return;
      }

      const loggedInUser = {
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        photo: userData.photo || null,
        favorites: userData.favorites || [],
        disabled: userData.disabled || false,
        
      };

      login(loggedInUser);

      const isAdmin = userData.role === 'admin' || userData.email === 'admin@example.com';
      router.push(isAdmin ? '/admin' : '/home', 'root');

      present({
        message: `Bienvenue, ${userData.firstName} !`,
        icon: sparkles,
        color: "success",
        duration: 2000,
        position: "top",
      });

    } catch (err: any) {
      const msg = err.code === 'permission-denied'
        ? 'Accès refusé. Vérifiez Firestore.'
        : 'Erreur de connexion. Réessayez.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="toolbar-gradient">
          <IonTitle className="title-glow">
            <IonIcon icon={logIn} /> Connexion
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="login-bg">
        <div className="login-center">
          <IonCard className="login-card ion-activatable ripple-parent">
            <IonRippleEffect />

            <IonCardContent className="login-content">
              <div className="avatar-wrapper">
                <IonIcon icon={personCircle} className="login-avatar" />
              </div>

              <div className="header-animation">
                <h1 className="title-pulse">Content de vous revoir</h1>
                <p className="subtitle-fade">Connectez-vous à votre univers cinéma</p>
              </div>

              <form onSubmit={handleLogin} className="login-form">
                <div className="field-wrapper">
                  <IonItem className="input-glow" lines="none">
                    <IonIcon icon={mail} slot="start" className="input-icon" />
                    <IonLabel position="stacked" className="label-float">Email</IonLabel>
                    <IonInput
                      type="email"
                      value={email}
                      onIonInput={(e) => setEmail(e.detail.value ?? '')}
                      className="custom-input"
                      placeholder="ex: jean@example.com"
                    />
                  </IonItem>
                </div>

                <div className="field-wrapper">
                  <IonItem className="input-glow" lines="none">
                    <IonIcon icon={lockClosed} slot="start" className="input-icon" />
                    <IonLabel position="stacked" className="label-float">Mot de passe</IonLabel>
                    <IonInput
                      type="password"
                      value={password}
                      onIonInput={(e) => setPassword(e.detail.value ?? '')}
                      className="custom-input"
                    />
                  </IonItem>
                </div>

                {error && (
                  <IonText color="danger" className="error-bounce">
                    <p>{error}</p>
                  </IonText>
                )}

                <IonButton
                  expand="block"
                  type="submit"
                  disabled={loading}
                  className="submit-btn ion-activatable ripple-parent"
                >
                  <IonRippleEffect />
                  {loading ? (
                    <IonSpinner name="dots" />
                  ) : (
                    <>
                      Se connecter <IonIcon icon={sparkles} className="btn-icon" />
                    </>
                  )}
                </IonButton>
              </form>

              <div className="footer-link">
                <IonText>
                  Pas de compte ?{' '}
                  <span onClick={() => router.push('/register')} className="register-link">
                    S'inscrire
                  </span>
                </IonText>
              </div>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
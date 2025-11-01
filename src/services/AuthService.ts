import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';

import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { RegisterData, LoginData, User } from '../types';
import axios from 'axios';

/**
 * Service d'authentification Firebase avec Cloudinary
 */
class AuthService {
  private cloudinaryUrl = 'https://api.cloudinary.com/v1_1/<dy1vdrdjo>/upload';
  private uploadPreset = '<ionic_upload1>';

  /**
   * 🔹 Inscription d'un nouvel utilisateur
   */
  async register(data: RegisterData): Promise<User> {
    try {
      // 1️⃣ Créer l'utilisateur dans Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      const userId = userCredential.user.uid;

      // 2️⃣ Uploader la photo sur Cloudinary
      let photoURL = '';
      if (data.photo) {
        const formData = new FormData();
        formData.append('file', data.photo);
        formData.append('upload_preset', this.uploadPreset);

        const response = await axios.post(this.cloudinaryUrl, formData);
        photoURL = response.data.secure_url;
      }

      // 3️⃣ Mettre à jour le profil Firebase Auth
      await updateProfile(userCredential.user, {
        displayName: `${data.firstName} ${data.lastName}`,
        photoURL,
      });

      // 4️⃣ Créer le document utilisateur dans Firestore
      const userData: User = {
        id: userId,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        age: data.age,
        photoURL,
        role: 'user',
        isActive: true,
        favorites: [],
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', userId), userData);

      return userData;

    } catch (error: any) {
      console.error("Erreur lors de l'inscription :", error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * 🔹 Connexion d'un utilisateur
   */
  async login(data: LoginData): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      if (!userDoc.exists()) throw new Error('Utilisateur introuvable');

      const userData = userDoc.data() as User;

      if (!userData.isActive) {
        await signOut(auth);
        throw new Error("Votre compte a été désactivé. Contactez l'administrateur.");
      }

      return userData;

    } catch (error: any) {
      console.error('Erreur lors de la connexion :', error);
      throw this.handleAuthError(error);
    }
  }

  /**
   * 🔹 Déconnexion
   */
  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      console.error('Erreur lors de la déconnexion :', error);
      throw error;
    }
  }

  /**
   * 🔹 Récupérer l'utilisateur actuellement connecté
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) return null;

      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (!userDoc.exists()) return null;

      return userDoc.data() as User;
    } catch (error) {
      console.error("Erreur lors de la récupération de l'utilisateur :", error);
      return null;
    }
  }

  /**
   * 🔹 Observer les changements d'état d'authentification
   */
  onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * 🔹 Gestion des erreurs Firebase
   */
  private handleAuthError(error: any): Error {
    const errorMessages: Record<string, string> = {
      'auth/email-already-in-use': 'Cet email est déjà utilisé.',
      'auth/invalid-email': 'Email invalide.',
      'auth/operation-not-allowed': 'Opération non autorisée.',
      'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères.',
      'auth/user-disabled': 'Ce compte a été désactivé.',
      'auth/user-not-found': 'Aucun utilisateur trouvé avec cet email.',
      'auth/wrong-password': 'Mot de passe incorrect.',
      'auth/invalid-credential': 'Email ou mot de passe incorrect.',
      'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
      'auth/network-request-failed': 'Erreur de connexion. Vérifiez votre connexion internet.',
    };

    const message =
      errorMessages[error.code] ||
      error.message ||
      'Une erreur est survenue.';

    return new Error(message);
  }
}

// Export du service
export const authService = new AuthService();
export default authService;

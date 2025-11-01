// src/services/firestoreService.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../firebase';
import axios from 'axios';

// ============================================================
// FAVORITES
// ============================================================

export const addToFavorites = async (email: string, movie: any) => {
  const userRef = doc(db, 'users', email);
  await updateDoc(userRef, {
    favorites: arrayUnion(movie),
  });
};

export const removeFromFavorites = async (email: string, tmdbId: number) => {
  const userRef = doc(db, 'users', email);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) return;

  const favorites = userSnap.data().favorites || [];
  const movieToRemove = favorites.find((m: any) => m.tmdbId === tmdbId);
  if (movieToRemove) {
    await updateDoc(userRef, {
      favorites: arrayRemove(movieToRemove),
    });
  }
};

export const isFavorite = {
  getAll: async (email: string): Promise<number[]> => {
    const userSnap = await getDoc(doc(db, 'users', email));
    if (!userSnap.exists()) return [];
    const favs = userSnap.data().favorites || [];
    return favs.map((m: any) => m.tmdbId);
  },
};

// ============================================================
// USERS
// ============================================================

export const createUserDoc = async (uid: string, payload: any) => {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, payload);
};

export const getUserDoc = async (uid: string) => {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
};

export const disableUser = async (uid: string, disabled = true) => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { disabled });
};

export const getAllUsers = async () => {
  const usersRef = collection(db, 'users');
  const querySnapshot = await getDocs(usersRef);
  return querySnapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
};

// ============================================================
// MOVIES
// ============================================================

export const addMovie = async (movie: any) => {
  const moviesRef = collection(db, 'movies');
  const docRef = await addDoc(moviesRef, movie);
  return docRef.id;
};

export const listMovies = async () => {
  const moviesRef = collection(db, 'movies');
  const querySnapshot = await getDocs(moviesRef);
  return querySnapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
};

// ============================================================
// FAVORITES (updateFavorites)
// ============================================================

export const updateFavorites = async (userId: string, favorites: any[]) => {
  if (!userId) throw new Error('User ID manquant pour updateFavorites');
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { favorites });
};

// ============================================================
// PROFILE PHOTO (Cloudinary)
// ============================================================

const CLOUDINARY_CLOUD_NAME = 'dy1vdrdjo'; // Remplace par ton cloud name
const CLOUDINARY_UPLOAD_PRESET = 'ionic_upload'; // Remplace par ton preset

export const uploadProfilePhoto = async (uid: string, file: File) => {
  if (!file) throw new Error('Photo manquante');

  const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  const response = await axios.post(cloudinaryUrl, formData);
  const photoURL = response.data.secure_url;

  // Met à jour Firestore
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { photoURL });

  return photoURL;
};
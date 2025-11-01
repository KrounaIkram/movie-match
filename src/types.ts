// src/types.ts

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  age?: number;
  photo?: File; // ou Blob si tu utilises input file
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  age?: number;
  photoURL?: string;
  role: 'user' | 'admin';
  isActive: boolean;
  favorites: string[];
  createdAt: string;
}

export interface User {
  username: string;
  role: string;
}

export interface AuthState {
  user: User | null;
  credentials: string | null;   // btoa("username:password")
  isAuthenticated: boolean;
}

export interface UrlEntry {
  id: number;
  shortCode: string;
  originalUrl: string;
  clickCount: number;
  isPrivate: boolean;
  expiresAt: string | null;     // ISO datetime
  createdAt: string;
}

export interface ShortenRequest {
  originalUrl: string;
  isPrivate: boolean;
  expiryDays: number;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

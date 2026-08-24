import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, User } from "../types";

const initialState: AuthState = {
  user: (() => { try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; } })(),
  credentials: localStorage.getItem("credentials"),
  isAuthenticated: !!localStorage.getItem("credentials"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<{ user: User; credentials: string }>) {
      state.user = action.payload.user;
      state.credentials = action.payload.credentials;
      state.isAuthenticated = true;
      localStorage.setItem("credentials", action.payload.credentials);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    logout(state) {
      state.user = null;
      state.credentials = null;
      state.isAuthenticated = false;
      localStorage.removeItem("credentials");
      localStorage.removeItem("user");
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;

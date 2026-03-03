import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  isOnboarded: boolean;
  isLoggedIn: boolean;
  isSignup: boolean;
}

const initialState: AuthState = {
  isOnboarded: false,
  isLoggedIn: false,
  isSignup: false
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLoggedIn: (state) => {
      state.isLoggedIn = true;
    },
    setSignupMode: (state, action: PayloadAction<boolean>) => {
      state.isSignup=action.payload
    },
    // setOnboarded: (state, action: PayloadAction<boolean>) => {
    //   state.isOnboarded = action.payload;
    // },
    // // ✅ Combined login action
    // login: (state, action: PayloadAction<{ role: 'patient' | 'relative' | 'doctor' }>) => {
    //   state.isLoggedIn = true;
    //   state.userRole = action.payload.role;
    // },
    setLogout: (state) => {
      state.isLoggedIn = false;
    }
  }
});

// export const { setRole, setLoggedIn, setOnboarded, login, logout } = authSlice.actions;
export const { setLoggedIn, setLogout, setSignupMode } = authSlice.actions;
export default authSlice.reducer;

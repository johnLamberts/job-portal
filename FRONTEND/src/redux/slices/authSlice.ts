import { IUser } from "@/models/applicantModels/IUser";
import { ClientLogInResponse } from "@/services/client/Login/authService";
import { IAuthorizedPages } from "@/services/PageService";
import { StarRateOutlined } from "@mui/icons-material";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  user: IUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  role: string | null;
  authorizedPages: IAuthorizedPages[];
  gender?: number;
}

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem("user") || "null"),
  accessToken: localStorage.getItem("accessToken") || null,
  refreshToken: localStorage.getItem("refreshToken") || null,
  role: localStorage.getItem("role") || null,
  authorizedPages: JSON.parse(localStorage.getItem("authorized-pages") || "[]"),
};

// Auth slice creation
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken: string;
        user: IUser;
        role: string;
        gender?: number;
      }>
    ) => {
     
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.role = action.payload.role;

      // update local storage
      localStorage.setItem("accessToken", action.payload.accessToken);
      localStorage.setItem("refreshToken", action.payload.refreshToken);
      localStorage.setItem("role", action.payload.role);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    refreshAccessToken: (
      state,
      action: PayloadAction<{ accessToken: string; refreshToken: string }>
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;

      // update access token in the local storage
      localStorage.setItem("accessToken", action.payload.accessToken);
      localStorage.setItem("refreshToken", action.payload.refreshToken);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.role = null;

      // clear local storage
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("role");
      localStorage.removeItem("authorized-pages");
      localStorage.removeItem("user");
      localStorage.removeItem("subAcc_username");
      localStorage.removeItem("subAcc_firstname");
      localStorage.removeItem("subAcc_lastname");
      localStorage.removeItem("subAcc_email");
    },
    setAuthorizedPages: (
      state,
      action: PayloadAction<{ authorizedPages: IAuthorizedPages[] }>
    ) => {
      state.authorizedPages = action.payload.authorizedPages;
      localStorage.setItem(
        "authorized-pages",
        JSON.stringify(action.payload.authorizedPages)
      );
    },

    updateAvatar: (state, action: PayloadAction<{ avatarIcon: string }>) => {
      state.user = state.user
        ? { ...state.user, avatarIcon: action.payload.avatarIcon }
        : null;
      localStorage.setItem("user", JSON.stringify(state.user));
    },

    updateGender: (state, action: PayloadAction<{ gender: number }>) => {
      if (state.user) {
        state.user.gender = action.payload.gender;
        localStorage.setItem("user", JSON.stringify(state.user));
      }
    },
  },
});


// export actions
export const {
  loginSuccess,
  refreshAccessToken,
  logout,
  setAuthorizedPages,
  updateAvatar,
  updateGender
} = authSlice.actions;

// export reducer
export default authSlice.reducer;

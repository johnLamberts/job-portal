import { createSlice } from "@reduxjs/toolkit";

interface LoginModalDialogState {
  isShown: boolean;
}

const initialState: LoginModalDialogState = {
  isShown: false,
};

// Slices
const loginModalDialogSlice = createSlice({
  name: "loginModalDialogSlice",
  initialState,
  reducers: {
    displayLoginModal: (state) => {
      state.isShown = true;
    },
    closeLogInModal: (state) => {
      state.isShown = false;
    },
  },
});

// Export actions
export const { displayLoginModal, closeLogInModal } =
  loginModalDialogSlice.actions;

// Export reducer
export default loginModalDialogSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

interface RegisterModalDialogState {
  isShown: boolean;
}

const initialState: RegisterModalDialogState = {
  isShown: false,
};

// Slices
const registerModalDialogSlice = createSlice({
  name: "registerModalDialogSlice",
  initialState,
  reducers: {
    displayRegisterModal: (state) => {
      state.isShown = true;
    },
    closeRegisterModal: (state) => {
      state.isShown = false;
    },
  },
});

// Export actions
export const { displayRegisterModal, closeRegisterModal } =
  registerModalDialogSlice.actions;

// Export reducer
export default registerModalDialogSlice.reducer;

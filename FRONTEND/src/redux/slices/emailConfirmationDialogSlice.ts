import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface EmailVerificationModalState {
  isDisplayed: boolean;
  emailToVerify: null | string;
  title: string | null;
  message: string | null;
}

// Initial state of the notification modal
const initialState: EmailVerificationModalState = {
  isDisplayed: false,
  emailToVerify: localStorage.getItem("emailToVerify"),
  title: null,
  message: null,
};

// Slice for this notification modal
const emailVerificationModalSlice = createSlice({
  name: "emailVerificationModal",
  initialState,
  reducers: {
    showEmailVerificationModal: (
      state,
      action: PayloadAction<{
        title: string;
        emailToVerify: string;
        message: string;
      }>
    ) => {
      state.isDisplayed = true;
      state.emailToVerify = action.payload.emailToVerify;
      //   state.title = action.payload.title;
      //   state.message = action.payload.message;
    },

    hideEmailVerificationModal: (state) => {
      state.isDisplayed = false;
      state.title = null;
      state.message = null;
    },
  },
});

// export actions
export const { showEmailVerificationModal, hideEmailVerificationModal } =
  emailVerificationModalSlice.actions;

// export reducer
export default emailVerificationModalSlice.reducer;

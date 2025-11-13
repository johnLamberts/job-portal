import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface EmailNotConfirmedNotificationState {
  isDisplayed: boolean;
  title: string | null;
  emailToVerify: string | null;
  message: string | null;
}

// Initial state of the notification modal
const initialState: EmailNotConfirmedNotificationState = {
  isDisplayed: false,
  title: null,
  emailToVerify: null,
  message: null,
};

// Slice for this notification modal
const emailNotConfirmedNotificationModalSlice = createSlice({
  name: "emailVerificationModal",
  initialState,
  reducers: {
    showEmailNotConfirmedNotificationModal: (
      state,
      action: PayloadAction<{
        emailToVerify: string;
      }>
    ) => {
      state.isDisplayed = true;
      state.emailToVerify = action.payload.emailToVerify;
      // state.title = action.payload.title;
      // state.message = action.payload.message;
    },

    hideEmailNotConfirmedNotificationModal: (state) => {
      state.isDisplayed = false;
      state.emailToVerify = null;
    },
  },
});

// export actions
export const {
  showEmailNotConfirmedNotificationModal,
  hideEmailNotConfirmedNotificationModal,
} = emailNotConfirmedNotificationModalSlice.actions;

// export reducer
export default emailNotConfirmedNotificationModalSlice.reducer;

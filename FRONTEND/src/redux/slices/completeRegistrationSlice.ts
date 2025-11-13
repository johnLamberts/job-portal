import { createSlice } from "@reduxjs/toolkit";

interface CompleteRegistrationModalState {
  isDisplayed: boolean;
}

// Initial state of the notification modal
const initialState: CompleteRegistrationModalState = {
  isDisplayed: false,
};

// Slice for this notification modal
const completeRegistrationModalSlice = createSlice({
  name: "completeRegistrationModal",
  initialState,
  reducers: {
    showCompleteRegistrationModal: (state) => {
      state.isDisplayed = true;
    },

    hideCompleteRegistrationModal: (state) => {
      state.isDisplayed = false;
    },
  },
});

// export actions
export const { showCompleteRegistrationModal, hideCompleteRegistrationModal } =
  completeRegistrationModalSlice.actions;

// export reducer
export default completeRegistrationModalSlice.reducer;

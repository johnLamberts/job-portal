import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface NotificationModalState {
  isDisplayed: boolean;
  title: string | null;
  message: string | null;
}

// Initial state of the notification modal
const initialState: NotificationModalState = {
  isDisplayed: false,
  title: null,
  message: null,
};

// Slice for this notification modal
const notificationModalSlice = createSlice({
  name: "notificationModal",
  initialState,
  reducers: {
    showNotificationModal: (
      state,
      action: PayloadAction<{ title: string; message: string }>
    ) => {
      state.isDisplayed = true;
      state.title = action.payload.title;
      state.message = action.payload.message;
    },

    hideNotificationModal: (state) => {
      state.isDisplayed = false;
      state.title = null;
      state.message = null;
    },
  },
});

// export actions
export const { showNotificationModal, hideNotificationModal } =
  notificationModalSlice.actions;

// export reducer
export default notificationModalSlice.reducer;

import { createSlice } from "@reduxjs/toolkit";

interface ClientRegisterDialogState {
  isDisplayed: boolean;
}

const initialState: ClientRegisterDialogState = {
  isDisplayed: false,
};

//Client Register Dialog slice
const clientRegisterDialogSlice = createSlice({
  name: "clientRegisterDialog",
  initialState,
  reducers: {
    showClientRegisterDialog: (state) => {
      state.isDisplayed = true;
    },
    hideClientRegisterDialog: (state) => {
      state.isDisplayed = false;
    },
  },
});

// Export Dialog actions
export const { showClientRegisterDialog, hideClientRegisterDialog } =
  clientRegisterDialogSlice.actions;

// Export reducer
export default clientRegisterDialogSlice.reducer;

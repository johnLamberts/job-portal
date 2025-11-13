import { createSlice } from "@reduxjs/toolkit";

interface ApplicantInfoDialogState {
  isDisplayed: boolean;
}

const initialState: ApplicantInfoDialogState = {
  isDisplayed: false,
};

//Applicant Information Dialog slice
const applicantInfoDialogSlice = createSlice({
  name: "applicantInfoDialog",
  initialState,
  reducers: {
    showApplicantInfoDialog: (state) => {
      state.isDisplayed = true;
    },
    hideApplicantInfoDialog: (state) => {
      state.isDisplayed = false;
    },
  },
});

// Export Dialog actions
export const { showApplicantInfoDialog, hideApplicantInfoDialog } =
  applicantInfoDialogSlice.actions;

// Export reducer
export default applicantInfoDialogSlice.reducer;

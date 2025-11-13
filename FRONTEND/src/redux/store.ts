import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice"; // import reducers
import applicantInfoDialogReducer from "./slices/applicantInfoDialogSlice";
import clientRegisterDialogReducer from "./slices/clientRegisterDialogSlice";
import notificationModalReducer from "./slices/notificationModalSlice";
import completeRegistrationReducer from "./slices/completeRegistrationSlice";
import emailVerificationModalReducer from "./slices/emailConfirmationDialogSlice";
import emailNotConfirmedNotificationReducer from "./slices/emailNotConfirmedNotificationSlice";
import loginDialogModalReducer from "./slices/loginModalDialogSlice";
import registerDialogModalReducer from "./slices/registerModalDialogSlice";
import jobQueryParamsReducer from "./slices/jobQueryParamsSlice";
import siteLanguageReducer from "./slices/siteLanguageSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    applicantInfoDialog: applicantInfoDialogReducer,
    notificationModal: notificationModalReducer,
    completeRegistrationModal: completeRegistrationReducer,
    emailVerificationModal: emailVerificationModalReducer,
    emailNotConfirmedNotificationModal: emailNotConfirmedNotificationReducer,
    loginDialogModal: loginDialogModalReducer,
    registerDialogModal: registerDialogModalReducer,
    jobQueryParams: jobQueryParamsReducer,
    clientRegisterDialogModal: clientRegisterDialogReducer,
    siteLanguage: siteLanguageReducer,
  },
});

// Typescript helpers
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

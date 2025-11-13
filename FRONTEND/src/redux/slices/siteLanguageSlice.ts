import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SiteLanguageState {
  currentLang: "en" | "ko" | "zh-CN" | "ja";
}

const initialState: SiteLanguageState = {
  currentLang: (!!document.cookie
    ? document.cookie.match(/[^googtrans=/auto/]\w/)![0]
    : "en") as "en" | "ko" | "zh-CN" | "ja",
};

// Slices
const siteLanguageSlice = createSlice({
  name: "registerModalDialogSlice",
  initialState,
  reducers: {
    setSiteLanguage: (state, action: PayloadAction<SiteLanguageState>) => {
      state.currentLang = action.payload.currentLang;
    },
  },
});

// Export actions
export const { setSiteLanguage } = siteLanguageSlice.actions;

// Export reducer
export default siteLanguageSlice.reducer;

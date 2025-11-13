import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import { ThemeProvider } from "./provider/theme-provider";

import AdminRoutes from "./admin/AdminRoutes";
import ClientRoutes from "./client/routes/ClientRoutes";
import { Toaster } from "@/components/ui/sonner";
import useGoogleTranslate from "./applicants/shared/useGoogleTranslate"; // path to your hook

//Added by Jason
import { MembershipProvider } from "./client/hooks/membershipContext";
import ApplicantRoutes from "./applicants/routes/ApplicantRoutes";
import ScrollToTop from "./components/ScrollToTop";
import { TranslationProvider } from "./provider/translation-provider";

function App() {
  useGoogleTranslate();

  return (
    <TranslationProvider>

      <ThemeProvider>
        
        
        <Router>
       
          <Routes>
            
            <Route path="*" element={<ApplicantRoutes />} />
            <Route path="/applicant/*" element={<ApplicantRoutes />} />
            <Route
              path="/client/*"
              element={
                <MembershipProvider>
                  <ClientRoutes />
                </MembershipProvider>
              }
            />
            <Route path="/admin/*" element={<AdminRoutes />} />
          </Routes>
        </Router>
        <Toaster
          richColors
          theme="light"
          position="top-right"
          closeButton
          className="pointer-events-auto"
          expand={true}
        />
      </ThemeProvider>
    </TranslationProvider>
  );
}

export default App;

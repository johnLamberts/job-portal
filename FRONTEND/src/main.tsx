//import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/helpers/CSS/remove-ms-reveal-password.css";

/*2025-05-19 : for banner*/
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

import "./index.css";

import App from "./App.tsx";
import { store } from "./redux/store.ts";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import EmailNotConfirmedNotificationModal from "./applicants/shared/Modals/EmailNotConfirmedNotification.tsx";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Helmet, HelmetProvider } from "react-helmet-async";

const queryClient = new QueryClient();

// index.tsx
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <HelmetProvider>
        <Helmet prioritizeSeoTags>
          <meta
            name="description"
            content="A bilingual job requires proficiency in two languages, enabling candidates to communicate effectively across diverse teams, clients, or markets. These roles often involve translation, customer support, sales, or content creation in both languages such as English and Tagalog, or English and Japanese.
Multilingual jobs in the Philippines cater to candidates fluent in two or more languages, supporting global companies with operations in the country. These roles are common in BPOs, tech firms, and international service centers, and often require fluency in languages like Japanese, Korean, Mandarin, Spanish, or German alongside English.
In the context of job listings, “Japanese” refers to roles that require fluency in the Japanese language either spoken, written, or both. These positions may involve translation, customer service, technical support, or liaison work with Japanese clients or partners, and are highly valued in multinational companies operating in Asia.
Around the World highlights global job opportunities or international career paths. It may refer to remote roles, overseas placements, or companies hiring talent from multiple countries. This phrase appeals to candidates seeking cross-border experience, cultural diversity, and global exposure.
A job listing is a published advertisement detailing an open position within a company. It typically includes the job title, responsibilities, qualifications, location, salary range, and application instructions. Job listings help connect employers with qualified candidates actively seeking new opportunities."
          />
        </Helmet>
        <App />
        {/* <ApplicantInfoDialog /> */}

        <EmailNotConfirmedNotificationModal />
      </HelmetProvider>
      ,
    </Provider>
    <ReactQueryDevtools buttonPosition="bottom-left" />
  </QueryClientProvider>,
);

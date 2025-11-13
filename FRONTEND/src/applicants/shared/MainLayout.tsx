import { Outlet } from "react-router-dom";
import Header from "./Header";
import {
  Subscriptions,
  useReactQuerySubscriptionMultiple,
} from "@/hooks/use-react-query-subscription";
import {
  ICompanyBanner,
  ICompanyVideo,
  IHiringCompaniesResponse,
} from "@/models/applicantModels/IHiringCompanies";
import { useQueryClient } from "@tanstack/react-query";
import { useRoutePrefetch } from "../routes/hooks/usePrefetchRoutes";

const MainLayout = () => {
  const queryClient = useQueryClient();

  const subscriptions: Subscriptions = [
    {
      methodName: "ReceiveUpdatedJobDetails",
      stateUpdate: async () => {
        // Invalidate jobs query
        await queryClient.invalidateQueries({ queryKey: ["jobs"] });
      },
    },
    {
      // For company banner subscriptions
      stateUpdate: async (res: ICompanyBanner) => {
        const companyId = res.companyId;

        // Invalidate Banner query
        if (companyId)
          await queryClient.invalidateQueries({
            queryKey: ["companyDetails", companyId],
          });
        else
          await queryClient.invalidateQueries({ queryKey: ["companyDetails"] });
      },
      methodName: "ReceiveUpdatedBanner",
    },

    {
      // For company video subscriptions
      stateUpdate: async (res: ICompanyVideo) => {
        const companyId = res.companyId;

        // Invalidate Video query
        if (companyId)
          await queryClient.invalidateQueries({
            queryKey: ["companyDetails", companyId],
          });
        else
          await queryClient.invalidateQueries({ queryKey: ["companyDetails"] });
      },
      methodName: "ReceiveUpdatedVideo",
    },
    {
      // For company details subscriptions
      stateUpdate: async (res: IHiringCompaniesResponse) => {
        const companyId = res.companyId;

        // Invalidate company details query
        if (companyId)
          await queryClient.invalidateQueries({
            queryKey: ["companyDetails", companyId],
          });
        else
          await queryClient.invalidateQueries({ queryKey: ["companyDetails"] });
        // Invalidate hiring companies list
        await queryClient.invalidateQueries({ queryKey: ["hiringCompanies"] });
      },
      methodName: "ReceiveUpdatedCompanyDetails",
    },
  ];

  useReactQuerySubscriptionMultiple(subscriptions);

  return (
    <div className="h-screen relative flex flex-col">
      <Header />
      <div className="h-screen flex flex-col overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
};

export default MainLayout;

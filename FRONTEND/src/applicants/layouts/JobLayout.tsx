import { Outlet, useLocation } from "react-router-dom";

import { ScrollArea } from "@/components/ui/scroll-area";
import useMediaQuery from "@/hooks/use-media-query";
import JobMobileNavBar from "./JobMobileNavBar";
import JobLayoutSideBar from "../shared/JobLayoutSideBar";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import { cn } from "@/lib/utils";

type Props = {};

const JobLayout = (props: Props) => {
  const location = useLocation();

  const isDesktop = useMediaQuery("(min-width: 1300px)");

  // Get current logged in user (if logged in)
  const authenticated = useSelector(
    (state: RootState) => state.auth.accessToken,
  );

  const role = useSelector((state: RootState) => state.auth.role);

  // If desktop screen size
  if (isDesktop) {
    return (
      // <div className="h-screen">
      <>
        {/* <Header /> */}
        <div className="h-[calc(100vh-129px)]">
          <div className="container mx-auto">
            <div
              className={cn(
                "grid",
                authenticated && role === "Applicant"
                  ? "grid-cols-jobSidebar-main"
                  : "grid-cols",
                " gap-2 mt-2",
              )}
            >
              {authenticated && role === "Applicant" && <JobLayoutSideBar />}
              <main>
                <Outlet />
              </main>
            </div>
          </div>
        </div>
      </>
    );
  }

  // if mobile screen size
  return (
    <>
      {/* <Header /> */}
      {authenticated && role === "Applicant" && <JobMobileNavBar />}
      
      <ScrollArea className="h-[calc(100vh-190px)]" viewportRef={null}>
        <div className=" container mx-auto overflow-auto">
          <main className="grid grid-cols gap-2 mt-2">
            <Outlet />
          </main>
        </div>
      </ScrollArea>
    </>
  );
};

export default JobLayout;

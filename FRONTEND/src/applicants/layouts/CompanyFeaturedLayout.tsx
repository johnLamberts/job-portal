import { Outlet } from "react-router-dom";

import { ScrollArea } from "@/components/ui/scroll-area";
import Footer from "../pages/Home/components/Footer";


const CompanyLayout = () => {
  return (
    // <div className="h-screen">
    <>
      {/* <Header /> */}
      <ScrollArea viewportRef={null}>
        <div className="h-[calc(100vh-129px)]">
          <div className="container mx-auto">
            {/* <div className='grid grid-cols-jobSidebar-main gap-2 mt-3'>
            <JobSideBarLayout/> */}
            <main>
              <Outlet />
            </main>
            {/* </div>                     */}
          </div>
        </div>
      <Footer />

      </ScrollArea>
    </>
  );
};

export default CompanyLayout;

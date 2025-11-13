import { Outlet } from "react-router-dom";

import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {};

const MessageLayout = (props: Props) => {
  return (
    // <div className="h-screen">
    <>
      {/* <Header /> */}
      <ScrollArea className="h-[calc(100vh-70px)]" viewportRef={null}>
        <div className="container mx-auto">
          {/* <div className='grid grid-cols-jobSidebar-main gap-2 mt-3'>
            <JobSideBarLayout/> */}
          <main>
            <Outlet />
          </main>
          {/* </div>                     */}
        </div>
      </ScrollArea>
    </>
  );
};

export default MessageLayout;

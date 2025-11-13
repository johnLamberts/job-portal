import { RootState } from "@/redux/store";
import { Bookmark, Briefcase, FileSearch } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";

type Props = {};

// Menu items.
const items = [
  {
    title: "Browse Jobs",
    url: "#",
    icon: Briefcase,
  },
  {
    title: "Saved Jobs",
    url: "#",
    icon: Bookmark,
  },
  {
    title: "Applied Jobs",
    url: "#",
    icon: FileSearch,
  },
];

const JobLayoutSideBar = (props: Props) => {
  const [activeNavItem, setActiveNavItem] = useState("/");

  const isUserLoggedIn = useSelector((state: RootState) => state.auth.user);

  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/applicant/jobs") {
      setActiveNavItem("/jobs");
    } else if (location.pathname.startsWith("/applicant/saved-jobs")) {
      setActiveNavItem("/saved-jobs");
    } else if (location.pathname.startsWith("/applicant/applied-jobs")) {
      setActiveNavItem("/applied-jobs");
    }
  }, [location.pathname]);

  return (
    // w-[240px]
    <div className="h-fit text-foreground ">
      <Link
        to={"/applicant/jobs"}
        className={`group ${
          activeNavItem === "/jobs"
            ? "bg-primary-gradient text-primary-foreground"
            : ""
        } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
      >
        <Briefcase
          size={20}
          className={`${
            activeNavItem === "/jobs" ? "text-primary-foreground" : ""
          } `}
        />
        {/* {isUserLoggedIn ? "Recommended Jobs" : "Browse Jobs"} */}
        Browse Jobs
      </Link>

      {isUserLoggedIn && (
        <Link
          to={"/applicant/saved-jobs"}
          className={`group ${
            activeNavItem === "/saved-jobs"
              ? "bg-primary-gradient text-primary-foreground"
              : ""
          } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <Bookmark
            size={20}
            className={`${
              activeNavItem === "/saved-jobs" ? "text-primary-foreground" : ""
            } `}
          />
          Saved Jobs
        </Link>
      )}

      {isUserLoggedIn && (
        <Link
          to={"/applicant/applied-jobs"}
          className={`group ${
            activeNavItem === "/applied-jobs"
              ? "bg-primary-gradient text-primary-foreground "
              : ""
          } text-foreground hover:underline transition-colors flex items-center gap-2 px-3 py-3 font-medium rounded`}
        >
          <FileSearch
            size={20}
            className={`${
              activeNavItem === "/applied-jobs" ? "text-primary-foreground" : ""
            } `}
          />
          Applied Jobs
        </Link>
      )}
    </div>
    //  <Sidebar>
    //   <SidebarContent>
    //     <SidebarMenu>
    //         {items.map((item) => {
    //             return(
    //                 <SidebarMenuItem key={item.title}>
    //                     <SidebarMenuButton asChild>
    //                         <a href={item.url}>
    //                             <item.icon />
    //                             <span>{item.title}</span>
    //                         </a>
    //                     </SidebarMenuButton>
    //                 </SidebarMenuItem>
    //             )
    //         })}
    //     </SidebarMenu>
    //   </SidebarContent>
    // </Sidebar>
  );
};

export default JobLayoutSideBar;

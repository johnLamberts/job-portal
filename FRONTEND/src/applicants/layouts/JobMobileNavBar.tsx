import { Bookmark, Briefcase, FileSearch } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

type Props = {};

const JobMobileNavBar = (props: Props) => {
  const [activeNavItem, setActiveNavItem] = useState("/");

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
    <div className="grid grid-cols-3 gap-x-2 border border-border text-foreground ">
      <Link
        to={"/applicant/jobs"}
        className={`group ${
          activeNavItem === "/jobs" ? "bg-secondary text-foreground" : ""
        }  text-foreground hover:underline transition-colors flex justify-center items-center gap-2 px-3 py-3 font-medium rounded`}
      >
        <Briefcase
          size={20}
          className={`${activeNavItem === "/jobs" ? "text-foreground" : ""} `}
        />
        {/* Browse Jobs */}
      </Link>

      <Link
        to={"/applicant/saved-jobs"}
        className={`group ${
          activeNavItem === "/saved-jobs" ? "bg-secondary text-foreground" : ""
        } text-foreground hover:underline transition-colors flex justify-center items-center gap-2 px-3 py-3 font-medium rounded`}
      >
        <Bookmark
          size={20}
          className={`${
            activeNavItem === "/saved-jobs" ? "text-foreground" : ""
          } `}
        />
        {/* Saved Jobs */}
      </Link>

      <Link
        to={"/applicant/applied-jobs"}
        className={`group ${
          activeNavItem === "/applied-jobs"
            ? "bg-secondary text-foreground "
            : ""
        } text-foreground hover:underline transition-colors flex justify-center items-center gap-2 px-3 py-3 font-medium rounded`}
      >
        <FileSearch
          size={20}
          className={`${
            activeNavItem === "/applied-jobs" ? "text-foreground" : ""
          } `}
        />
        {/* Applied Jobs */}
      </Link>
    </div>
  );
};

export default JobMobileNavBar;

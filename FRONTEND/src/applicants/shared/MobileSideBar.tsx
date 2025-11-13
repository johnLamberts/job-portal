import { ModeToggle } from "@/components/ui/mode-toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

type Props = {
  authenticated: string | null;
  userRole: string | null;
  activeNavItem: string | null;
};

const MobileSideBar = ({ authenticated, userRole, activeNavItem }: Props) => {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <div className="block lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          {/* <Button variant={"ghost"} size={"icon"}> */}
          <Menu className="text-primary w-8 h-8" />
          {/* </Button> */}
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              <div className="flex justify-center">Menu</div>
            </SheetTitle>
            <SheetDescription>
              <ModeToggle />
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            {authenticated != null && userRole === "Applicant" ? (
              <Link
                onClick={() => setOpen(false)}
                to={"/applicant/dashboard"}
                className={`${
                  activeNavItem === "/dashboard"
                    ? // ? "border-b-4 border-primary-foreground text-primary"
                      "bg-primary text-white rounded-xl"
                    : "text-primary  hover:border-b-4 hover:border-secondary"
                }  px-3 py-2 font-medium `}
              >
                My Page
              </Link>
            ) : (
              <Link
                onClick={() => setOpen(false)}
                to={"/"}
                className={`${
                  activeNavItem === "/home"
                    ? // ? "border-b-4 border-primary-foreground text-primary"
                      "bg-primary text-muted rounded-xl"
                    : "text-primary  hover:border-b-4 hover:border-secondary"
                }  px-3 py-2 font-medium `}
              >
                Home
              </Link>
            )}
            {authenticated != null && userRole === "Applicant" && (
              <Link
                onClick={() => setOpen(false)}
                to={"/"}
                className={`${
                  activeNavItem === "/home"
                    ? // ? "border-b-4 border-primary-foreground text-primary"
                      "bg-primary text-muted rounded-xl"
                    : "text-primary  hover:border-b-4 hover:border-secondary"
                }  px-3 py-2 font-medium `}
              >
                Home
              </Link>
            )}

            <Link
              onClick={() => setOpen(false)}
              to={"/applicant/jobs"}
              className={`${
                activeNavItem === "/jobs"
                  ? // ? "border-b-4 border-primary-foreground text-primary"
                    "bg-primary text-white rounded-xl"
                  : "text-primary  hover:border-b-4 hover:border-secondary"
              }  px-3 py-2 font-medium `}
            >
              Job Openings
            </Link>

            <Link
              onClick={() => setOpen(false)}
              to={"/applicant/applicant-guideline"}
              className={`${
                activeNavItem === "/applicant-guideline"
                  ? // ? "border-b-4 border-primary-foreground text-primary"
                    "bg-primary text-white rounded-xl"
                  : "text-primary  hover:border-b-4 hover:border-primary"
              }  px-3 py-2 font-medium `}
            >
              Applicant Guide
            </Link>

            {userRole !== "Applicant" && (
              <Link
                onClick={() => setOpen(false)}
                to={"/applicant/advertise-with-us"}
                className={`${
                  activeNavItem === "/advertise-with-us"
                    ? // ? "border-b-4 border-primary-foreground text-primary"
                      "bg-primary text-white rounded-xl"
                    : "text-primary  hover:border-b-4 hover:border-primary"
                }  px-3 py-2 font-medium `}
              >
                Advertise With Us
              </Link>
            )}

            <Link
              onClick={() => setOpen(false)}
              to={"/applicant/companies"}
              className={`${
                activeNavItem === "/companies"
                  ? // ? "border-b-4 border-primary-foreground text-primary"
                    "bg-primary text-white rounded-xl"
                  : "text-primary  hover:border-b-4 hover:border-secondary"
              }  px-3 py-2 font-medium `}
            >
              Hiring Companies
            </Link>

            <Link
              onClick={() => setOpen(false)}
              to={"/applicant/announcements"}
              className={`${
                activeNavItem === "/announcements"
                  ? // ? "border-b-4 border-primary-foreground text-primary"
                    "bg-primary text-white rounded-xl"
                  : "text-primary  hover:border-b-4 hover:border-secondary"
              }  px-3 py-2 font-medium `}
            >
              Exciting News!
            </Link>

            
            <Link
              onClick={() => setOpen(false)}
              to={"/blog"}
              className={`${
                activeNavItem === "/blog"
                  ? // ? "border-b-4 border-primary-foreground text-primary"
                    "bg-primary text-white rounded-xl"
                  : "text-primary  hover:border-b-4 hover:border-secondary"
              }  px-3 py-2 font-medium `}
            >
              Blog
            </Link>
          </div>
          <SheetFooter>
            {/* <SheetClose asChild>
                      <Button type="submit">Save changes</Button>
                    </SheetClose> */}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default MobileSideBar;

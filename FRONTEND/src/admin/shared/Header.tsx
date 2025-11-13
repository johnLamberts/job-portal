import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";

import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BellRing, PanelLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { useNavigate } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMutation } from "@tanstack/react-query";
import { logoutAdmin } from "@/services/admin/auth";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@/redux/slices/authSlice";
import { toast } from "sonner";
import { RootState } from "@/redux/store";
import { getUserById } from "@/services/admin/usermaster/registration";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";
type HeaderProps = {
  onToggleSidebar: () => void;
  isSidebarVisible: boolean;
};

const Header = ({ onToggleSidebar, isSidebarVisible }: HeaderProps) => {
  const [currentPageTitle, setCurrentPageTitle] = useState("");
  const [firstName, setFirstName] = useState("");
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);

  const currentUser = useSelector((state: RootState) => state.auth);

  const getMutation = useMutation({
    mutationFn: () => getUserById(currentUser.user?.id || ""),
    onSuccess: (success: any) => {
      console.log("User Info:", success);
      setFirstName(success.firstName);
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
  const navigate = useNavigate();
  useEffect(() => {
    if (location.pathname === "/") {
      setCurrentPageTitle("Dashboard");
    } else if (location.pathname.startsWith("/client")) {
      setCurrentPageTitle("Client");
    } else if (location.pathname.startsWith("/applicant")) {
      setCurrentPageTitle("/applicant");
    } else if (location.pathname.startsWith("/package")) {
      setCurrentPageTitle("/package");
    } else if (location.pathname.startsWith("/price")) {
      setCurrentPageTitle("/price");
    }
  }, [location.pathname]);

  const dispatch = useDispatch();

  const mutation = useMutation({
    mutationFn: logoutAdmin,
    onSuccess() {
      localStorage.removeItem("authToken");
      localStorage.removeItem("tempToken");
      dispatch(logout());
      navigate("/admin/login", { replace: true });
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
  const handleLogout = () => {
    //add confirmation
    setIsConfirmationDialogOpen(true);
    //mutation.mutate();
  };
  const handleConfirm = (confirmed: boolean) => {
    if (confirmed) {
      mutation.mutate();
    }

    setIsConfirmationDialogOpen(false);
  };
  const notifications = [
    {
      title: "A review posting from John Doe.",
      description: "1 hour ago",
    },
    {
      title: "A review posting from Sally Smith",
      description: "1 hour ago",
    },
    {
      title: "A review posting from Unika Yoda",
      description: "2 hours ago",
    },
  ];
  useEffect(() => {
    getMutation.mutate();
  }, []);
  return (
    <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-2">
      {/* Left Section */}
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <PanelLeft onClick={onToggleSidebar} size={16} />
        <span className="text-lg font-medium truncate">Hello, {firstName}</span>
      </div>

      {/* Right Section */}
      <div className="flex gap-2 sm:gap-3 sm:mr-3 w-full sm:w-auto justify-end items-center">
        <ModeToggle />

        {/* Notification */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="rounded-full">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <BellRing size={19} />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Notification</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-full sm:w-fit rounded shadow-sm shadow-muted"
            align="start"
            side="left"
          >
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                You have {notifications.length} new review postings!
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <DropdownMenuSeparator />
              <ScrollArea className="max-h-60 w-full" viewportRef={null}>
                {notifications.map((notification, index) => (
                  <div
                    key={index}
                    className="mb-4 grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0"
                  >
                    <span className="flex h-2 w-2 translate-y-1 rounded-full bg-sky-500" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {notification.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {notification.description}
                      </p>
                    </div>
                  </div>
                ))}
              </ScrollArea>
            </CardContent>
            <CardFooter>
              <Button className="w-full">View All Notifications</Button>
            </CardFooter>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Avatar className="w-8 h-8">
                    <AvatarImage
                      src="https://github.com/shadcn.png"
                      alt="@shadcn"
                    />
                    <AvatarFallback>AD</AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Profile</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-44 rounded"
            align="start"
            side="left"
            onClick={handleLogout}
          >
            <DropdownMenuLabel>Admin</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {/* LogoutConfirmation */}
      {isConfirmationDialogOpen && (
        <ConfirmationDialog
          title={"Confirmation"}
          cancelLabel={"No"}
          confirmLabel={"Yes"}
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirm}
          description={`Are you sure you want to Logout?`}
          variantType="default"
        />
      )}
    </div>
  );
};

export default Header;

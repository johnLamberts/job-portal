import {
  BadgeCheck,
  Building2,
  ChevronsUpDown,
  LogOut,
  Settings,
  Users,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "@/redux/slices/authSlice";
import { clientApi } from "@/services/axiosInstance";
import { useQueryClient } from "@tanstack/react-query";
import { IMainAccountProfileResponse } from "@/models/clientModels/IClientProfile";

interface NavUserProps {
  user?: IMainAccountProfileResponse;
}

export function NavUser({ user }: NavUserProps) {
  const { isMobile } = useSidebar();

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const role = localStorage.getItem("role");
  const displayProfile =
    role == "SubAccount"
      ? localStorage.getItem("subAcc_username")
      : "My Profile";

  const subFirstName = localStorage.getItem("subAcc_firstname");
  const subLastName = localStorage.getItem("subAcc_lastname");
  const subEmail = localStorage.getItem("subAcc_email");
  const subPositionTitle = localStorage.getItem("subAcc_positionTitle");
  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");

    // Call revoke token api
    await clientApi.post("/api/Auth/revoke-token", {
      refreshToken: refreshToken,
    });

    dispatch(logout());
    queryClient.clear();
    navigate("/client/login", { replace: true });
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-10 w-10 rounded-lg">
                <AvatarImage
                  src={user?.companyLogoUrl}
                  alt={user?.companyEmail}
                />
                <AvatarFallback className="rounded-lg">CN</AvatarFallback>
              </Avatar>
              {/* <div className="grid flex-1 text-left text-sm leading-tight"> */}
              <div className="flex flex-col flex-1 text-left text-sm leading-tight">
                <p className="truncate font-semibold text-lg">
                  {displayProfile}
                </p>
                <p>
                  {role == "SubAccount"
                    ? subPositionTitle
                    : "Account Information"}
                </p>
                {/* <span className="truncate text-xs">{user?.email}</span> */}
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage
                    src={user?.companyLogoUrl}
                    alt={user?.companyEmail}
                  />
                  <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {role == "SubAccount"
                      ? subFirstName + " " + subLastName
                      : user?.companyName}
                  </span>
                  <span className="truncate text-xs">
                    {role == "SubAccount" ? subEmail : user?.companyEmail}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => navigate("/client/account-verification")}
                className="cursor-pointer"
              >
                <BadgeCheck />
                Account Verification
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate("/client/main-account")}
                className="cursor-pointer"
              >
                <Building2 />
                Company Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => navigate("/client/sub-accounts")}
                className="cursor-pointer"
              >
                <Users />
                Sub Account
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => navigate("/client/account-setting")}
                className="cursor-pointer"
              >
                <Settings />
                Account Setting
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={handleLogout}>
              <LogOut />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

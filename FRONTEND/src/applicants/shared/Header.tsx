import { Link, useLocation, useNavigate } from "react-router-dom";
import defaultMaleProfile from "@/assets/default-profile-male.jpg";
import defaultFemaleProfile from "@/assets/default-profile-female.jpg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ReactNode,
  useEffect,
  useState,
  useMemo,
  useCallback,
  memo,
} from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  Languages,
  Mail,
  MailOpen,
  PocketIcon,
  Undo2,
} from "lucide-react";
import LoginDialog from "./Dialogs/LoginFormDialog";
import RegisterDialog from "./Dialogs/RegisterFormDialog";
import { logout } from "@/redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState, store } from "@/redux/store";
import { useQueryClient } from "@tanstack/react-query";
import { applicantApi } from "@/services/axiosInstance";
import { displayLoginModal } from "@/redux/slices/loginModalDialogSlice";
import AccountVerificationModal from "./Modals/AccountVerificationModal";
import SelectUserTypeDialog from "./Dialogs/SelectUserTypeDialog";
import ProfileRegistrationFormDialog from "./ProfileRegistrationFormDialog/ProfileRegistrationFormDialog";
import ProfileUpdateNotificationModal from "./Modals/ProfileUpdateNotification";
import MobileSideBar from "./MobileSideBar";
import Notification from "./Notification/Notification";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ports_userrole } from "@/helpers/signalr_ports";
import BadgeMessage from "@/components/badge_message";
import CompleteRegistrationDialog from "./ProfileRegistrationFormDialog/CompleteRegistrationDialog";
import { IUser } from "@/models/applicantModels/IUser";
import { US, KR, CN, JP } from "country-flag-icons/react/3x2";
import { setSiteLanguage } from "@/redux/slices/siteLanguageSlice";
import signalRService from "@/services/signalRService";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useTranslation } from "@/provider/translation-provider";

// prefetch route
  const prefetchRoute = (path: string) => {
    // This will trigger the lazy load
    // import(`@/applicants/${path}`).catch((e) => {
    // });
  };

// Language configuration
const LANGUAGES = [
  { value: "en", text: "English", icon: US },
  { value: "ko", text: "Korean", icon: KR },
  { value: "zh-CN", text: "Chinese", icon: CN },
  { value: "ja", text: "Japanese", icon: JP },
] as const;

// Helper function to determine active nav item
// Remove useState / useEffect with useMemo to eliminates unnecessary render
const getActiveNavItem = (pathname: string): string => {
  if (pathname === "/") return "/home";
  if (pathname.startsWith("/applicant/dashboard")) return "/dashboard";
  if (pathname.includes("/companies")) return "/companies";
  if (pathname.startsWith("/applicant/messages")) return "/messages";
  if (pathname.includes("/jobs")) return "/jobs";
  if (pathname.startsWith("/applicant/services")) return "/services";
  if (pathname.includes("applicant-guideline")) return "/applicant-guideline";
  if (pathname.includes("advertise-with-us")) return "/advertise-with-us";
  if (pathname.includes("announcements")) return "/announcements";
  if (pathname.includes("blog")) return "/blog";
  return "/applicant/profile";
};

const Header = () => {
  const { t } = useTranslation();

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  
  // Selectors
  const lang = useSelector((state: RootState) => state.siteLanguage);
  const auth = useSelector((state: RootState) => state.auth);

  const { accessToken: authenticated, role: userRole, user } = auth;

  // Memoize active nav item
  const activeNavItem = useMemo(
    () => getActiveNavItem(location.pathname),
    [location.pathname]
  );

  // Local state
  const [hasNewMsg, setHasNewMsg] = useState(false);
  const [isSelectUserTypeDialogOpen, setIsSelectUserTypeDialogOpen] = useState(false);
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);
  const [action, setAction] = useState<"login" | "register">("login");

  // Google Translate element reference
  const googleTranslateElement = useMemo(
    () => document.querySelector(".goog-te-combo") as HTMLSelectElement,
    []
  );

  

  // SignalR connection effect
  useEffect(() => {
    if (!userRole || !user?.id) return;

    let mounted = true;

    // TODO: Might affect the ongoing development, there's an error on import / fix it with camel-case / but double it 
    // on your local machine.

    const initializeSignalR = async () => {
      try {
        await signalRService.startConnection(
          "send-message",
          ports_userrole(String(userRole)).role
        );
        
        if (mounted) {
          signalRService.connectToUser(
            "msgBadgeConnection",
            "bullet-msg-badge-" + user.id
          );
          
          signalRService.receivesendBulletBadge((newArr) => {
            if (mounted) {
              const _newNotif = JSON.parse(newArr);
              setHasNewMsg(_newNotif.hasNewMsg);
            }
          });
        }
      } catch (error) {
        console.error("SignalR connection error:", error);
      }
    };

    initializeSignalR();

    return () => {
      mounted = false;
    };
  }, [userRole, user?.id]);

  // Google Translate language sync effect
  useEffect(() => {
    if (googleTranslateElement) {
      googleTranslateElement.value = lang.currentLang;
      googleTranslateElement.dispatchEvent(new Event("change"));
    }
  }, [lang.currentLang, googleTranslateElement]);

  // Handlers
  const handleOpenLoginDialog = useCallback(() => {
    dispatch(displayLoginModal());
  }, [dispatch]);

  const handleLogout = useCallback(async () => {
    try {
      const refreshToken = store.getState().auth.refreshToken;
      await applicantApi.post("/api/Auth/revoke-token", {
        refreshToken: refreshToken,
      });
      dispatch(logout());
      await queryClient.invalidateQueries();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Error occurred: ", error);
    }
  }, [dispatch, queryClient, navigate]);

  const handleClick_msgLink = useCallback(() => {
    setHasNewMsg(false);
    navigate("/applicant/messages");
  }, [navigate]);

  const handleOpenSelectUserTypeDialog = useCallback(
    (actionType: "login" | "register") => {
      setAction(actionType);
      setIsSelectUserTypeDialogOpen(true);
    },
    []
  );

  const handleOpenRegisterDialog = useCallback(() => {
    setIsRegisterDialogOpen(true);
  }, []);


  return (
    <div className="bg-secondary shadow-sm backdrop-blur z-20 border-b border-border py-3 px-1 md:px-0 sticky top-0 w-full">
      <div className="container mx-auto space-y-2">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col md:flex-row items-start gap-x-2">
            <h4 className="hidden md:block text-xs text-primary font-medium">
              {t("topPage.title")}
            </h4>
            <h4 className="block md:hidden text-xs text-primary font-medium w-[80%] sm:text-[0.45rem]">
              {t("topPage.title")}
            </h4>
          </div>
          
          {!authenticated && (
            <Link
              to={"/client/login"}
              className="hidden md:block text-sm font-semibold text-primary underline"
            >
              {t("topPage.bilingualJob")}
            </Link>
          )}

          <MobileSideBar
            authenticated={authenticated}
            userRole={userRole}
            activeNavItem={activeNavItem}
          />
        </div>

        {/* Main Navigation */}
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex gap-x-1 items-center">
            <PocketIcon className="text-primary" />
            <h3
              onClick={() => navigate("/")}
              className="cursor-pointer lg:text-2xl sm:text-sm font-bold text-primary"
            >
              {t("topPage.bilingualJob")}
            </h3>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex lg:items-center space-x-1 xl:space-x-4 text-xs xl:text-sm 2xl:text-base mx-2">
            {authenticated != null && userRole === "Applicant" ? (
              <NavLink to="/applicant/dashboard" active={activeNavItem === "/dashboard"}>
                {t("topPage.myPage")}
              </NavLink>
            ) : (
              <NavLink to="/" active={activeNavItem === "/home"}>
                {t("topPage.home")}
              </NavLink>
            )}

            {authenticated != null && userRole === "Applicant" && (
              <NavLink 
                to="/" 
                active={activeNavItem === "/home"}
                onClick={() => document.documentElement.scrollTo(0, 0)}
              >
                {t("topPage.home")}
              </NavLink>
            )}

            <NavLink to="/applicant/jobs" active={activeNavItem === "/jobs"}>
              {t("topPage.jobOpenings")}
            </NavLink>

            <NavLink to="/applicant/applicant-guideline" active={activeNavItem === "/applicant-guideline"}>
             {t("topPage.applicantGuide")}
            </NavLink>

            {auth.role !== "Applicant" && (
              <NavLink to="/applicant/advertise-with-us" active={activeNavItem === "/advertise-with-us"}>
                {t("topPage.advertiseWithUs")}
              </NavLink>
            )}

            <NavLink to="/applicant/companies" active={activeNavItem === "/companies"}>
              {t("topPage.hiringCompanies")}
            </NavLink>

            <NavLink to="/applicant/announcements" active={activeNavItem === "/announcements"}>
                {t("topPage.excitingNews")}
            </NavLink>

            <NavLink to="/blog" active={activeNavItem === "/blog"}>
              Blog
            </NavLink>
          </nav>

          {/* Auth Section */}
          {authenticated != null ? (
            auth.role === "Applicant" ? (
              <div className="flex gap-2">
                {/* <PageLangSelector
                  lang={lang.currentLang}
                  setLang={(e) => dispatch(setSiteLanguage({ currentLang: e }))}
                /> */}
                <LanguageSwitcher />
                <ApplicantAuth
                  handleLogout={handleLogout}
                  handleClick_msgLink={handleClick_msgLink}
                  authenticated={true}
                  activeNavItem={activeNavItem}
                  hasNewMsg={hasNewMsg}
                  user={user}
                />
              </div>
            ) : auth.role === "Client" ? (
              <div className="flex gap-2">
                <LanguageSwitcher />
                <ClientAuth />
              </div>
            ) : null
          ) : (
            <div className="flex gap-2">
              <LanguageSwitcher />
              <GuestAuth
                handleLoginClick={() => handleOpenSelectUserTypeDialog("login")}
                handleRegisterClick={() => handleOpenSelectUserTypeDialog("register")}
              />
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <SelectUserTypeDialog
        isOpen={isSelectUserTypeDialogOpen}
        onOpenChange={setIsSelectUserTypeDialogOpen}
        action={action}
        onRegisterAsApplicant={handleOpenRegisterDialog}
      />

      <LoginDialog />
      <RegisterDialog />
      <AccountVerificationModal />
      <ProfileRegistrationFormDialog />
      <CompleteRegistrationDialog />
      <ProfileUpdateNotificationModal />
    </div>
  );
};

// ============= SUB-COMPONENTS =============

type NavLinkProps = {
  to: string;
  active: boolean;
  children: ReactNode;
  onClick?: () => void;
};

const NavLink = memo(({ to, active, children, onClick }: NavLinkProps) => {
  const handleMouseEnter = useCallback(() => {
    // Prefetch route on hover
    prefetchRoute(to);
  }, [to]);

  return (
    <Link
      to={to}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      className={`box-border h-12 2xl:h-10 ${
        active
          ? "bg-primary text-white rounded-xl"
          : "text-primary relative hover:bg-gray-500/5 after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-0 after:duration-300 hover:after:w-full hover:cursor-pointer hover:animate-pulse"
      } px-3 py-2 font-medium text-center rounded-lg overflow-hidden`}
    >
      {children}
    </Link>
  )
});

NavLink.displayName = "NavLink";

type GuestAuthProps = {
  handleLoginClick: () => void;
  handleRegisterClick: () => void;
};

const GuestAuth = memo(({
  handleRegisterClick,
  handleLoginClick,
}: GuestAuthProps) => {
  const { t } = useTranslation();
  
  return <div className="flex items-center gap-2">
     <ModeToggle />
    <Button onClick={handleLoginClick} size="sm">Login</Button>
    <Button
      variant="outline"
      size="sm"
      className="border bg-background"
      onClick={handleRegisterClick}
    >
      {t("topPage.register")}
    </Button>
  </div>
});

GuestAuth.displayName = "GuestAuth";

type PageLangSelectorProps = {
  lang?: string;
  setLang: (lang: "en" | "ko" | "zh-CN" | "ja") => void;
};

// const PageLangSelector = memo(({ setLang, lang }: PageLangSelectorProps) => {
//   const [currentLang, setCurrentLang] = useState<ReactNode>(<Languages />);

//   const handleLanguageChange = useCallback((language: typeof LANGUAGES[number]) => {
//     setLang(language.value as "en" | "ko" | "zh-CN" | "ja");
//     setCurrentLang(<language.icon />);
//   }, [setLang]);
// });

export const PageLangSelector = ({ setLang, lang }: PageLangSelectorProps) => {
    const handleLanguageChange = useCallback((language: typeof LANGUAGES[number]) => {
    setLang(language.value as "en" | "ko" | "zh-CN" | "ja");
    setCurrentLang(<language.icon />);
  }, [setLang]);
  const [currentLang, setCurrentLang] = useState<ReactNode>(() => (
    <Languages />
  ));
  return (
    <div className="flex items-center gap-x-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" className="rounded-full">
            {currentLang}
            <ChevronDown className="ml-1 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={lang}>
            {LANGUAGES.map((language) => (
              <DropdownMenuRadioItem
                key={language.value}
                value={language.value}
                onClick={() => handleLanguageChange(language)}
              >
                <div className="flex gap-2 items-center">
                  <language.icon className="w-4 h-4" />
                  {language.text}
                </div>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

PageLangSelector.displayName = "PageLangSelector";

type ApplicantAuthProps = {
  handleClick_msgLink: () => void;
  hasNewMsg: boolean;
  activeNavItem: string;
  authenticated: boolean;
  user: IUser | null;
  handleLogout: () => void;
};

const ApplicantAuth = memo(({
  handleClick_msgLink,
  hasNewMsg,
  activeNavItem,
  authenticated,
  user,
  handleLogout,
}: ApplicantAuthProps) => {
  console.log(user);
  return (
  <div className="flex items-center space-x-3">
    <Notification />

    <Button
      variant="ghost"
      size="icon"
      className="relative"
      onClick={handleClick_msgLink}
    >
      {activeNavItem === "/messages" ? (
        <MailOpen size={18} />
      ) : (
        <Mail size={18} />
      )}
      <BadgeMessage
        setClassName="top-[24px] left-[20px]"
        hasNewMsg={hasNewMsg}
      />
    </Button>

    <div className="hidden lg:block">
      <ModeToggle />
    </div>

    <DropdownMenu>
      <DropdownMenuTrigger>
        <Avatar style={{ width: "32px", height: "32px" }}>
          <AvatarImage
            src={user?.avatarIcon}
            alt="User avatar"
            className="border border-border"
          />
          <AvatarFallback>
            <img
              src={
                user?.gender === 1 ? defaultMaleProfile : defaultFemaleProfile
              }
              alt="Default avatar"
            />
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[200px] rounded"
        align="end"
        side="bottom"
      >
        <DropdownMenuLabel>
          {authenticated ? user?.email : "User"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <Link to="/applicant/profile">
          <DropdownMenuItem>Profile</DropdownMenuItem>
        </Link>
        <Link to="/applicant/preferences">
          <DropdownMenuItem>Work Preferences</DropdownMenuItem>
        </Link>
        <Link to="/applicant/settings">
          <DropdownMenuItem>Settings</DropdownMenuItem>
        </Link>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
)
});

ApplicantAuth.displayName = "ApplicantAuth";

const ClientAuth = memo(() => {
  const navigate = useNavigate();
  
  return (
    <div
      className="flex gap-2 items-center text-green-800 hover:underline hover:cursor-pointer"
      onClick={() => navigate("/client/dashboard")}
    >
      Go back to dashboard <Undo2 />
    </div>
  );
});

ClientAuth.displayName = "ClientAuth";

export default Header;

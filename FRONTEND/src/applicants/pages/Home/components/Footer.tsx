import { Mail, Phone, PocketIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Facebook, Instagram, LinkedIn, YouTube, X } from "@mui/icons-material";
import { FaTiktok } from "react-icons/fa";
import { showClientRegisterDialog } from "@/redux/slices/clientRegisterDialogSlice";
import { Separator } from "@/components/ui/separator";
import { displayRegisterModal } from "@/redux/slices/registerModalDialogSlice";
import { RootState } from "@/redux/store";
import { ResponsiveParagraph } from "@/components/MediaQueryTextLabels/MediaQueryTextLabels";
import { useTranslation } from "@/provider/translation-provider";

const Footer = () => {
  const { t } = useTranslation();

  const isLoggedIn = useSelector((state: RootState) => state.auth.accessToken);
  const userRole = useSelector((state: RootState) => state.auth.accessToken);
  return (
    <section className="mt-8">
      <div className="flex flex-col gap-8 sm:flex-row mx-4 sm:mx-8 lg:mx-12 mb-8 justify-between">
        {/*Left*/}
        <div className="flex flex-col gap-6 sm:gap-8 items-center sm:items-start">
          <div className="flex flex-col items-center sm:items-start">
            <div className="flex items-center">
              <PocketIcon className="text-primary" size={36} />
              <p className="text-primary text-lg sm:text-2xl font-bold">
                Logo placeholder
              </p>
            </div>
            {/* Label */}
            <div className="flex items-center">
              <p className="text-primary text-lg sm:text-2xl text-center sm:text-left">
                Bilingual Job Portal...
              </p>
            </div>
          </div>

          {/*Socials*/}
          <div className="flex flex-col items-center sm:items-start">
            <p className="font-bold text-lg sm:text-2xl mb-2">{t("footer.getToKnowUs")}</p>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-2xl sm:text-3xl lg:text-4xl">
                <Facebook
                  fontSize="inherit"
                  className="hover:cursor-pointer"
                  sx={{ color: "#1877f2" }}
                />
              </div>
              <div className="text-2xl sm:text-3xl lg:text-4xl">
                <YouTube
                  fontSize="inherit"
                  className="hover:cursor-pointer"
                  sx={{ color: "#FF0000" }}
                />
              </div>
              <div className="text-2xl sm:text-3xl lg:text-4xl">
                <svg width={0} height={0}>
                  <linearGradient id="linearColors" x1={1} y1={0} x2={0} y2={1}>
                    <stop offset={0} stopColor="#c92bb7" />
                    <stop offset={1} stopColor="#fbd377" />
                  </linearGradient>
                </svg>
                <Instagram
                  fontSize="inherit"
                  className="hover:cursor-pointer"
                  sx={{ fill: "url(#linearColors)" }}
                />
              </div>
              <div className="text-2xl sm:text-3xl lg:text-4xl">
                <FaTiktok className="hover:cursor-pointer" />
              </div>
              <div className="text-2xl sm:text-3xl lg:text-4xl">
                <X fontSize="inherit" className="hover:cursor-pointer" />
              </div>
              <div className="text-2xl sm:text-3xl lg:text-4xl">
                <LinkedIn
                  fontSize="inherit"
                  className="hover:cursor-pointer"
                  sx={{ color: "#0077b5" }}
                />
              </div>
            </div>
          </div>
        </div>
        {/*Right*/}
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-12 xl:gap-16">
          <ForApplicant
            isLoggedIn={isLoggedIn ? true : false}
            userRole={userRole === "Client" ? "Client" : "Applicant"}
          />
          <ForEmployer
            isLoggedIn={isLoggedIn ? true : false}
            userRole={userRole === "Client" ? "Client" : "Applicant"}
          />
          <AboutUs />
          <ContactUs />
        </div>
      </div>
      <Separator orientation="horizontal" className="my-2 h-[2px] bg-black" />
      <div className="flex flex-col sm:flex-row justify-between mb-4 mx-2 sm:mx-4 lg:mx-8 items-center gap-4 sm:gap-2">
        {/*Copyright*/}
        <p className="text-sm sm:text-md lg:text-lg font-semibold text-center sm:text-left">
          {"© 2025 Bilingual Job. All Rights Reserved."}
        </p>
        {/*Terms*/}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 lg:gap-6 text-primary text-sm sm:text-md lg:text-lg">
          <p className="hover:cursor-pointer hover:underline whitespace-nowrap">
            {t("footer.termsConditions")}
          </p>
          <p className="hover:cursor-pointer hover:underline whitespace-nowrap">{t("footer.privacyPolicy")}</p>
        </div>
      </div>
    </section>
  );
};

type ForApplicantProps = {
  isLoggedIn: boolean;
  userRole?: "Client" | "Applicant";
};

const ForApplicant = ({ isLoggedIn, userRole }: ForApplicantProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  return (
    <div className="flex flex-col gap-2">
      <ResponsiveParagraph type="Header" className="font-bold">
        {t("footer.forApplicant")}
      </ResponsiveParagraph>
      <Link
        to={"/jobs"}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">{t("footer.browseJobs")}</ResponsiveParagraph>
      </Link>
      <Link
        to={""}
        onClick={() => {
          if (isLoggedIn) return;
          dispatch(displayRegisterModal());
        }}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">
          {t("footer.applicantRegistration")}
        </ResponsiveParagraph>
      </Link>
      <Link
        to={""}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">{t("applicantGuide.createResume")}</ResponsiveParagraph>
      </Link>
      <Link
        to={"/applicant-guideline"}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">
           {t("topPage.applicantGuide")}
        </ResponsiveParagraph>
      </Link>
      <Link
        to={"/announcements"}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">{t("footer.excitingNews")}</ResponsiveParagraph>
      </Link>
      <Link
        to={""}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">{t("footer.applicantFAQs")}</ResponsiveParagraph>
      </Link>
    </div>
  );
};

type ForEmployerProps = {
  isLoggedIn: boolean;
  userRole?: "Client" | "Applicant";
};

const ForEmployer = ({ isLoggedIn }: ForEmployerProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  return (
    <div className="flex flex-col gap-2">
      <ResponsiveParagraph type="Header" className="font-bold">
        {t("footer.forEmployer")}
      </ResponsiveParagraph>
      <Link
        to={"/advertise-with-us"}
        className="ml-4 text-amber-600 text-md xl:text-lg font-semibold hover:underline hover:cursor-pointer"
      >
        <ResponsiveParagraph type="Content">
         {t("footer.advertiseWithUs")}
        </ResponsiveParagraph>
      </Link>
      <Link
        to={"/client/login"}
        onClick={(e) => {
          if (isLoggedIn) {
            e.preventDefault();
            return;
          }
          dispatch(showClientRegisterDialog());
        }}
        className="ml-4 text-primary text-md xl:text-lg hover:underline hover:cursor-pointer"
      >
        <ResponsiveParagraph type="Content">
           {t("footer.employerRegistration")}
        </ResponsiveParagraph>
      </Link>
      <Link
        to={"/client/login"}
        onClick={(e) => {
          if (isLoggedIn) {
            e.preventDefault();
            return;
          }
        }}
        className="ml-4 text-primary text-md xl:text-lg hover:underline hover:cursor-pointer"
      >
        <ResponsiveParagraph type="Content">{t("footer.postJobAd")}</ResponsiveParagraph>
      </Link>
      <Link
        to={"/announcements"}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">{t("footer.excitingNews")}</ResponsiveParagraph>
      </Link>
      <Link
        to={""}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">{t("footer.employerFAQs")}</ResponsiveParagraph>
      </Link>
    </div>
  );
};

type AboutUsProps = {
  // isLoggedIn: boolean;
  // userRole?: "Client" | "Applicant";
};

const AboutUs = ({}: AboutUsProps) => {
  const { t} = useTranslation();
  return (
    <div className="flex flex-col gap-2">
      <ResponsiveParagraph type="Header" className="font-bold">
        {t("footer.aboutUs")}
      </ResponsiveParagraph>
      <Link
        to={""}
        className="ml-4 text-primary text-md xl:text-lg hover:underline"
      >
        <ResponsiveParagraph type="Content">
          {t("footer.aboutBilingualJob")}
        </ResponsiveParagraph>
      </Link>
    </div>
  );
};

type ContactUsProps = {
  // isLoggedIn: boolean;
  // userRole?: "Client" | "Applicant";
};

const ContactUs = ({}: ContactUsProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2">
      <ResponsiveParagraph type="Header" className="font-bold">
        {t("footer.contactUs")}
      </ResponsiveParagraph>
      <div className="flex flex-col gap-2 sm:gap-4">
        <div className="ml-4 text-primary text-md xl:text-lg">
          <p className="font-semibold">{t("footer.employer")}</p>
          <ResponsiveParagraph
            type="Content"
            className="flex gap-2 items-center break-all"
          >
            <Mail size={20} className="flex-shrink-0" />
            <span className="break-all">advertising@bilingual-job.com</span>
          </ResponsiveParagraph>
        </div>
        <div className="ml-4 text-primary text-md xl:text-lg">
          <p className="font-semibold">{t("footer.applicant")}</p>
          <ResponsiveParagraph
            type="Content"
            className="flex gap-2 items-center break-all"
          >
            <Mail size={20} className="flex-shrink-0" />
            <span className="break-all">support@bilingual-job.com</span>
          </ResponsiveParagraph>
        </div>
        <div className="ml-4 text-primary text-md xl:text-lg">
          <p className="font-semibold">{t("footer.billing")}</p>
          <ResponsiveParagraph
            type="Content"
            className="flex gap-2 items-center break-all"
          >
            <Mail size={20} className="flex-shrink-0" />
            <span className="break-all">billing@bilingual-job.com</span>
          </ResponsiveParagraph>
        </div>
        <ResponsiveParagraph
          type="Content"
          className="flex gap-2 items-center text-primary ml-4"
        >
          <Phone className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
          <span className="whitespace-nowrap">(+63) 9176381 951</span>
        </ResponsiveParagraph>
      </div>
    </div>
  );
};

export default Footer;

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Mail, ShieldAlert, X } from "lucide-react";
import { ReactNode, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

type Props = { country: string; backGroundElement: ReactNode };

const NotVerifiedPage = ({ country, backGroundElement }: Props) => {
  useEffect(() => {
    // 1. Save the current body overflow style
    const originalStyle = window.getComputedStyle(document.body).overflow;

    // 2. Apply overflow: hidden to disable scrolling
    document.body.style.overflow = "hidden";

    // 3. Cleanup function: runs when the component unmounts (modal is closed/removed)
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []); // Empty dependency array means this runs only on mount and unmount
  const navigate = useNavigate();
  return (
    <>
      {/*Render BackGround Page */}
      {backGroundElement}
      <div
        className="absolute  inset-0 z-50 bg-black/50 flex items-start justify-center pt-20
     font-sans overflow-y-auto"
      >
        {/* <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans"> */}
        <Card className="w-full max-w-full sm:max-w-lg mx-auto text-center p-6 rounded-2xl shadow-md">
          <div className="flex justify-end">
            <button
              className=""
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(-1);
              }}
            >
              <X size={18} className="text-slate-400" />
            </button>
          </div>

          <CardHeader>
            <CardTitle className="text-xl font-bold">
              Welcome to Bilingualjob, Ninjobs Philippines Inc.!
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Just a few more steps! Your account's almost ready, and we're
              thrilled to have you join us.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Dive in and start exploring all the tools and features that await.
            </p>
          </CardHeader>

          <CardContent className="space-y-4 text-sm md:text-base text-justify">
            {country.toUpperCase() !== "PHILIPPINES" ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-4 text-left">
                <ShieldAlert className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-800">
                    Watch out!
                  </h3>
                  <p className="text-sm text-red-700 mt-1">
                    Our admin team will be reaching out shortly to gather
                    details or documents to speed up your account verification
                    process. Hang tight—we'll be with you soon!
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-4 text-left">
                <ShieldAlert className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-red-700 mt-1">
                    If you already have submitted your company documents to get
                    verified, kindly wait for the update from our admin
                  </p>
                </div>
              </div>
            )}
            {/* <Button asChild className="w-full mt-4"> */}
            {/* <Link to="/client/account-verification">Verify my Account</Link> */}
            {/* </Button> */}

            <br />
            <div className="tex-left text-gray-500 text-sm">
              <p className="font-semibold text-sm text-muted-foreground mt-2">
                Here are some quick links to help you with your journey.
              </p>
            </div>
            <div className="flex flex-col items-center justify-center">
              <ul className="space-y-1 mb-4">
                <li>
                  <a
                    href="#"
                    className="text-sm  text-blue-600 hover:text-blue-800 transition-colors duration-200"
                  >
                    How to verify my account?
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm  text-blue-600 hover:text-blue-800 transition-colors duration-200"
                  >
                    How to avail advertisement plans?
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm  text-blue-600 hover:text-blue-800 transition-colors duration-200"
                  >
                    What are the advertisement features that I can enjoy?
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm  text-blue-600 hover:text-blue-800 transition-colors duration-200"
                  >
                    How to be a Premium Member?
                  </a>
                </li>
              </ul>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>If you ever need help, our support team is just a click away:</p>
            <a
              href="mailto:advertising@bilingual-job.com"
              className="flex items-center gap-2 text-blue-600 hover:underline"
            >
              <Mail size={16} /> advertising@bilingual-job.com
            </a>
            <p className="mt-2 font-medium">We’re glad you’re here!</p>
          </CardFooter>
        </Card>
      </div>
    </>
  );
};

export default NotVerifiedPage;

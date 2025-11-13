//[Current]
//--Last Date Modif: 2025-09-15
//--Mdif by: Jason Labenia
//[Recent]
//--Date: 2025-09-15
//--Name: Jason Labenia
//--Purpose
//Change note(version):
//--0.0[25-09-15];

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link, replace, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { options } from "@fullcalendar/core/preact.js";

type Props = {
  //   redirectTo: string;
};

const Unauthorized = ({}: Props) => {
  const location = useLocation();
  const previousPath = location.pathname + location.search;

  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-2);
  };

  const text = "Sorry".split("");
  return (
    <div className="w-full h-screen flex justify-center items-center bg-gray-100 p-4">
      <Card className="w-full max-w-lg p-8 shadow-xl text-center rounded-2xl bg-white/90 backdrop-blur-s">
        <CardHeader className="flex flex-col items-center">
          <div className="flex flex-col items-center space-y-2 mb-4">
            <span className="text-6xl animate-bounce-slow">🙁</span>
            <h1 className="text-4xl font-semibold text-emerald-800">Sorry</h1>
          </div>
          <CardTitle className="text-lg font-normal text-gray-700">
            You don't currently have permission to access this page.
          </CardTitle>
        </CardHeader>
        <CardContent className="w-full flex flex-col items-center gap-6 mt-6">
          <CardDescription className="text-base text-gray-600 leading-relaxed">
            Please contact your company's main account handler for access
            authorization. Thank you!
          </CardDescription>
          <Button onClick={handleBack}>Back</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Unauthorized;

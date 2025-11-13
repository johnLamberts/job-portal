import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React from "react";
import { useNavigate } from "react-router-dom";

type Props = {};

const Verification = (props: Props) => {
  const navigate = useNavigate();
  return (
    <div className="w-full h-screen flex justify-center items-center">
      <Card className="w-[40%]">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            Please check your{" "}
            <span
              className="underline"
              onClick={() => {
                navigate("/dashboard");
              }}
            >
              email
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full flex flex-col justify-center items-center gap-3 text-center">
            <CardDescription className="text-center text-base">
              We've sent a verification link to{" "}
              <span className="font-bold">yourcompany@company.com</span>
            </CardDescription>
            <CardDescription className="text-xl font-bold">
              Thank you!
            </CardDescription>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Verification;

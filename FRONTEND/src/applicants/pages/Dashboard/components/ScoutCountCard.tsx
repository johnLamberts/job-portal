import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { _applicantJobService } from "@/services/applicant/JobService";
import { useQuery } from "@tanstack/react-query";
import { UserCheck } from "lucide-react";
import React from "react";

type Props = {};

const ScoutCountCard = (props: Props) => {
  // Implement use query here to fetch scout count

  return (
    <>
      <Card className="hover:border-primary">
        <CardHeader className="">
          <div className="flex justify-between items-center">
            <CardTitle>Total Scouts</CardTitle>
            <UserCheck size={20} className="text-muted-foreground" />
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex justify-center items-center">
            <h2 className="text-3xl font-bold">
              {new Intl.NumberFormat("en-US").format(38)}
            </h2>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <CardDescription className="text-muted-foreground font-medium">
            Employers scouted you
          </CardDescription>
        </CardFooter>
      </Card>
    </>
  );
};

export default ScoutCountCard;

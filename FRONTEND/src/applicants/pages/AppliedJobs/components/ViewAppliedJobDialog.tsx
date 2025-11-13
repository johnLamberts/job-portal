import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDate } from "@/helpers/dateFormatter";

import { Dot } from "lucide-react";

import { useState } from "react";

const jobDetail = {
  id: 1,
  title: "Software Engineer",
  description: "Develop and maintain web applications.",
  detailedDescription:
    "As a Software Engineer, you will be responsible for developing and maintaining web applications. You will work closely with cross-functional teams to define, design, and ship new features. The role requires strong technical skills, a knack for problem-solving, and an understanding of best practices in software development.",
  date: "2024-11-11",
  location: "San Francisco, CA",
  salary: "$100,000 - $120,000",
  employmentType: "Full-time",
  companyName: "Tech Innovations Inc.",
  companyLogo:
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", // Add a real URL for the company logo
};

interface JobDetailsDialogProps {
  jobIdToView: number | null;
  isOpen: boolean;
  onClose: (open: boolean) => void;
  //   jobDetail: Job | null;
}

const ViewAppliedJobDialog = ({
  jobIdToView,
  isOpen,
  onClose,
}: JobDetailsDialogProps) => {
  const [isWithdrawJobDialogOpen, setIsWithdrawJobDialogOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[calc(100vh-30px)] bg-secondary p-5 pr-0 rounded">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Job Details</DialogTitle>
        </DialogHeader>
        <ScrollArea className="md:h-[calc(100vh-130px)] pr-5">
          <Card className="">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <CardTitle className="text-xl font-bold">
                    {jobDetail.title}
                  </CardTitle>
                  <div className="flex items-center">
                    <img
                      src={jobDetail.companyLogo}
                      alt={`${jobDetail.companyLogo} logo`}
                      className="h-5 w-5 rounded-full mr-2"
                    />
                    <div className="">
                      <CardDescription className="text-base text-muted-foreground font-semibold hover:underline cursor-pointer">
                        {jobDetail.companyName}
                      </CardDescription>
                    </div>
                  </div>
                </div>
                <CardDescription>
                  Date Posted: {formatDate(jobDetail.date)}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex justify-between items-center">
                <CardDescription className="">
                  <span className="font-semibold">Location:</span>{" "}
                  {jobDetail.location}
                </CardDescription>
              </div>

              <CardDescription className="">
                <span className="font-semibold">Work Set-up: </span> Work From
                Home
              </CardDescription>

              <CardDescription className="">
                <span className="font-semibold">Working Schedule: </span>{" "}
                Dayshift
              </CardDescription>

              <CardDescription className="">
                <span className="font-semibold">Working Time: </span>8:00 AM -
                5:00 PM Philippine Time
              </CardDescription>

              <CardDescription className="">
                <span className="font-semibold">Days Off: </span>Weekend
              </CardDescription>

              <CardDescription className="">
                <span className="font-semibold">Required Language: </span>
                Japanese
              </CardDescription>

              <CardDescription className="">
                <span className="font-semibold">Employment Type: </span>
                Permanent Full-time
              </CardDescription>

              <CardDescription className="">
                <span className="font-semibold">Salary: </span>Php 60,000 -
                70,000 Monthly
              </CardDescription>

              {/* Quaifications */}
              <CardDescription className="mt-4 font-semibold">
                Qualifications/Requirements:
              </CardDescription>

              <div className="flex flex-col">
                <div className="flex items-center">
                  <Dot />
                  <CardDescription>
                    Filipino who can speak Japanese
                  </CardDescription>
                </div>

                <div className="flex items-center">
                  <Dot />
                  <CardDescription>
                    Filipino who can speak Japanese
                  </CardDescription>
                </div>

                <div className="flex items-center">
                  <Dot />
                  <CardDescription>
                    Filipino who can speak Japanese
                  </CardDescription>
                </div>

                <div className="flex items-center">
                  <Dot />
                  <CardDescription>
                    Filipino who can speak Japanese
                  </CardDescription>
                </div>

                <div className="flex items-center">
                  <Dot />
                  <CardDescription>
                    Filipino who can speak Japanese
                  </CardDescription>
                </div>
              </div>

              {/* Job Description */}

              <CardDescription className="mt-4 font-semibold">
                Job Description:
              </CardDescription>

              <div className="flex flex-col">
                <ul className="list-disc ml-7">
                  <li>
                    <CardDescription>
                      Lorem ipsum dolor sit amet consectetur adipisicing elit.
                      Magnam vitae consequatur perspiciatis ex dolorum suscipit?
                    </CardDescription>
                  </li>

                  <li>
                    <CardDescription>
                      Lorem ipsum dolor sit amet consectetur adipisicing elit.
                      Repellat, provident.
                    </CardDescription>
                  </li>
                  <li>
                    <CardDescription>
                      Lorem ipsum dolor sit amet consectetur adipisicing elit.
                      Magnam vitae consequatur perspiciatis ex dolorum suscipit?
                    </CardDescription>
                  </li>

                  <li>
                    <CardDescription>
                      Lorem ipsum dolor sit amet consectetur adipisicing elit.
                      Repellat, provident.
                    </CardDescription>
                  </li>
                  <li>
                    <CardDescription>
                      Lorem ipsum dolor sit amet consectetur adipisicing elit.
                      Magnam vitae consequatur perspiciatis ex dolorum suscipit?
                    </CardDescription>
                  </li>
                </ul>
              </div>

              {/* Benefits */}

              <CardDescription className="mt-4 font-semibold">
                Benefits:
              </CardDescription>

              <div className="flex flex-col">
                <ul className="list-disc ml-7">
                  <li>
                    <CardDescription>Health Card (HMO)</CardDescription>
                  </li>

                  <li>
                    <CardDescription>SSS</CardDescription>
                  </li>
                  <li>
                    <CardDescription>PhilHealth</CardDescription>
                  </li>

                  <li>
                    <CardDescription>Pag-ibig</CardDescription>
                  </li>
                  <li>
                    <CardDescription>13th Month Pay</CardDescription>
                  </li>

                  <li>
                    <CardDescription>Leave Credits</CardDescription>
                  </li>

                  <li>
                    <CardDescription>Performance Credits</CardDescription>
                  </li>

                  <li>
                    <CardDescription>Free Accommodation</CardDescription>
                  </li>
                </ul>
              </div>
            </CardContent>

            {/* <CardFooter className="flex justify-end">
              <div className="flex justify-end space-x-3">
                <Button
                  variant="destructive"
                  onClick={() => setIsWithdrawJobDialogOpen(true)}
                >
                  Withdraw Application
                </Button>
              </div>
              <WithdrawDialog
                isOpen={isWithdrawJobDialogOpen}
                onOpenChange={setIsWithdrawJobDialogOpen}
                onWithdraw={() => onClose(true)}
              />
            </CardFooter> */}
          </Card>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ViewAppliedJobDialog;

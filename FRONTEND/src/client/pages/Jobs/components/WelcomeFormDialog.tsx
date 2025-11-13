//[Current]
//--Last Date Modif: 2025-09-15
//--Mdif by: Jason Labenia
//[Recent]
//--Date: 2025-09-15
//--Name: Jason Labenia
//--Purpose
//Change note(version):
//--0.0[25-09-15];

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

type Props = {
  //   redirectTo: string;
  open: boolean;
};

const quickLinks = [
  { label: "How to verify my account?", href: "#" },
  { label: "How to avail advertisement plans?", href: "#" },
  { label: "What are the advertisement features that I can enjoy?", href: "#" },
  { label: "How to be a Premium Member?", href: "#" },
];

const WelcomeFormDialog = ({ open }: Props) => {
  return (
    <Dialog open={open}>
      <DialogContent className="max-w-lg rounded-2xl shadow-xl bg-white p-6 sm:p-8">
        <DialogHeader className="flex flex-row justify-between items-center">
          <DialogTitle className="text-xl font-bold text-gray-800">
            Welcome to Bilingualjob, Ninjobs Philippines Inc.!
          </DialogTitle>
          <DialogClose asChild>
            console.log("Welcome form dialog has been triggered");
            alert("msg!");
            <button className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"></button>
          </DialogClose>
        </DialogHeader>

        <DialogDescription className="prose prose-sm text-gray-600 max-w-none space-y-4">
          <p>
            Just a few more steps! Your account’s almost ready, and we’re
            thrilled to have you join us.
          </p>
          <p>
            Dive in and start exploring all the tools and features that await.
          </p>

          <p className="font-medium text-gray-700 bg-emerald-50 border border-emerald-100 p-3 rounded-lg">
            🔔 Watch out! Our admin team will be reaching out shortly to gather
            any details or documents needed to speed up your account
            verification process. Hang tight— we’ll be with you soon!
          </p>

          <div>
            <p className="font-medium text-gray-700 mb-2">
              Here are some quick links to help you with your journey:
            </p>
            <ul className="list-disc list-inside space-y-1 text-emerald-700">
              {quickLinks.map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.href}
                    className="underline hover:text-emerald-800 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <p>
            If you ever need help or have questions, our support team is just a
            click away. You can also email us at{" "}
            <a
              href="mailto:advertising@bilingual-job.com"
              className="text-emerald-700 underline hover:text-emerald-800"
            >
              advertising@bilingual-job.com
            </a>
          </p>
        </DialogDescription>

        <DialogFooter className="mt-6 flex justify-end">
          <Button className="rounded-full px-6">Got it</Button>
        </DialogFooter>

        <p className="text-center text-sm text-gray-500 mt-4">
          We’re glad you’re here!
        </p>
      </DialogContent>
    </Dialog>
  );
};

export default WelcomeFormDialog;

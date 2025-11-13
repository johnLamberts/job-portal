/*******************************************************************************
     Copyright (c) JK All rights reserved.

     FILE NAME: BannerManagement.tsx
     MODULE NAME:  Client Banner
     CREATED BY: OFFSHORE-ARMAND
     DATE CREATED: 2024.12.10
     REVISION HISTORY :

     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.04.23     OFFSHORE-ARMAND       Initial Draft
*******************************************************************************/
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Form
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar, Mail } from "lucide-react";
import React, { useState,useEffect } from "react";
import BannerCalendar from "./BannerCalendar";

import { object, z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getCalendarDate } from "@/services/client/Banner/ServicesBanner";
import BannerPreviewDialog from "./BannerPreviewDialog";
import CalendarPrime from "./CalendarPrime";
interface CalendarEvent {
  id : number;
  title: string;
  start: string;
  end: string;
  allDay : boolean;
  color: string;
}

type Props = {
  repostId: number;
  action: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};
const AddNewBanner = ({repostId,action, isOpen, onOpenChange}: Props) => {
const [isBannerCalendarDialog, setIsBannerCalendarDialog] = useState(false);

const [valid_from, setvalid_from] = useState("");
const [noMonths, setnoMonths] = useState(0);
const handleChildData = (data : object) => {
  setvalid_from(data.validFrom);
  setnoMonths(data.noMonths);
};


interface HighlightDate {
  year : number,
  month : number,
  day : number,
  availability : number
}


const [preview, setPreview] = useState<string | null>(null);

const [isBannerPreviewDialogOpen, setIsBannerPreviewDialogOpen] =useState({});

  const [viewedBanner, setViewedBanner] = useState("");
  const [setFormObj, getFormObj] = useState({});

//#region PREVIEW BUTTON
const [btnPrevIsDisable, setBtnPrevIsDisable] = useState(true);
//#endregion


//#region Upload Image
const [_file, checkFileValue] = useState(false);

useEffect(() => {
  
  if(_file && valid_from != "") {
    setBtnPrevIsDisable(false);
    form.setValue("valid_from", valid_from);
    form.setValue("noMonths", Number(noMonths));
    console.log(form.getValues());
    
  }
  else {
    //setBtnPrevIsDisable(true);
  }
}, [valid_from,_file,noMonths]);
// useEffect(() => {
//   console.log(valid_from);
  
// }, [valid_from]);
  const CompanyProfileRegisterFormSchema = z
    .object({
      BannerFilePath: z.instanceof(File).optional(),
      valid_from: z.string(),
      noMonths: z.number(),
      id: z.number(),
    });
  type RegistrationFormValues = z.infer<typeof CompanyProfileRegisterFormSchema>;
  const form = useForm<RegistrationFormValues>({
      resolver: zodResolver(CompanyProfileRegisterFormSchema),
      defaultValues: {
        BannerFilePath: undefined,
        valid_from : valid_from,
        noMonths : noMonths,
        id : 0,
      },
  });

  useEffect(() => {
    form.setValue("id", repostId);
  }, [repostId]);

  const [highlightDates,sethighlightDates] = useState<HighlightDate[]>([
    { 
      year : 2025,
      month : 3,
      day : 10,
      availability : 1
    },
    { 
      year : 2025,
      month : 3,
      day : 11,
      availability : 0
    },
    { 
      year : 2025,
      month : 3,
      day : 5,
      availability : 0
    },
    { 
      year : 2025,
      month : 3,
      day : 12,
      availability : 0
    },
  ]);
  
  const handleFileChange = (file: File | undefined) => {
    
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
  
    if (!allowedTypes.includes(file.type)) {
      setBtnPrevIsDisable(true);
      toast.error("Invalid file type: Only .jpeg, .jpg, or .png allowed", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      return;
    }
    setPreview(URL.createObjectURL(file));
    form.setValue("BannerFilePath", file);
    checkFileValue(true);
    setBtnPrevIsDisable(false);
  };
const onSubmit = (data: RegistrationFormValues) => {
  getFormObj(data)
  setIsBannerPreviewDialogOpen({
    isopen : true,
    valid_from : valid_from,
    period_no : noMonths,
    form : data,
    imgsrc : preview
  });
};


console.error(form.formState.errors)
//#endregion

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle> Post Your New Banner</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          <div className="flex justify-between">
            <div>
              You have{" "}
              <span className="text-foreground font-semibold">
                6 banner credits
              </span>{" "}
              left.
            </div>
            <Button 
                variant="default"
                onClick={(e) => {
                  e.preventDefault();
                  getCalendarDate().then(function(d){
                    sethighlightDates(d.data)
                    setIsBannerCalendarDialog(true);
                    
                  });
                  //setIsBannerCalendarDialog(true);
                }}
              >
                <Calendar size={18} className="mr-2" />
                Choose Schedule
            </Button>
          </div>
        </DialogDescription>
        
        {/* Email Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4 text-foreground">
            <div className="flex flex-col">
              <Label
                htmlFor="subject"
                className="text-sm font-medium text-muted-foreground "
              >
                Banner:
              </Label>
              <Input id="picture" type="file" 
              onChange={(e) => {
                const file = e.target.files ? e.target.files[0] : undefined;
                (file as any).fileType = ".jpg";
                handleFileChange(file);
              }}
              />
            </div>

            <div className="flex justify-end space-x-2 mt-4">
            <Button
                disabled={btnPrevIsDisable}
                type="submit"
            >
                Preview
              </Button>
              
              {/* Alert Dialog Confirmation */}
              <Button
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  
                  onOpenChange(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
      <Dialog open={isBannerCalendarDialog} onOpenChange={setIsBannerCalendarDialog}>
        <DialogContent className="max-w-[24%]">
          <DialogHeader>
            <DialogTitle>Select Your Schedule</DialogTitle>
            <DialogDescription className="text-muted-foreground">

            </DialogDescription>
          </DialogHeader>
          
          <div className="">
              <CalendarPrime
              highlightDates={highlightDates}
              valid_from={setvalid_from}
              monthsNo={setnoMonths}
              openDatePicker={setIsBannerCalendarDialog}
            ></CalendarPrime>
          </div>
        </DialogContent>
      </Dialog>
      <BannerPreviewDialog
            isOpen={isBannerPreviewDialogOpen}
            onOpenChange={setIsBannerPreviewDialogOpen}
          />
    </Dialog>
  );
};

export default AddNewBanner;

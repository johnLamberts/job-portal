import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

import { Separator } from "@/components/ui/separator";

import ComboBoxCountry from "./ComboBoxCountry";
import { DialogDescription } from "@/components/ui/dialog";

type Props = {};

const VerifyAccount = (props: Props) => {
  const [selectedCountry, setSelectedCountry] = React.useState("");

  const [files, setFiles] = useState<File[] | undefined[]>([])

  return (
    <div>
      {" "}
      <div className="mb-4">
        <div className="">
          <div className="mb-1">
            <Label>Please specify your country</Label>
          </div>
          <ComboBoxCountry
            onSelectCountry={(value) => setSelectedCountry(value)}
          />
        </div>
      </div>
      <section className="grid grid-cols-2"></section>
      {selectedCountry === "1" ? (
        <>
          <div className="flex flex-col gap-2">
            <div className="">
              <div className="flex flex-col gap-1 mb-2">
                <Label className="flex items-center mr-2">
                  BIR 2303 &#40;Tax&#41;
                  <Label className="text-red-400 ">&nbsp;*</Label>
                </Label>
                <Label className="text-xs flex items-center mr-2 italic text-gray-400">
                  Max upload file size: 5MB
                </Label>
              </div>
              <Input id="fileBir" type="file" className="border rounded" onChange={(e) => {
                const file = e.target.files ? e.target.files[0] : undefined;
              }} />
            </div>
          </div>
          <Separator className="my-6 " />
          {/* BUSINESS PERMIT */}
          <div className="mb-4">
            <div className="flex flex-col gap-1  mb-2">
              <Label className="flex items-center mr-2">
                Business Permit
                <Label className="text-red-400 ">&nbsp;*</Label>
              </Label>
              <Label className="text-xs flex items-center mr-2 italic text-gray-400">
                Max upload file size: 5MB
              </Label>
            </div>
            <Input id="fileBir" type="file" accept="application/pdf" className="border rounded" onChange={(e) => {
                const file = e.target.files ? e.target.files[0] : undefined;
              }}  />
          </div>

          <Separator className="my-6 " />

          <div className="mb-4">
            <div className="flex flex-col gap-1 mb-2">
              <Label className="">
                POEA/DOLE License{" "}
              </Label>
              <Label className="text-xs flex items-center mr-2 italic text-gray-400">
                {/* Maximum upload file size: 5MB */}
                (If you are a recruitment company, please upload your DOLE/POEA
                License)
              </Label>
            </div>
            <Input id="fileBir" type="file" className="border rounded" />
          </div>
          <Separator className="my-6 " />
        </>
      ) : (
        <>
          <div className="text-center">
            {selectedCountry !== "" ? (
              <div className="h-[200px] flex justify-center items-center">
                <DialogDescription className="italic">
                  We will be contacting you.
                </DialogDescription>
              </div>
            ) : (
              <></>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default VerifyAccount;

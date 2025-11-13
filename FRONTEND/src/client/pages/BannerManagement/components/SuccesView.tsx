/*******************************************************************************
     Copyright (c) JK All rights reserved.

     FILE NAME: BannerManagement.tsx
     MODULE NAME:  Client Banner
     CREATED BY: OFFSHORE-ARMAND
     DATE CREATED: 2024.12.10
     REVISION HISTORY :

     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.04.23     OFFSHORE-ARMAND       Initial Draft
     100-00-01   1     2025.06.17     OFFSHORE-ARMAND       Modify
*******************************************************************************/
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle } from "lucide-react";
import React, { useState, useEffect } from "react";
import SignalRService from "@/services/signalRService";
import {useConfetti} from "@/hooks/use-confetti";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";

type Props = {
  isOpen: boolean;
  triggerConfetti: boolean;
  onOpenChange: (open: boolean) => void;
  setTriggerConfetti: (open: boolean) => void;
};

const SuccesView = ({ isOpen, onOpenChange,triggerConfetti ,setTriggerConfetti}: Props) => {
  //#region USE STATE
  const [_postBanner, settBanner] = useState("");
  const navigate = useNavigate();
  //#endregion

  useEffect(() => {
    if(isOpen) {
      setConfettiKey(Date.now());
      setTimeout(() => {
        setConfettiKey(Date.now());
      }, 900);
    }
  }, [isOpen]);

  const handleClickNavigate = () => {
      navigate("/");
  }

  const [confettiKey, setConfettiKey] = useState<number>(0);
  const canvasRef = useConfetti(confettiKey);
  return (
    <div>
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <Card className="w-full max-w-lg p-6 mt-3 border-none">
          <CardHeader className="flex items-center justify-center">
            <CheckCircle className="text-green-600 w-12 h-12 mr-2" />
            <CardTitle className="text-3xl font-bold text-green-600">
              Congratulations!
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700 mt-4 space-y-2">
            <p className="text-center text-muted-foreground">
              Your Banner Ads has Been Successfully Posted!!
            </p>
          </CardContent>
          <CardFooter className="flex justify-center gap-4 mt-4">
            <Button
              onClick={handleClickNavigate}
            >
              Preview Live Banner
            </Button>
          </CardFooter>
        </Card>
      </DialogContent>
    </Dialog>
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 1000,
      }}
    />
    </div>
  );
};

export default SuccesView;

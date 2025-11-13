import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MonitorUp, Upload } from "lucide-react"
import exampleImage from '@/assets/SAMPLE RESUME.png'
import { useState } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
 


type Props = {
    isOpen: boolean;
    onOpenChange: (open:boolean) => void;
}

const ResumePreviewDialog = ({isOpen, onOpenChange}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
    
    <DialogContent className="h-[calc(100vh-20px)]  p-2">
        <ScrollArea className="h-[calc(100vh-40px)]">
            <div className="h-[calc(100vh-30px)] rounded bg-contain bg-center bg-no-repeat"   style={{
                backgroundImage: `url(${exampleImage})`,
            }}>
                
            </div>
        </ScrollArea>
        
        
   
    </DialogContent>
  </Dialog>
  )
}

export default ResumePreviewDialog
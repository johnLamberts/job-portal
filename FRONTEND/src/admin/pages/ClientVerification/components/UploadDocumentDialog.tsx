import { Button } from "@/components/ui/button";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import EmailConfirmationDialogModal from "./EmailConfirmationDialogModal";

interface UploadDocumentDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const UploadDocumentDialog = ({isOpen, onOpenChange}: UploadDocumentDialogProps) => {

    const [isAlertConfirmationOpen, setIsAlertConfirmationOpen] = useState<boolean>(false);

    function handleEmailSubmission(): void {
        setIsAlertConfirmationOpen(false);
        onOpenChange(false)
    }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
    <DialogTitle>Upload Client Documents</DialogTitle>

        {/* Upload Document Form */}
<form className="space-y-4 mt-4 text-foreground">
    
    <div className="flex flex-col gap-3">
        <Label htmlFor="bir" className="text-sm font-medium text-muted-foreground">
            BIR:
        </Label>
        <Input
            id="bir"
            type="file"        
            
            className=""
        />
    </div>

    <div className="flex flex-col gap-3">
        <Label htmlFor="businessPermit" className="text-sm font-medium text-muted-foreground">
            Business Permit:
        </Label>
        <Input
            id="businessPermit"
            type="file"        
            
            className=""
        />
    </div>
    
    {/* Send and Cancel Buttons */}
    <div className="flex justify-end space-x-2 mt-4">    
        {/* Alert Dialog Confirmation */}        
        <Button variant="ghost" onClick={(e) => {
            e.preventDefault()
            onOpenChange(false)
            }}>
            Cancel
        </Button>

        <Button variant="default" onClick={(e) => { 
            e.preventDefault()
            setIsAlertConfirmationOpen(true)
            /* Logic to send email */
                // setIsAlertConfirmationOpen(true)
            }}>            
            Save
        </Button>
    </div>
</form>

</DialogContent>    
<EmailConfirmationDialogModal isOpen={isAlertConfirmationOpen} onOpenChange={setIsAlertConfirmationOpen} onConfirmAction={handleEmailSubmission}/>
</Dialog>
  )
}

export default UploadDocumentDialog
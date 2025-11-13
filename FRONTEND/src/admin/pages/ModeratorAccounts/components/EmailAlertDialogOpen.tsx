import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Package } from "lucide-react";

interface EmailAlertDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const EmailAlertDialogOpen = ({isOpen, onOpenChange}: EmailAlertDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle className="mb-3">
            Account Verification
        </DialogTitle>
        <DialogDescription className="text-center flex justify-center items-center gap-3 text-muted-foreground">            
            An account verification link was sent in the email. Thank you.</DialogDescription>
                                                
            <DialogFooter className='w-full'>                    
            <div className="flex justify-center space-x-2 mt-6">                                        
                    <Button variant="outline" className='' onClick={(e) => {
                    e.preventDefault()                        
                        onOpenChange(false)
                        }}>
                        Dismiss
                    </Button>
                </div>
            </DialogFooter>
                
            

    </DialogContent>    

    </Dialog>
  )
}

export default EmailAlertDialogOpen
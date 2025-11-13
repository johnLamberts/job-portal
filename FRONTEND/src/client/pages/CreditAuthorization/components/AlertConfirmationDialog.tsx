import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Mail, ThumbsUp } from "lucide-react";

type Props = {
    isOpen: boolean;
    onOpenChange: (open:boolean) => void;
}

const AlertConfirmationDialog = ({isOpen, onOpenChange}: Props) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogTrigger>
             
            </AlertDialogTrigger>
            <AlertDialogContent >
                <AlertDialogHeader>
                <AlertDialogTitle>Confirm Authorization Update</AlertDialogTitle>
                <AlertDialogDescription>
                    Are you sure you want to update the credit authorization for this employer?
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <Button variant="outline" onClick={() => {                                        
                    onOpenChange(false);
                }}>
                    
                    Cancel
                </Button>
                <Button 
                    variant="default" 
                    onClick={() => {
                        toast({
                            title: "Toast!",
                            description: "Update was saved.",
                            });
                        onOpenChange(false);
                        // Handle email sending here                        
                        // onOpenChange; // Close the main modal after sending
                    }}
                >                    
                    
                    Save Changes
                </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
  )
}

export default AlertConfirmationDialog
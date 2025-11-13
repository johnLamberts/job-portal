import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Trash2 } from 'lucide-react';

interface IgnoreReviewAlertDialogProps {
    isOpen: boolean;
    onOpenChange: (open:boolean) => void;
}

const IgnoreReviewAlertDialog = ({isOpen, onOpenChange}:  IgnoreReviewAlertDialogProps) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogTrigger>
             
            </AlertDialogTrigger>
            <AlertDialogContent >
                <AlertDialogHeader>
                <AlertDialogTitle>Ignore Review</AlertDialogTitle>
                <AlertDialogDescription>
                    Choosing to ignore this report will keep the review visible on the web app, and no further action will be taken regarding the employer's report.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <Button variant="secondary" onClick={() => {                                        
                    onOpenChange(false);
                }}>
                    
                    Cancel
                </Button>
                <Button 
                    variant="default" 
                    onClick={() => {
                        toast({
                            title: "Toast!",
                            description: "Your message has been sent.",
                            });
                        onOpenChange(false);
                        // Handle email sending here                        
                        // onOpenChange; // Close the main modal after sending
                    }}
                >                    
                    
                    Ignore this review
                </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
  )
}

export default IgnoreReviewAlertDialog
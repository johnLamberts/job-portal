import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mail } from 'lucide-react';


interface EmailConfirmationDialogModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void
    onConfirmAction: () => void;
}

const EmailConfirmationDialogModal = ({isOpen, onOpenChange, onConfirmAction} : EmailConfirmationDialogModalProps) => {
    const {toast} = useToast()

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogTrigger>
             
            </AlertDialogTrigger>
            <AlertDialogContent >
                <AlertDialogHeader>
                <AlertDialogTitle>Confirm Submission</AlertDialogTitle>
                <AlertDialogDescription>
                    Are you sure you have thoroughly reviewed the documents and are ready to send the verification email?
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
                        onConfirmAction()
                        // onOpenChange; // Close the main modal after sending
                    }}
                >                    
                    <Mail size={18}/>
                    Send Email
                </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
          
  )
}

export default EmailConfirmationDialogModal
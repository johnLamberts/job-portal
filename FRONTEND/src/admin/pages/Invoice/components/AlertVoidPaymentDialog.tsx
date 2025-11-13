import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onVoid: () => void;
}

const VoidPaymentAlertDialog = ({
    isOpen,
    onOpenChange,
    onVoid
}: Props) => {
    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Void Payment</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to void this payment? This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <Button
                        variant="destructive"
                        onClick={() => {
                            onOpenChange(false);
                            onVoid();
                        }}
                    >
                        Void Payment
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export default VoidPaymentAlertDialog;
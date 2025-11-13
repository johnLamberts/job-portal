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
    onRemove: () => void;
}

const ChangePlanConfirmationDialog = ({
    isOpen,
    onOpenChange,
    onRemove
}: Props) => {
    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Change Subscription Plan</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to change your subscription plan? Your current premium features will be replaced immediately, and billing will be updated based on the new plan. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                    <Button
                        variant="default"
                        onClick={() => {
                            onOpenChange(false);
                            onRemove();
                        }}
                    >
                        Change Plan
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export default ChangePlanConfirmationDialog;
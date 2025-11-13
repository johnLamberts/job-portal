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
    status: number | null;
}

const StopJobAdDialog = ({
    isOpen,
    onOpenChange,
    onRemove,
    status
}: Props) => {
    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Job Ad {status == 1 ? "Deactivation" : "Activation"}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {status == 1 ? "Are you sure you want to stop the visibility of this job ad on the portal? This action will deactivate the ad, making it no longer visible to job seekers." : "Are you sure you want to activate this job ad? This will make the ad visible to job seekers on the portal."}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <Button
                        variant={status == 1 ? "destructive" : "default"}
                        onClick={() => {
                            onOpenChange(false);
                            onRemove();
                        }}
                    >
                        Proceed
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default StopJobAdDialog;
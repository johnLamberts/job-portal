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
};

const RemoveItemCartDialog = ({
    isOpen,
    onOpenChange,
    onRemove
}: Props) => {
    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent className="w-[300px]">
                <AlertDialogHeader className="text-center">
                    <AlertDialogTitle className="text-center">Confirm to delete?</AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex justify-between w-full px-2">
                    <div>
                        <AlertDialogCancel className="order-1">Cancel</AlertDialogCancel>
                    </div>
                    <div>
                        <Button
                            variant="destructive"
                            className="order-2"
                            onClick={() => {
                                onOpenChange(false);
                                onRemove();
                            }}
                        >
                            Delete
                        </Button>
                    </div>
                </AlertDialogFooter>

            </AlertDialogContent>
        </AlertDialog>
    );
};

export default RemoveItemCartDialog;
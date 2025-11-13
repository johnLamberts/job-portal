import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Trash } from "lucide-react";

// SharedAlertDialog Component
interface SharedAlertDialogProps {
  isOpen: boolean; // Whether the dialog is open
  onOpenChange: (open: boolean) => void; // Callback for when the dialog is opened or closed
  title: string; // Title of the dialog
  description: string; // Description in the dialog
  cancelText?: string; // Text for the cancel button (optional)
  actionText?: string; // Text for the action button (optional)
  onAction?: () => void; // Callback for the action button
  onCancel?: () => void; // Callback for the cancel button
  isLoading?: boolean; // Whether the action is loading
}

export function SharedAlertDialog({
  title,
  description,
  cancelText = "Cancel",
  actionText = "Continue",
  onAction,
  onCancel,
  isLoading = false,
  isOpen,
  onOpenChange,
}: SharedAlertDialogProps) {
  return (
    <>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="destructive"
              onClick={() => onOpenChange(true)}
              aria-label="Delete"
            >
              <Trash />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Delete User</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onCancel}>
              {cancelText}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={onAction}
              disabled={isLoading} // Disable button while loading
            >
              {isLoading ? <Spinner /> : actionText}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

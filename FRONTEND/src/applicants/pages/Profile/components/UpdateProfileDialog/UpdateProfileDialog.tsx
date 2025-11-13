import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import UpdatePersonalInformationDialog from "./UpdatePersonalInformationFormDialog";
import UpdateWorkExpFormDialog from "./UpdateWorkExpFormDialog";
import UpdateEducationFormDialog from "./UpdateEducationFormDialog";
import UpdateSkillFormDialog from "./UpdateSkillFormDialog";
import UpdateLanguageFormDialog from "./UpdateLanguageFormDialog";
import MyStrongPointDialog from "../MyStrongPointDialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  sectionToUpdate:
    | "personal"
    | "my-strong-point"
    | "workExp"
    | "educ"
    | "skills"
    | "languages"
    | "uploads"
    | undefined;
  educUpdateSection?: "education" | "licenses" | "certificates";
};

const UpdateProfileDialog = ({
  isOpen,
  onOpenChange,
  sectionToUpdate,
  educUpdateSection,
}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-4xl max-w-sm  pr-0">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-3">
            Update Profile
          </DialogTitle>
        </DialogHeader>

        {isOpen && (
          <div>
            {sectionToUpdate === "personal" ? (
              <UpdatePersonalInformationDialog
                actionType={"update"}
                onCancelProfileUpdate={() => onOpenChange(false)}
                onSaveProfile={() => onOpenChange(false)}
              />
            ) : null}

            {sectionToUpdate === "my-strong-point" ? (
              <MyStrongPointDialog
                onCancelProfileUpdate={() => onOpenChange(false)}
                onCloseModal={() => {
                  onOpenChange(false);
                }}
              />
            ) : null}

            {sectionToUpdate === "workExp" ? (
              <UpdateWorkExpFormDialog
                onCancelProfileUpdate={() => onOpenChange(false)}
                onSubmitProfile={() => onOpenChange(false)}
                actionType={"update"}
              />
            ) : null}

            {sectionToUpdate === "educ" ? (
              <UpdateEducationFormDialog
                onCancelProfileUpdate={() => onOpenChange(false)}
                onSaveProfile={() => {
                  console.log("save data");
                  onOpenChange(false);
                }}
                actionType={"update"}
                updateSection={educUpdateSection!}
              />
            ) : null}

            {sectionToUpdate === "skills" ? (
              <UpdateSkillFormDialog
                onCancelProfileUpdate={() => onOpenChange(false)}
                onSaveProfile={() => {
                  console.log("save data");
                  onOpenChange(false);
                }}
              />
            ) : null}

            {sectionToUpdate === "languages" ? (
              <UpdateLanguageFormDialog
                onCancelProfileUpdate={() => onOpenChange(false)}
                onSaveProfile={() => {
                  onOpenChange(false);
                }}
              />
            ) : null}

            {/* {sectionToUpdate === "uploads" ? (
              <UploadFilesFormDialog
                onCancelProfileUpdate={() => console.log("cancel update")}
                onSaveProfile={() => {
                  console.log("save data");
                  onOpenChange(false);
                }}
                onPrevPage={function (): void {
                  throw new Error("Function not implemented.");
                }}
                actionType={"update"}
                onComplete={function (): void {
                  throw new Error("Function not implemented.");
                }}
                onUploadFile={function (filesToUpload: FormData): void {
                  throw new Error("Function not implemented.");
                }}
              />
            ) : null} */}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default UpdateProfileDialog;

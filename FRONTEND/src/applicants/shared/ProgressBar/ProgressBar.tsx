import { Check, CircleAlert } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { ProfileRegistrationFormType } from "../ProfileRegistrationFormDialog/ProfileRegistrationFormDialog";

type Props = {
  currentStep: number;
  steps: {
    name: string;
    schema: string;
  }[];
  profileForm: UseFormReturn<ProfileRegistrationFormType>; // Pass the central form
};

const FormProgressBar = ({ currentStep, steps, profileForm }: Props) => {
  const progressPercentage = ((currentStep - 1) / (steps.length - 1)) * 100;

  const getFormStateErrors = (step: number) => {
    switch (step) {
      case 1:
        return profileForm.formState.errors.personalInformation;

      case 2:
        return profileForm.formState.errors.preferences;

      case 3:
        return profileForm.formState.errors.languages;

      case 4:
        return profileForm.formState.errors.educationLicensesCerts;

      case 5:
        return profileForm.formState.errors.experiences;

      case 6:
        return profileForm.formState.errors.skills;

      default:
        break;
    }
  };
  return (
    <div className="w-full flex items-start justify-around relative">
      {/* Background Track */}
      <div className="border border-border h-1 w-full absolute top-[14px] z-10">
        {/* Progress Bar */}
        {/* <div
          className="h-1 border border-primary"
          style={{ width: `${progressPercentage}%` }}
        ></div> */}
      </div>

      {/* Steps */}
      {steps.map((step, index) => {
        const isCompleted = currentStep > index + 1;
        const isActive = currentStep === index + 1;

        return (
          <div
            key={index}
            className="flex flex-col items-center w-[40px] gap-1 z-20"
          >
            {/* Step Indicator */}
            <div
              className={`relative px-2 py-1 rounded-full border-2 ${
                isCompleted
                  ? "bg-primary text-white border-primary"
                  : isActive
                  ? "bg-white text-primary border-primary"
                  : "bg-white text-gray-500 border-border"
              }`}
            >
              {/* Indicator if there's an error */}
              <p className="absolute top-[-10px] right-[-10px]">
                {getFormStateErrors(index + 1) ? (
                  <CircleAlert className="text-red-600 w-5 h-5" />
                ) : null}
              </p>

              <p
                className={`${
                  isCompleted ? "text-white" : "text-primary"
                } text-sm font-medium`}
              >
                {isCompleted ? <Check className="w-4" /> : index + 1}
              </p>
            </div>

            {/* Step Name */}
            <p
              className={`text-sm text-center ${
                isActive || isCompleted
                  ? "text-primary font-bold"
                  : "text-gray-500"
              }`}
            >
              {step.name}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default FormProgressBar;

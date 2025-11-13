import { Check } from "lucide-react";


type Props = {
    currentStep: number;
};

const steps = [
    { name: "Create Account" },
    { name: "Company Information" },
    { name: "Upload Photos/Banners" },
    { name: "Verification Document" },
    { name: "Preview" }
];

const FormProgressBar = ({ currentStep }: Props) => {
    return (
        <div className="w-full flex items-start justify-around relative mt-5">
            <div className="border border-border h-1 w-full absolute top-[14px] z-10">
                {/* Progress Bar */}
            </div>
            {steps.map((step, index) => {
                const isCompleted = currentStep > index + 1;
                const isActive = currentStep === index + 1;
                return (
                    <div
                        key={index}
                        className="flex flex-col items-center w-[40px] gap-1 z-20"
                    >
                        <div
                            className={`relative px-2 py-1 rounded-full border-2 ${isCompleted
                                ? "bg-primary text-white border-primary"
                                : isActive
                                    ? "bg-white text-primary border-primary"
                                    : "bg-white text-gray-500 border-border"
                                }`}
                        >
                            <p
                                className={`${isCompleted ? "text-white" : "text-primary"
                                    } text-sm font-medium`}
                            >
                                {isCompleted ? <Check className="w-4" /> : index + 1}
                            </p>
                        </div>
                        <p
                            className={`text-sm text-center ${isActive || isCompleted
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
}
export default FormProgressBar;
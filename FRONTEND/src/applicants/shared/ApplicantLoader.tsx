import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";



const ApplicantLoader = ({ text = "Loading"}: { text?:string }) => {
  return (
    <div className="min-h-screen p-[2px] bg-primary-gradient rounded-lg h-fit">
      <Card className="rounded h-[calc(100vh-220px)] bg-background p-4">
        <div className="h-full flex flex-col justify-center items-center">
          <div>{text}</div>
          <Spinner size={"large"} />
        </div>
      </Card>
    </div>
  );
};


ApplicantLoader.displayName = "ApplicantLoader";

export { ApplicantLoader }

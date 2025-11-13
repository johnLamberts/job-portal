import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";



const JobListLoader = ({ text = "Loading"}: { text?:string }) => {
  return (
    <div className=" p-[2px] bg-primary-gradient rounded-lg h-fit">
      <Card className="rounded h-[calc(100vh-220px)] bg-background p-4">
        <div className="h-full flex flex-col justify-center items-center">
          <div>{text}</div>
          <Spinner size={"large"} />
        </div>
      </Card>
    </div>
  );
};

export default JobListLoader;

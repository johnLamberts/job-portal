import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react"; 
import { Link, useNavigate } from "react-router-dom";

export default function RegistrationStatus() {

  return (
    <div className="w-full min-h-screen flex items-center justify-center">
      <Card className="mx-auto grid w-[40%] gap-6 p-6">
        <CardHeader>
          <div className="grid gap-2 text-center">
            <CheckCircle className="mx-auto text-green-500 w-32 h-32" />
          </div>
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold">Account Created Successfully!</h1>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600 text-center">
            <p>
              Your account has been created successfully. You can now log in to access your account.
            </p>
          </div>
          <div className="text-center mt-6">
            <Link to={"/client/login"}>
              <Button
              >
                Back to Login
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

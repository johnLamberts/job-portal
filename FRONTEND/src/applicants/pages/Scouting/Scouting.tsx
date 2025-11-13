import { Search, ShieldCheck, UserSearch } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Props = {};

const Scouting = (props: Props) => {
  return (
    <div className="max-w-7xl mx-auto py-12 px-6 ">
      <div className="flex flex-col gap-y-12">
        {/* Hero Section */}
        <div className="bg-primary-gradient text-white p-10 rounded-lg flex flex-col justify-center items-center gap-y-4">
          <UserSearch className="w-12 h-12 mx-auto " />
          <h1 className="text-3xl font-bold">
            Scout Top Bilingual Talent with Ease
          </h1>
          <p className="text-white/90">
            Gain access to a pool of skilled applicants and connect with
            potential hires without revealing personal details.
          </p>
        </div>

        {/* How Scouting Works */}
        <div>
          <h2 className="text-2xl font-bold text-center">How Scouting Works</h2>
          <div className="mt-6 grid md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <Card className="p-6 text-center">
              <CardContent className="flex flex-col items-center gap-4">
                <Search className="w-10 h-10 text-primary" />
                <h3 className="text-lg font-semibold">
                  Browse Anonymous Profiles
                </h3>
                <p className="text-muted-foreground">
                  View applicants’ experience, skills, and qualifications
                  without personal identifiers.
                </p>
              </CardContent>
            </Card>

            {/* Step 2 */}
            <Card className="p-6 text-center">
              <CardContent className="flex flex-col items-center gap-4">
                <UserSearch className="w-10 h-10 text-primary" />
                <h3 className="text-lg font-semibold">Hit the Scout Button</h3>
                <p className="text-muted-foreground">
                  If an applicant matches your criteria, send them a scouting
                  request.
                </p>
              </CardContent>
            </Card>

            {/* Step 3 */}
            <Card className="p-6 text-center">
              <CardContent className="flex flex-col items-center gap-4">
                <ShieldCheck className="w-10 h-10 text-primary" />
                <h3 className="text-lg font-semibold">Connect with Talent</h3>
                <p className="text-muted-foreground">
                  After sending a scouting request, the applicant’s contact
                  details will be unlocked, allowing you to reach out directly
                  and start a conversation.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Scouting Table Section */}
        <div>
          {/* <div className="border rounded-lg p-4 shadow-sm">
            
            <p className="text-center text-gray-500">
              [Scouting Table Component Goes Here]
            </p>
          </div> */}
        </div>

        {/* CTA Section */}
        <div className=" bg-gray-100 p-10 rounded-lg text-center">
          <h2 className="text-2xl font-bold">
            Find the Perfect Candidate Today
          </h2>
          <p className="mt-2 text-gray-600">
            Gain exclusive access to top-tier talent and streamline your hiring
            process.
          </p>
          <Button className="mt-4 px-6 py-3 rounded-lg">Start Scouting</Button>
        </div>
      </div>
    </div>
  );
};

export default Scouting;

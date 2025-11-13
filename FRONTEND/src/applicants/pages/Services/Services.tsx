import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import ServicesCard from "./components/ServicesCard";
import {
  BadgePercent,
  BriefcaseBusiness,
  Building2,
  Calendar,
  Folder,
  Search,
  UserPlus2,
  UserSearch,
} from "lucide-react";

type Props = {};

const Services = (props: Props) => {
  return (
    <div className="max-w-6xl mx-auto py-8 px-6">
      <div className="flex flex-col gap-y-8">
        <main className="border-4 border-primary p-6 md:p-12 w-full flex justify-center rounded-2xl ">
          {/* <div className=" flex justify-between items-center gap-4 "> */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-1 ">
            <div className="flex flex-col gap-y-6">
              <h2 className="block md:hidden w-[95%] text-lg md:text-2xl text-primary font-bold">
                Connecting Bilingual Talent with Global Opportunities
              </h2>

              <div className="flex flex-col justify-center items-center">
                <img
                  src="/images/thumbnail-img.png"
                  alt="main-image"
                  className="w-[240px] md:w-[340px] h-auto"
                />
              </div>
            </div>

            <div className="w-full flex flex-col items-start gap-y-8">
              <div className="flex flex-col gap-y-3">
                <h4 className="text-base text-muted-foreground italic">
                  Our services
                </h4>
                <h2 className="hidden md:block w-[80%] text-2xl text-primary font-bold">
                  Connecting Bilingual Talent with Global Opportunities
                </h2>

                <p className="md:w-[80%] text-justify">
                  We bridge the gap between skilled bilingual professionals and
                  top companies worldwide. Whether you're an applicant looking
                  for your next career move or an employer seeking exceptional
                  talent, our platform offers the tools and opportunities to
                  make meaningful connections. From job listings and talent
                  scouting to premium employer branding and exclusive membership
                  perks, we provide everything you need to thrive in the global
                  job market.
                </p>
              </div>

              <div className="flex md:items-center justify-center gap-3">
                <Link to="/applicant/jobs">
                  <Button size={"lg"} className="text-base">
                    Find Jobs
                  </Button>
                </Link>

                <Link to="/client/login">
                  <Button
                    size={"lg"}
                    variant={"outline"}
                    className="text-base text-primary"
                  >
                    Post a Job
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </main>

        {/* Services for Applicants */}
        <section className="flex flex-col gap-y-4">
          <h2 className="text-2xl font-bold ">For Job Seekers</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ServicesCard
              Logo={Search}
              heading={"Browse & Apply for Jobs"}
              description={"Access exclusive bilingual job opportunities"}
            />

            <ServicesCard
              Logo={UserSearch}
              heading={"Get Scouted by Employers"}
              description={"Let top companies discover your talent"}
            />

            <ServicesCard
              Logo={Folder}
              heading={"Showcase Your Portfolio"}
              description={
                "Stand out with a profile that highlights your skills"
              }
            />
          </div>
        </section>

        {/* Services for Employers */}
        <section className="flex flex-col gap-y-4">
          <h2 className="text-2xl font-bold">
            For Employers (Companies/Clients)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ServicesCard
              Logo={BriefcaseBusiness}
              heading={"Post Job Ads & Find Talent"}
              description={
                "List your vacancies and hire bilingual professionals"
              }
            />

            <ServicesCard
              Logo={UserPlus2}
              heading={"Scouting & Direct Recruitment"}
              description={"Actively search for top-tier candidates"}
            />

            <ServicesCard
              Logo={Calendar}
              heading={"Premium Job Postings & Feature Ads"}
              description={"Increase visibility with banner & video ads"}
            />

            <ServicesCard
              Logo={Building2}
              heading={"Company Branding & Promotion"}
              description={"Showcase your company culture and attract talent"}
            />

            <ServicesCard
              Logo={BadgePercent}
              heading={"Membership Perks & Discounts"}
              description={"Get exclusive recruitment benefits & cost savings"}
            />
          </div>
        </section>

        {/* Call to actions */}

        <div className="w-full bg-primary-gradient py-16 px-8 text-white rounded-2xl">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Side - Job Seekers */}
            <div className="flex flex-col items-center text-center md:text-left">
              <h2 className="text-3xl font-bold">Find Your Dream Job Today!</h2>
              <p className="mt-2 text-lg text-white/90">
                Explore top bilingual job opportunities and let employers
                discover your talent.
              </p>
              <Link to={"/applicant/jobs"}>
                <button className="mt-4 bg-white text-primary font-semibold px-6 py-3 rounded-lg hover:bg-gray-200 transition">
                  Find Jobs
                </button>
              </Link>
            </div>

            {/* Right Side - Employers */}
            <div className="flex flex-col items-center text-center md:text-left">
              <h2 className="text-3xl font-bold">Hire Top Bilingual Talent!</h2>
              <p className="mt-2 text-lg text-white/90">
                Post jobs, scout professionals, and connect with the best
                candidates.
              </p>
              <Link to={"/client/login"}>
                <button className="mt-4 bg-white text-primary font-semibold px-6 py-3 rounded-lg hover:bg-gray-200 transition">
                  Post a Job
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;

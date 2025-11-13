import { useEffect, useState } from "react";

type Props = {};

const Showcase = (props: Props) => {
  const images = [
    "/images/cl-login-img-1.png",
    "/images/cl-login-img-2.png",
    "/images/cl-login-img-3.png",
    "/images/cl-login-img-4.png",
    "/images/cl-login-img-5.png",
    "/images/cl-login-img-6.png",
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1 >= images.length ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, []);
  return (
    <div
      className={` bg-cover bg-center bg-no-repeat transition-all duration-700 border-l border-border flex items-center justify-center`}
      style={{ backgroundImage: `url(${images[currentIndex]})` }}
    >
      <div className="mx-auto grid w-[350px] gap-6">
        <div className="grid gap-2 text-center">
          {/* <h1 className="text-3xl font-bold">
                  Hire the BEST people for your company
                </h1> */}
        </div>
        <div className="grid gap-5">
          {/* <Button
                  type="submit"
                  className="w-full"
                  onClick={handleCompanyAccountClassificationDialog}
                >
                  Create Account
                </Button>

                <CompanyAccountClassification
                  isOpen={showClassification}
                  onOpenChange={(val) =>
                    val
                      ? dispatch(showClientRegisterDialog())
                      : dispatch(hideClientRegisterDialog())
                  }
                  onShowEmailNotConfirmedNotifModal={
                    handleShowEmailNotConfirmedNotifModal
                  }
                /> */}

          {/* <div className="text-center text-sm">
              Need help?
              <Link to="#" className="text-secondary-foreground font-bold">
                &nbsp; Just click here
              </Link>
            </div> */}
        </div>
      </div>
    </div>
  );
};

export default Showcase;

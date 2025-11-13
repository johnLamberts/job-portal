import { useTranslation } from "@/provider/translation-provider";

const companyImagesForShowcase = [
  "/images/companies-showcase/image-removebg-preview (1).png",
  "/images/companies-showcase/image-removebg-preview (2).png",
  "/images/companies-showcase/image-removebg-preview (3).png",
  "/images/companies-showcase/image-removebg-preview (4).png",
  "/images/companies-showcase/image-removebg-preview (5).png",
  "/images/companies-showcase/image-removebg-preview (6).png",
  "/images/companies-showcase/image-removebg-preview (7).png",
  "/images/companies-showcase/image-removebg-preview (8).png",
  "/images/companies-showcase/image-removebg-preview (9).png",
  "/images/companies-showcase/image-removebg-preview (10).png",
  "/images/companies-showcase/image-removebg-preview (11).png",
  "/images/companies-showcase/image-removebg-preview (12).png",
];


const TopCompanies = () => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-y-6 sm:gap-y-8 md:gap-y-10 my-12 sm:my-16 md:my-24 px-4 sm:px-6">

      <div className="flex justify-center">

        <h3 className="text-neutral-900 font-bold text-xl sm:text-2xl md:text-3xl lg:text-4xl text-center">
          {t("home.weAreGladToBeBy")}
        </h3>

      </div>

      <div className="flex justify-center">
        <div className="w-full sm:w-[95%] md:w-[85%] lg:w-[75%] xl:w-[70%] grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 sm:gap-2 md:gap-10 lg:gap-12">

          {companyImagesForShowcase.map((image, index) => {
            return (
              <div key={index} className="flex justify-center items-center aspect-square p-4 sm:p-5 md:p-6 hover:scale-105 transition-transform duration-200">
                <img
                  src={image}
                  alt={`Company ${index + 1}`}
                  className="max-h-full max-w-full w-full h-full object-contain"
                />
              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
};

export default TopCompanies;

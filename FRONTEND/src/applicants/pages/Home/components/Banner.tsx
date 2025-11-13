import { IBannerResponseDto } from "@/models/clientModels/Banner/IBanner";
import { useNavigate } from "react-router-dom";

type Props = {
  bannerInfo: IBannerResponseDto;
};

const Banner = ({ bannerInfo }: Props) => {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => {
        // const imageName = bannerInfo.filePath.split("/").pop();
        navigate(
          `/featured-companies/${bannerInfo.companyId}/featured-banner/${bannerInfo.id}`,
        );
      }}
      className="h-28 w-24 lg:h-60 md:h-52 md:w-44  lg:w-52  cursor-pointer bg-contain bg-no-repeat bg-center border-border hover:shadow-md overflow-hidden border-green-800 border-[1px]  rounded-sm flex justify-center items-center"

    >
      <img
        className="w-full h-full object-fit"
        src={bannerInfo.filePath}
        loading="eager"
      />
    </div>
  );
};

export default Banner;

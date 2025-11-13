import { Card } from "@/components/ui/card";

type Props = {
  imgUrl: string;
  onPreview: (imgToPreview: string, bannerName: string) => void;
};

const Banner = ({ imgUrl, onPreview }: Props) => {
  return (
    <Card
      onClick={() => onPreview(imgUrl)}
      className="h-32 w-24 lg:h-60 md:h-52 md:w-44  lg:w-52  border shadow-none rounded cursor-pointer bg-contain bg-no-repeat bg-center border-border hover:shadow-yellow-200 hover:shadow-md overflow-hidden"
      style={{
        backgroundImage: `url(${imgUrl})`,
      }}
    ></Card>
  );
};

export default Banner;

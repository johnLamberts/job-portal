import { Dispatch, SetStateAction } from "react";
import { cn } from "@/lib/utils";

type Props = {
  ratingFilter: number | undefined;
  setRatingFilter: Dispatch<SetStateAction<number | undefined>>;
  averageStars?: number;
  reviewsCount?: number;
};

export const CompanyReviewStarRating = ({
  ratingFilter,
  setRatingFilter,
  averageStars,
  reviewsCount,
}: Props) => {
  const starArray = [1, 2, 3, 4, 5];

  return (
    <div className="flex flex-col">
      <div className="flex items-center">
        <div className="flex flex-col">
          {averageStars && reviewsCount ? (
            <div className="flex items-center">
              <p className="font-bold">{averageStars.toPrecision(2)}</p>
              <div className="flex gap-1 p-2">
                {starArray.map((number, index) => {
                  const colorPercent =
                    Number(
                      (
                        Number(averageStars.toPrecision(2)) %
                        (number - 1)
                      ).toPrecision(1),
                    ) * 100;

                  return (
                    <div
                      className={cn(
                        "hover:cursor-pointer",
                        // averageStars && number <= averageStars
                        Math.floor(averageStars) / number >= 1
                          ? "text-yellow-600"
                          : Number(averageStars.toPrecision(2)) % (number - 1) <
                                1 && number - 1 === Math.floor(averageStars)
                            ? `bg-gradient-to-r from-amber-600 from-${colorPercent}% to-black to-${colorPercent}% text-transparent bg-clip-text inline-block w-fit`
                            : "",
                      )}
                      key={index}
                    >
                      ★
                    </div>
                  );
                })}
              </div>
              <p className="text-xs font-bold">
                ({reviewsCount} {reviewsCount > 1 ? "reviews" : "review"})
              </p>
            </div>
          ) : (
            <></>
          )}
          <div className="flex items-center">
            <div>Sort By:</div>
            <div className="flex gap-2 p-2">
              {starArray.map((number, index) => (
                <div
                  className={cn(
                    "hover:cursor-pointer",
                    ratingFilter && number <= ratingFilter
                      ? "text-yellow-600"
                      : "",
                  )}
                  onClick={() => {
                    if (ratingFilter === number) {
                      setRatingFilter(undefined);
                    } else {
                      setRatingFilter(number);
                    }
                  }}
                  key={index}
                >
                  ★
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="text-red-500 italic text-sm w-fit flex justify-between gap-2 h-9 py-2">
        <div className="div">Rating Guide</div>
        <div className="div">Highest = 5★</div>
        <div className="div">Lowest = 1★</div>
      </div>
    </div>
  );
};

export default CompanyReviewStarRating;

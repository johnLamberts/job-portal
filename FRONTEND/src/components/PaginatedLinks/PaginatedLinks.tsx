import {
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from "@radix-ui/react-icons";
import {
  Pagination,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";

type Props = {
  currentPageNumber: number;
  totalNumberOfPages: number;
  onPageChange: (selectedPage: number) => void;
  onGoToNextPage: () => void;
  onGoToPrevious: () => void;
  onGoToFirstPage: () => void;
  onGoToLastPage: () => void;
};

const PaginatedLinks = ({
  currentPageNumber,
  totalNumberOfPages,
  onPageChange,
  onGoToNextPage,
  onGoToPrevious,
  onGoToFirstPage,
  onGoToLastPage,
}: Props) => {
  const getPageStepNumber = (currentPageNumber: number, totalPages: number) => {
    if (totalPages < 3)
      return (
        <div className="text-green-800 flex justify-center pr-5">
          {totalPages > 1 && (
            <div className="flex">
              <PaginationPrevious
                className="hover:text-green-800 hover:cursor-pointer"
                onClick={() => onPageChange(1)}
              />
            </div>
          )}
          <div className="flex w-full justify-center">
            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              onClick={() => onPageChange(1)}
              isActive={currentPageNumber === 1 ? true : false}
            >
              {1}
            </PaginationLink>
            {totalPages === 2 && (
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                isActive={currentPageNumber === 2 ? true : false}
                onClick={() => onPageChange(2)}
              >
                {2}
              </PaginationLink>
            )}
          </div>
          {totalPages > 1 && (
            <div className="flex">
              <PaginationNext
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onPageChange(2)}
              />
            </div>
          )}
        </div>
      );
    if (currentPageNumber % 3 == 0) {
      if (currentPageNumber >= totalPages) {
        return (
          <div className="text-green-800 grid grid-cols-3 auto-cols-min">
            <div className="flex">
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onGoToFirstPage()}
              >
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </PaginationLink>

              <PaginationPrevious
                className="hover:text-green-800 hover:cursor-pointer"
                onClick={() => onGoToPrevious()}
              />
            </div>
            <div className="flex w-full justify-center">
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onPageChange(currentPageNumber - 2)}
              >
                {currentPageNumber - 2}
              </PaginationLink>
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onPageChange(currentPageNumber - 1)}
              >
                {currentPageNumber - 1}
              </PaginationLink>
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                isActive={true}
              >
                {currentPageNumber}
              </PaginationLink>
            </div>
          </div>
        );
      } else {
        return (
          <div className="text-green-800 grid grid-cols-3 auto-cols-max">
            <div className="flex">
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onGoToFirstPage()}
              >
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </PaginationLink>

              <PaginationPrevious
                className="hover:text-green-800 hover:cursor-pointer"
                onClick={() => onGoToPrevious()}
              />
            </div>
            <div className="flex w-full justify-center">
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onPageChange(currentPageNumber - 1)}
              >
                {currentPageNumber - 1}
              </PaginationLink>
              <PaginationLink
                isActive={true}
                onClick={() => onPageChange(currentPageNumber)}
              >
                {currentPageNumber}
              </PaginationLink>
              {/* {totalPages >= currentPageNumber + 2 && ( */}
              <PaginationLink
                onClick={() => onPageChange(currentPageNumber + 1)}
              >
                {currentPageNumber + 1}
              </PaginationLink>
              {/* )} */}
            </div>
            <div className="flex">
              {totalPages >= currentPageNumber + 1 && (
                <PaginationNext
                  className="hover:cursor-pointer hover:text-green-800"
                  onClick={() => onGoToNextPage()}
                />
              )}

              {totalPages >= currentPageNumber + 1 && (
                <PaginationLink
                  className="hover:cursor-pointer hover:text-green-800"
                  onClick={() => onGoToLastPage()}
                >
                  <DoubleArrowRightIcon className="h-4 w-4" />
                </PaginationLink>
              )}
            </div>
          </div>
        );
      }
    } else if (currentPageNumber % 2 == 0) {
      return (
        <div className="text-green-800 grid grid-cols-3 auto-cols-max">
          <div className="flex">
            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              onClick={() => onGoToFirstPage()}
            >
              <DoubleArrowLeftIcon className="h-4 w-4" />
            </PaginationLink>
            <PaginationPrevious
              className="hover:text-green-800 hover:cursor-pointer"
              onClick={() => onGoToPrevious()}
            />
          </div>
          <div className="flex w-full justify-center">
            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              onClick={() =>
                onPageChange(
                  totalPages >= currentPageNumber + 1
                    ? currentPageNumber - 1
                    : currentPageNumber - 2,
                )
              }
            >
              {totalPages >= currentPageNumber + 1
                ? currentPageNumber - 1
                : currentPageNumber - 2}
            </PaginationLink>

            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              isActive={totalPages >= currentPageNumber + 1 ? true : false}
              onClick={() =>
                onPageChange(
                  totalPages >= currentPageNumber + 1
                    ? currentPageNumber
                    : currentPageNumber - 1,
                )
              }
            >
              {totalPages >= currentPageNumber + 1
                ? currentPageNumber
                : currentPageNumber - 1}
            </PaginationLink>

            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              isActive={totalPages >= currentPageNumber + 1 ? false : true}
              onClick={() =>
                onPageChange(
                  totalPages >= currentPageNumber + 1
                    ? currentPageNumber + 1
                    : currentPageNumber,
                )
              }
            >
              {totalPages >= currentPageNumber + 1
                ? currentPageNumber + 1
                : currentPageNumber}
            </PaginationLink>
            {/* {totalPages >= currentPageNumber + 1 && ( */}
            {/*   <PaginationLink */}
            {/*     className="hover:cursor-pointer hover:text-green-800" */}
            {/*     onClick={() => onPageChange(currentPageNumber + 1)} */}
            {/*   > */}
            {/*     {currentPageNumber + 1} */}
            {/*   </PaginationLink> */}
            {/* )} */}
          </div>
          <div className="flex">
            {totalPages >= currentPageNumber + 1 && (
              <PaginationNext
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onGoToNextPage()}
              />
            )}

            {totalPages >= currentPageNumber + 1 && (
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onGoToLastPage()}
              >
                <DoubleArrowRightIcon className="h-4 w-4" />
              </PaginationLink>
            )}
          </div>
        </div>
      );
    } else {
      return (
        <div className="text-green-800 grid grid-cols-3 auto-cols-max">
          <div className="flex">
            {currentPageNumber != 1 ? (
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onGoToFirstPage()}
              >
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </PaginationLink>
            ) : null}

            {currentPageNumber - 1 != 0 ? (
              <PaginationPrevious
                className="hover:text-green-800 hover:cursor-pointer"
                onClick={() => onGoToPrevious()}
              />
            ) : null}
          </div>
          <div className="flex w-full justify-center">
            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              onClick={() =>
                onPageChange(
                  totalPages === currentPageNumber
                    ? currentPageNumber - 2
                    : currentPageNumber === 1
                      ? currentPageNumber
                      : currentPageNumber - 1,
                )
              }
              isActive={currentPageNumber === 1 ? true : false}
            >
              {totalPages === currentPageNumber
                ? currentPageNumber - 2
                : currentPageNumber === 1
                  ? currentPageNumber
                  : currentPageNumber - 1}
            </PaginationLink>
            {/* {totalPages >= currentPageNumber + 1 && ( */}
            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              isActive={
                currentPageNumber === 1 || currentPageNumber === totalPages
                  ? false
                  : true
              }
              onClick={() =>
                onPageChange(
                  totalPages === currentPageNumber
                    ? currentPageNumber - 1
                    : currentPageNumber === 1
                      ? currentPageNumber + 1
                      : currentPageNumber,
                )
              }
            >
              {totalPages === currentPageNumber
                ? currentPageNumber - 1
                : currentPageNumber === 1
                  ? currentPageNumber + 1
                  : currentPageNumber}
            </PaginationLink>
            {/* )} */}
            {/* {totalPages >= currentPageNumber + 2 && ( */}
            <PaginationLink
              className="hover:cursor-pointer hover:text-green-800"
              isActive={currentPageNumber === totalPages ? true : false}
              onClick={() =>
                onPageChange(
                  totalPages === currentPageNumber
                    ? currentPageNumber
                    : currentPageNumber === 1
                      ? currentPageNumber + 2
                      : currentPageNumber + 1,
                )
              }
            >
              {totalPages === currentPageNumber
                ? currentPageNumber
                : currentPageNumber === 1
                  ? currentPageNumber + 2
                  : currentPageNumber + 1}
            </PaginationLink>
            {/* )} */}
          </div>
          <div className="flex">
            {totalPages >= currentPageNumber + 1 && (
              <PaginationNext
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onGoToNextPage()}
              />
            )}
            {totalPages >= currentPageNumber + 1 && (
              <PaginationLink
                className="hover:cursor-pointer hover:text-green-800"
                onClick={() => onGoToLastPage()}
              >
                <DoubleArrowRightIcon className="h-4 w-4" />
              </PaginationLink>
            )}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="flex items-center w-full">
      <Pagination className="w-full">
        {getPageStepNumber(currentPageNumber, totalNumberOfPages)}
      </Pagination>
    </div>
  );
};

export default PaginatedLinks;

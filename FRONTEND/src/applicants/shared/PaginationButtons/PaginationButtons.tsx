import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dispatch, MouseEvent, SetStateAction, useEffect, useRef } from "react";

type PaginationButtonsProps = {
  hasNextPage: boolean;
  totalPages: number;
  page: number;
  setPage: Dispatch<SetStateAction<number>>;
};

const PaginationButtons = ({
  hasNextPage,
  totalPages,
  page,
  setPage,
}: PaginationButtonsProps) => {
  const firstButtonRef = useRef(null);
  const secondButtonRef = useRef(null);
  const thirdButtonRef = useRef(null);
  const handleNextPage = () => {
    setPage(page++);
    secondButtonRef?.current?.focus();
  };
  const handlePreviousPage = () => {
    secondButtonRef?.current?.focus();
    setPage(page--);
  };
  const handleButtonPageClick = (val: number) => {
    secondButtonRef?.current?.focus();
    setPage(Number(val));
  };

  // useEffect(() => {
  //   secondButtonRef.current.focus();
  // }, [page]);

  return (
    <>
      {!(page <= 1) && (
        <Button
          className="text-green-800 border-green-800"
          variant={"outline"}
          onClick={handlePreviousPage}
        >
          <ChevronLeft /> Previous
        </Button>
      )}
      <Button
        className="text-green-800 border-green-800"
        variant={"outline"}
        ref={firstButtonRef}
        onClick={() => handleButtonPageClick(page)}
      >
        {page === totalPages ? page - 2 : page === 1 ? page : page - 1}
      </Button>
      <Button
        className="text-green-800 border-green-800"
        variant={"outline"}
        ref={secondButtonRef}
        onClick={() => handleButtonPageClick(page)}
      >
        {page === 1 ? page + 1 : page === totalPages ? page - 1 : page}
      </Button>
      <Button
        className="text-green-800 border-green-800"
        variant={"outline"}
        ref={thirdButtonRef}
        onClick={() => handleButtonPageClick(page)}
      >
        {page === 1 ? page + 2 : page === totalPages ? page : page + 1}
      </Button>
      {hasNextPage && (
        <Button
          className="text-green-800 border-green-800"
          variant={"outline"}
          onClick={handleNextPage}
        >
          Next <ChevronRight />
        </Button>
      )}
    </>
  );
};

export default PaginationButtons;

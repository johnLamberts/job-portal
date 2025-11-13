import React, { useState } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../components/ui/pagination";

type PaginationProps<T> = {
  data: T;
  totalPage?: number;
  onPageChange: (page: number) => void;
};

export const PaginationClient = <T,>({
  data,
  totalPage,
  onPageChange,
}: PaginationProps<T>) => {
  const pages =
    (totalPage !== undefined) < (data?.totalPages ?? 0)
      ? data?.totalPages
      : totalPage;

  return (
    <div>
      {pages && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                className={
                  data?.hasPreviousPage
                    ? "cursor-pointer"
                    : "pointer-events-none opacity-50 cursor-not-allowed"
                }
                // tabIndex={banners.hasPreviousPage ? 0 : -1}
                onClick={() => {
                  // if (banners.hasPreviousPage) {
                  //   onPageChange(banners.pageNumber - 1);
                  // }
                  onPageChange(data?.pageNumber - 1);
                }}
              />
            </PaginationItem>

            {[...Array(pages)].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  className="cursor-pointer"
                  isActive={data?.pageNumber === i + 1}
                  onClick={() => {
                    onPageChange(i + 1);
                  }}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                className={
                  data?.hasNextPage
                    ? "cursor-pointer"
                    : "pointer-events-none opacity-50 cursor-not-allowed"
                }
                // tabIndex={banners?.hasNextPage ? 0 : -1}
                onClick={() => {
                  // if (banners?.hasNextPage) {
                  //   onPageChange(banners?.pageNumber + 1);
                  // }
                  onPageChange(data?.pageNumber + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default PaginationClient;

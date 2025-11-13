import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import React from "react";
import { Link } from "react-router-dom";

type Props = {};

interface CompanyReview {
  companyName: string;
  rating: number; // Scale of 1 to 5
  review: string;
  reviewer: string; // Name of the reviewer
  date: string; // Date of the review
}

const companyReviews: CompanyReview[] = [
  {
    companyName: "Tech Innovations Inc.",
    rating: 4.5,
    review:
      "Great place to work! The team is supportive, and the projects are challenging yet rewarding.",
    reviewer: "Alice J.",
    date: "2024-10-15",
  },
  {
    companyName: "Creative Solutions LLC",
    rating: 4.0,
    review:
      "Good work-life balance and a friendly environment. However, growth opportunities could improve.",
    reviewer: "Mark T.",
    date: "2024-10-10",
  },
  {
    companyName: "Fintech Hub",
    rating: 5.0,
    review:
      "Best company I’ve worked for! Amazing culture and great benefits. Highly recommend!",
    reviewer: "Sarah L.",
    date: "2024-10-05",
  },
  {
    companyName: "Design Masters",
    rating: 3.5,
    review:
      "Decent workplace but needs better management. Creative freedom is appreciated.",
    reviewer: "James K.",
    date: "2024-09-30",
  },
  {
    companyName: "HealthCare Plus",
    rating: 4.2,
    review:
      "Good experience overall. Team collaboration is excellent, but workload can be heavy.",
    reviewer: "Laura S.",
    date: "2024-09-25",
  },
  {
    companyName: "Global Tech Co.",
    rating: 3.8,
    review:
      "Innovative projects and a vibrant culture, but compensation is below industry standards.",
    reviewer: "David P.",
    date: "2024-09-20",
  },
  {
    companyName: "Eco-Friendly Products",
    rating: 4.7,
    review:
      "Fantastic workplace! Leadership is approachable, and the mission is inspiring.",
    reviewer: "Emily W.",
    date: "2024-09-15",
  },
];

const Reviews = (props: Props) => {
  return (
    <div className="bg-secondary p-5 pr-0 rounded">
      <h3 className="text-lg font-medium mb-3">Company Reviews</h3>

      <ScrollArea className="h-[830px] pr-5">
        {companyReviews.map((review, index) => (
          <Card
            key={index}
            className="bg-card border rounded-lg hover:shadow-lg transition-shadow mb-4"
          >
            <CardHeader>
              <CardTitle className="font-semibold text-lg">
                {/* <Link to={"/client/:id"} className='hover:underline'>{review.companyName}</Link> */}
                <Link to={"/companies"} className="hover:underline">
                  {review.companyName}
                </Link>
              </CardTitle>
              <CardDescription className="text-yellow-600">
                Rating: {review.rating} ★
              </CardDescription>
            </CardHeader>

            <CardContent>
              <CardDescription className="my-2">
                {review.review}
              </CardDescription>
              <CardDescription className="text-sm text-muted-foreground">
                - {review.reviewer}, {review.date}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </ScrollArea>
    </div>
  );
};

export default Reviews;

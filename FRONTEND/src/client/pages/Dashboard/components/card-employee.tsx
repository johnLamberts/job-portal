import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from '@/components/ui/scroll-area';

// Define the CardData interface
interface CardData {
  name: string;
  fallBackName: string;
  link: string;
  dateTime: Date;
}

// Define the props interface for CardEmployee
interface CardEmployeeProps {
  data: CardData[];
}

const CardEmployee: React.FC<CardEmployeeProps> = ({ data = [] }) => {
  return (
    <ScrollArea className="h-[calc(100vh-400px)] grid grid-cols-1">
      {data.length > 0 ? (
        data.map((item, index) => (
          <Card key={index} className="hover:border-primary border-r-2">
            <CardHeader>
              <div className="flex items-center">
                <Avatar className="mr-2">
                  <AvatarImage className="placeholder-slate-200"/>
                  <AvatarFallback>{item.fallBackName}</AvatarFallback>
                </Avatar>
                <CardTitle>{item.name}</CardTitle>
              </div>
            </CardHeader>
            <div className="border-t-2 mb-2"></div>
            <CardContent>
              <div className="flex items-center">
                <img
                  src={item.imageUrl || '../src/images/150.png'} // Smaller placeholder
                  alt={item.name}
                  className="w-12 h-12 object-cover rounded mr-2" // Fixed size for square image
                />
                <p className="text-xs break-words max-w-[calc(100%-3rem)]">{item.link}</p> {/* Ensure text wraps */}
              </div>
            </CardContent>
            <CardFooter className="float-right text-xs">
              {item.dateTime.toLocaleString()}
            </CardFooter>
          </Card>
        ))
      ) : (
        <p className="text-gray-500">No data available.</p>
      )}
      <div className="col-span-full flex justify-center mt-4">
        <Button>Show More</Button>
      </div>
    </ScrollArea>
  );
};



export default CardEmployee;

import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import React from 'react'
import { Link } from 'react-router-dom'

interface Category {
    name: string;
    icon: string; // URL or path to an icon
    link: string;
  }
  
  const popularCategories: Category[] = [
    { name: "Software Development", icon: "/icons/software.png", link: "/jobs/software-development" },
    { name: "Marketing", icon: "/icons/marketing.png", link: "/jobs/marketing" },
    { name: "Design", icon: "/icons/design.png", link: "/jobs/design" },
    { name: "Sales", icon: "/icons/sales.png", link: "/jobs/sales" },
  ];

type Props = {}

const PopularCategories = (props: Props) => {
  return (
    <section className="my-8">
      <h2 className="text-2xl font-semibold text-center mb-6">Popular Categories</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {popularCategories.map((category) => (
          <Link to={"/jobs"} key={category.name}>
            <Card className="bg-card p-4 hover:shadow-lg transition-shadow">
              <CardHeader className="flex items-center flex-col">
                <img src={category.icon} alt={category.name} className="h-12 w-12 mb-2" />
                <CardTitle className="text-center">{category.name}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default PopularCategories
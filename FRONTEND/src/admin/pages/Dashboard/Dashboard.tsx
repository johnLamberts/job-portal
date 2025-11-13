import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BadgeAlert,
  DollarSign,
  SquarePen,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDashboardData,
  getDashboardOverview,
} from "@/services/admin/dashboard/dashboard-service";

type Props = {};

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "hsl(var(--chart-1))",
  },
  mobile: {
    label: "Mobile",
    color: "hsl(var(--chart-2))",
  },
  label: {
    color: "hsl(var(--background))",
  },
} satisfies ChartConfig;
const Dashboard = (props: Props) => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["DashboardData"],
    queryFn: getDashboardData,
    staleTime: 5000,
  });

  const { data: ChartOverview, isLoading: ChartOverviewLoading } = useQuery({
    queryKey: ["DashboardOverview"],
    queryFn: getDashboardOverview,
    staleTime: 5000,
  });

  // const chartData = [
  //   { month: "January", desktop: 186, mobile: 80 },
  //   { month: "February", desktop: 305, mobile: 200 },
  //   { month: "March", desktop: 237, mobile: 120 },
  //   { month: "April", desktop: 73, mobile: 190 },
  //   { month: "May", desktop: 209, mobile: 130 },
  //   { month: "June", desktop: 214, mobile: 140 },
  // ];

  return (
    <div className="">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <Button variant="default">Generate Report</Button>
      </div>
      {isLoading ? (
        "Loading..."
      ) : (
        <div className="grid gap-3 mb-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="hover:scale-103 hover:border-yellow-500 hover:border-[2px]">
            <CardHeader className="">
              <div className="flex justify-between items-center">
                <CardTitle>Total Clients</CardTitle>
                <UserCheck size={20} className="text-muted-foreground" />
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex items-center mb-1">
                <h2 className="text-3xl font-bold">
                  {new Intl.NumberFormat("en-US").format(
                    data?.clientVerified ?? 0
                  )}
                </h2>
              </div>
              <CardDescription className="text-muted-foreground font-medium">
                are all verified clients
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:scale-103 hover:border-yellow-500 hover:border-[2px]">
            <CardHeader className="">
              <div className="flex justify-between items-center">
                <CardTitle>Subscriptions</CardTitle>
                <DollarSign size={20} className="text-muted-foreground" />
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex items-center mb-1">
                <h2 className="text-3xl font-bold">
                  {new Intl.NumberFormat("en-US").format(
                    data?.activeSubscription ?? 0
                  )}
                </h2>
              </div>
              <CardDescription className="text-muted-foreground font-medium">
                total count of active subscriptions
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:scale-103 hover:border-yellow-500 hover:border-[2px]">
            <CardHeader className="">
              <div className="flex justify-between items-center">
                <CardTitle>Pending Verification</CardTitle>
                <SquarePen size={20} className="text-muted-foreground" />
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex items-center mb-1">
                <h2 className="text-3xl font-bold">
                  {new Intl.NumberFormat("en-US").format(
                    data?.pendingVerification ?? 0
                  )}
                </h2>
              </div>
              <CardDescription className="text-muted-foreground font-medium">
                are waiting to be verified
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:scale-103 hover:border-yellow-500 hover:border-[2px]">
            <CardHeader className="">
              <div className="flex justify-between items-center">
                <CardTitle>Reported Reviews</CardTitle>
                <BadgeAlert size={20} className="text-muted-foreground" />
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex items-center mb-1">
                <h2 className="text-3xl font-bold">
                  {new Intl.NumberFormat("en-US").format(
                    data?.reportedReviews ?? 0
                  )}
                </h2>
              </div>
              <CardDescription className="text-muted-foreground font-medium">
                reports need an action
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      )}

      {ChartOverviewLoading ? (
        ""
      ) : (
        <div className="grid grid-cols-chart-dashboard gap h-[calc(100vh-400px)] ">
          {/* <div className="flex gap-3"> */}
          <Card className="hover:scale-103 hover:border-yellow-500 hover:border-[2px]">
            {" "}
            {/**max-w-[62.5%] w-full */}
            <CardHeader className="text-lg font-medium">Overview</CardHeader>
            <CardContent className="">
              <ChartContainer
                config={chartConfig}
                className="max-h-[200px] w-full"
              >
                <BarChart accessibilityLayer data={ChartOverview ?? []}>
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <CartesianGrid vertical={false} />
                  <Bar dataKey="client" fill="hsl(var(--chart-1)" radius={4} />
                  <Bar
                    dataKey="applicant"
                    fill="hsl(var(--chart-3)"
                    radius={4}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-sm">
              <div className="flex gap-2 font-medium leading-none">
                Trending up by 5.2% this month{" "}
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="text-muted-foreground">
                Showing registered clients and applicants for the last 6 months
              </div>
            </CardFooter>
          </Card>
          {/* <Card className="hover:scale-103 hover:border-yellow-500 hover:border-[2px] max-w-[37.5%] w-full">
              <CardHeader>
                <CardTitle>Bar Chart - Custom Label</CardTitle>
                <CardDescription>January - June 2024</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={chartConfig}
                  className="max-h-[200px] w-full"
                >
                  <BarChart
                    accessibilityLayer
                    data={chartData}
                    layout="vertical"
                    margin={{
                      right: 16,
                    }}
                  >
                    <CartesianGrid horizontal={false} />
                    <YAxis
                      dataKey="month"
                      type="category"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                      tickFormatter={(value) => value.slice(0, 3)}
                      hide
                    />
                    <XAxis dataKey="desktop" type="number" hide />
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent indicator="line" />}
                    />
                    <Bar
                      dataKey="desktop"
                      layout="vertical"
                      fill="var(--color-desktop)"
                      radius={4}
                    >
                      <LabelList
                        dataKey="desktop"
                        position="right"
                        offset={8}
                        className="fill-foreground"
                        fontSize={12}
                      />
                    </Bar>

                    <Bar
                      dataKey="mobile"
                      layout="vertical"
                      fill="var(--color-desktop)"
                      radius={4}
                    >
                      <LabelList
                        dataKey="mobile"
                        position="right"
                        offset={8}
                        className="fill-foreground"
                        fontSize={12}
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </CardContent>
              <CardFooter className="flex-col items-start gap-2 text-sm">
                <div className="flex gap-2 font-medium leading-none">
                  Trending up by 5.2% this month{" "}
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="leading-none text-muted-foreground">
                  Showing total visitors for the last 6 months
                </div>
              </CardFooter>
            </Card> */}
          {/* </div> */}
        </div>
      )}
      <div>
        <div></div>
      </div>
    </div>
  );
};

export default Dashboard;

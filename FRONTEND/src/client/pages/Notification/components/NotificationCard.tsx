import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import { useDispatch } from "react-redux";
import { logout } from "@/redux/slices/authSlice";
import { clientApi } from "@/services/axiosInstance";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";

type Props = {
  notification: INotificationResponse;
};

const NotificationCard = ({ notification }: Props) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");

    // Call revoke token api
    await clientApi.post("/api/Auth/revoke-token", {
      refreshToken: refreshToken,
    });

    dispatch(logout());
    queryClient.clear();
    navigate("/client/login", { replace: true });
  };

  return (
    <Card
      className={`${!notification.isRead ? "bg-green-50 rounded-none" : ""}`}
    >
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex flex-col gap-1">
            <CardTitle>{notification.title}</CardTitle>
            <div className="text-xs text-muted-foreground">
              {notification.createdDate}
            </div>
          </div>

          {!notification.isRead ? (
            <div className="h-2 w-2 rounded-full bg-red-700"> </div>
          ) : null}
        </div>
        <CardDescription>{notification.content}</CardDescription>
      </CardContent>
      <CardFooter className="flex justify-end">
        {notification.category === "New Applicant" ? (
          <Button size="sm">View Applicant</Button>
        ) : null}
        {notification.category === "Job Expiry" ? (
          <Button size="sm">Renew Job Posting</Button>
        ) : null}

        {notification.category === "Follow-Up" ? (
          <Link to={notification.actionLink}>
            <Button size="sm">View Applicant</Button>
          </Link>
        ) : null}
        {notification.category === "Page Authorization" ? (
          // <Link to={notification.actionLink}>
          <Button size="sm" onClick={handleLogout}>
            Apply Changes
          </Button>
        ) : // </Link>
        null}

        {notification.category === "Save" ? (
          // <Link to={notification.actionLink} replace={true}>
          //   <Button size="sm">View</Button>
          // </Link>

          <Button onClick={() => navigate(notification.actionLink)} size="sm">
            View
          </Button>
        ) : null}

        {notification.category === "Document Status" ? (
          <Button size="sm">View Account Status</Button>
        ) : null}
      </CardFooter>
    </Card>
  );
};

export default NotificationCard;

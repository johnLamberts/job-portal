import {
  Card,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import { Link } from "react-router-dom";

type Props = {
  notification: INotificationResponse;
  onUpdateReadStatus: (notifId: number) => Promise<void>;
};

const NotificationCard = ({ notification, onUpdateReadStatus }: Props) => {
  const hasActionLink = !!notification.actionLink?.trim();

  const CardBody = (
    <Card
      className={`mb-1 ${
        !notification.isRead ? "bg-green-50" : ""
      } hover:border-2 hover:border-cyan-400 ${
        hasActionLink ? "cursor-pointer" : ""
      }`}
    >
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex flex-col gap-1">
            <CardTitle>{notification.title}</CardTitle>
            <div className="text-xs text-muted-foreground">
              {notification.createdDate.toLocaleString()}
            </div>
          </div>
          {!notification.isRead && (
            <div className="h-2 w-2 rounded-full bg-red-700" />
          )}
        </div>

        <CardDescription
          className="custom-preview"
          dangerouslySetInnerHTML={{ __html: notification.content }}
        />
      </CardContent>
    </Card>
  );

  return hasActionLink ? (
    <Link
      to={notification.actionLink!}
      onClick={() => onUpdateReadStatus(notification.id)}
      className="block"
    >
      {CardBody}
    </Link>
  ) : (
    CardBody
  );
};

export default NotificationCard;

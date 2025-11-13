type Props = {};

import Announcements from "@/applicants/pages/Announcements/Announcements";

const Announcement = (props: Props) => {
  // const [getAnnounce, setAnnounce] = useState([]);
  // const _annoucelist = useMutation({
  //   mutationFn: getAnnouncementList,
  //   onSuccess: (d) => {
  //     let _data = d.data;
  //     if (d.msg != undefined && d.msg != "") {
  //       if (d.msg == "invalid") {
  //         _Message.requestInvalid(d.msg);
  //       } else if (d.msg == "success") {
  //         _Message.requestSuccess(d.msg);
  //       }
  //     } else {
  //       setAnnounce(_data.result);
  //     }
  //   },
  //   onError: (error: object) => {
  //     console.error(error.status);
  //   },
  // });
  // useEffect(() => {}, [getAnnounce]);
  // useEffect(() => {
  //   _annoucelist.mutate();
  // }, []);
  // useEffect(() => {
  //   SignalRService.startConnection("chathub");
  //   SignalRService.subscribeToEvent(
  //     "ReceiveAnnouncement",
  //     (newMessage: obj) => {
  //       addNewAnnouncement(newMessage);
  //     }
  //   );
  //   return () => {
  //     SignalRService.stopConnection();
  //   };
  // }, []);

  // // const addNewAnnouncement = (newData) => {
  // //   setAnnounce((prev) => [...prev, ...newData]); // Merging the new data into the existing array
  // // };
  // const addNewAnnouncement = (newData) => {
  //   setAnnounce((prev) => {
  //     const updatedList = Array.isArray(newData)
  //       ? [...prev, ...newData]
  //       : [...prev, newData];

  //     // Sort in descending order (assuming items have an "id" field)
  //     return updatedList.sort((a, b) => b.id - a.id);
  //   });
  // };
  // const testOrder = () => {
  //   return getAnnounce.sort((a, b) => b.id - a.id);
  // };
  return (
    <div className="p-4">
      <Announcements />
      {/* <div className="flex justify-between items-center grid-cols-2 mb-4">
        <h2 className="text-xl font-semibold ">Announcements</h2>
      </div>

      <div className="flex justify-center w-full">
        <div className="w-[70%]">
          {testOrder().map((_announce, index) => {
            return (
              <Card key={index} className="mb-3 ">
                <CardContent className="pt-6 grid grid-cols-announcement-card-grid items-center gap-4">
                  <div className="">{formatDate(_announce.postedDate)}</div>
                  <div className="p-3 border-l border-border">
                    <div className="flex items-center gap-1 mb-2">
                      <Megaphone className="text-muted-foreground" />
                      <CardTitle className="text-lg font-semibold">
                        {_announce.anTitle}
                      </CardTitle>
                    </div>

                    <CardDescription>{_announce.anBody}</CardDescription>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div> */}
    </div>
  );
};

export default Announcement;

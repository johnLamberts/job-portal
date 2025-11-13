/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.06.11     OFFSHORE-ARMAND 
*******************************************************************************/
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};
const VideoAdGuide = ({ isOpen, onOpenChange }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="
      p-4 sm:p-6 
      w-[95vw] sm:w-[80vw] md:w-[600px] 
      max-w-full 
      rounded-2xl 
      border border-accent 
      overflow-y-auto 
      max-h-[90vh]
    "
      >
        <DialogTitle className="text-lg sm:text-xl font-semibold text-center sm:text-left">
          Video Advertising Guide
        </DialogTitle>

        <DialogDescription className="space-y-4 text-foreground">
          <div className="space-y-4 mt-4">
            {/* --- Video details --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Duration",
                  text: "30 Sec. playback time",
                  iconPath:
                    "M14 7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7Zm2 9.387 4.684 1.562A1 1 0 0 0 22 17V7a1 1 0 0 0-1.316-.949L16 7.613v8.774Z",
                },
                {
                  title: "Aspect Ratio",
                  text: "16:9",
                  iconPath:
                    "M8 5a1 1 0 0 1 1-1h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-1a1 1 0 1 1 0-2h1V6H9a1 1 0 0 1-1-1Z M4 7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H4Zm0 11v-5.5h11V18H4Z",
                },
                {
                  title: "Dimensions",
                  text: "426x240, 640x360, 854x480, 1280x720, 1920x1080",
                  iconPath:
                    "M4 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4Zm16 7H4v7h16v-7ZM5 8a1 1 0 0 1 1-1h.01a1 1 0 0 1 0 2H6a1 1 0 0 1-1-1Zm4-1a1 1 0 0 0 0 2h.01a1 1 0 0 0 0-2H9Zm2 1a1 1 0 0 1 1-1h.01a1 1 0 1 1 0 2H12a1 1 0 0 1-1-1Z",
                },
                {
                  title: "File Format",
                  text: "MP4 and MOV",
                  iconPath:
                    "M9 7V2.221a2 2 0 0 0-.5.365L4.586 6.5a2 2 0 0 0-.365.5H9Zm2 0V2h7a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9h5a2 2 0 0 0 2-2Zm-2 4a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2H9Zm0 2h2v2H9v-2Zm7.965-.557a1 1 0 0 0-1.692-.72l-1.268 1.218a1 1 0 0 0-.308.721v.733a1 1 0 0 0 .37.776l1.267 1.032a1 1 0 0 0 1.631-.776v-2.984Z",
                },
                {
                  title: "File Size",
                  text: "Max of 20 MB",
                  iconPath:
                    "M9 7V2.221a2 2 0 0 0-.5.365L4.586 6.5a2 2 0 0 0-.365.5H9Zm2 0V2h7a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9h5a2 2 0 0 0 2-2Zm-2 4a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2H9Zm0 2h2v2H9v-2Zm7.965-.557a1 1 0 0 0-1.692-.72l-1.268 1.218a1 1 0 0 0-.308.721v.733a1 1 0 0 0 .37.776l1.267 1.032a1 1 0 0 0 1.631-.776v-2.984Z",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-3 sm:p-4 border rounded-lg shadow-sm flex items-center"
                >
                  <svg
                    className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 text-gray-800 dark:text-white mr-3 sm:mr-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d={item.iconPath}
                      clipRule="evenodd"
                    />
                  </svg>

                  <div>
                    <h3 className="text-base sm:text-lg font-semibold">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-md">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* --- Thumbnail Section --- */}
            <DialogTitle className="text-lg sm:text-xl font-semibold text-center sm:text-left">
              Thumbnail Requirements
            </DialogTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: "Image Format", text: "PNG and JPG" },
                { title: "Image Size", text: "Max of 150 KB" },
                { title: "Image Resolution", text: "300x200" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-3 sm:p-4 border rounded-lg shadow-sm flex items-center"
                >
                  <svg
                    className="w-8 h-8 sm:w-[33px] sm:h-[33px] text-gray-800 dark:text-white mr-4 sm:mr-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm16 2v8.586l-2.293-2.293a1 1 0 0 0-1.414 0L12 18l-2.293-2.293a1 1 0 0 0-1.414 0L4 20V5h16ZM8.5 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-md">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
};

export default VideoAdGuide;

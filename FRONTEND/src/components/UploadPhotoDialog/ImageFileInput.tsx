import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface Props {
  label: string;
  imgObjUrl?: string | null;
  imgfile?: File;
  imgFallBack: string;
  isBackground?: boolean;
  imgPreviewClassName?: string | undefined;
  onFileChange: (file?: File) => void;
  onClear: () => void;
}

const ImageFileInput = ({
  label,
  imgObjUrl,
  imgfile,
  imgFallBack,
  isBackground,
  imgPreviewClassName,
  onFileChange,
  onClear,
  ...props
}: Props) => {
  console.log("is background: ", isBackground);
  console.log("imgobjurl: ", imgObjUrl);
  return (
    <div className=" flex flex-col items-center gap-4 ">
      {!isBackground && (
        <img
          src={imgObjUrl ?? imgFallBack}
          alt="img"
          className={`rounded-full border-2 border-green-800 h-28 w-28 object-cover ${imgPreviewClassName}`}
        />
      )}

      {isBackground == true && (
        // <DialogContent
        //   className={`
        //     backgroundImage: url('${
        //       imgObjUrl ?? imgFallBack
        //     }')" w-[100px] h-[120px] bg-center bg-cover rounded-md relative border-b border-border flex justify-center items-center ${className}`}
        // ></DialogContent>
        <img
          src={imgObjUrl ?? imgFallBack}
          alt="img"
          className={`rounded border-2 border-green-800 object-cover ${imgPreviewClassName}`}
        />
      )}

      <div className="flex flex-col gap-2 items-center">
        <div className="flex flex-col gap-2 items-center">
          <Label className="">{label}</Label>
          <div className="max-w-[350px] flex items-center gap-2 ">
            {!imgObjUrl ? (
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) (file as any).fileType = "PROFILE PHOTO";
                  onFileChange(file);
                  // setAvatarPhoto(URL.createObjectURL(e.target.files![0]));
                  // handleFileChangeProfile(file);
                }}
              />
            ) : (
              <div className="w-[80%] line-clamp-1">
                {imgfile != undefined ? imgfile.name : "uploaded-img.png"}{" "}
              </div>
            )}

            <Button
              type="button"
              className={imgObjUrl != undefined ? "block" : "hidden"}
              variant={"outline"}
              onClick={() => {
                onClear();
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageFileInput;

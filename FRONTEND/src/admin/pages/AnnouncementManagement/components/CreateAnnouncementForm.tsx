import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

<form className="space-y-4 text-foreground">
  <div className="grid grid-cols-2 items-center gap-2 space-y-2">
    <Label
      htmlFor="user"
      className="text-sm font-medium text-muted-foreground flex gap-3"
    >
      Announcement for:
    </Label>
    <Select value={announcementData.user} onValueChange={handleSelectChange}>
      <SelectTrigger>
        <SelectValue placeholder="Select which user" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="clients">Clients</SelectItem>
          <SelectItem value="applicants">Applicants</SelectItem>
          <SelectItem value="all">All</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  </div>

  <div className="flex flex-col space-y-2">
    <Label
      htmlFor="title"
      className="text-sm font-medium text-muted-foreground flex gap-3"
    >
      Title
    </Label>
    <Textarea
      id="title"
      name="title"
      className="mt-1 p-2 border rounded"
      value={announcementData.title}
      onChange={handleChange}
    />
  </div>

  <div className="flex flex-col space-y-2">
    <Label
      htmlFor="content"
      className="text-sm font-medium text-muted-foreground flex gap-3"
    >
      Content
    </Label>
    <Textarea
      id="content"
      name="content"
      className="mt-1 p-2 border rounded"
      rows={5}
      value={announcementData.content}
      onChange={handleChange}
    />
  </div>

  <div className="flex flex-col space-y-2">
    <Label
      htmlFor="attachment"
      className="text-sm font-medium text-muted-foreground flex gap-3"
    >
      Attachment
    </Label>
    <Input
      id="attachment"
      className="mt-1 p-2 border rounded"
      type="file"
      onChange={handleFileChange}
    />
  </div>

  <div className="grid grid-cols-2 gap-3">
    <div className="flex flex-col space-y-2">
      <Label
        htmlFor="post_date"
        className="text-sm font-medium text-muted-foreground flex gap-3"
      >
        Post Date
      </Label>
      <Input
        id="post_date"
        name="postDate"
        className="mt-1 p-2 border rounded"
        type="date"
        value={announcementData.postDate}
        onChange={handleChange}
      />
    </div>

    <div className="flex flex-col space-y-2">
      <Label
        htmlFor="post_time"
        className="text-sm font-medium text-muted-foreground flex gap-3"
      >
        Time
      </Label>
      <Input
        id="post_time"
        name="postTime"
        className="mt-1 p-2 border rounded"
        type="time"
        value={announcementData.postTime}
        onChange={handleChange}
      />
    </div>
  </div>
  <div className="grid grid-cols-2 gap-3">
    <div className="flex flex-col space-y-2">
      <Label
        htmlFor="expired_date"
        className="text-sm font-medium text-muted-foreground flex gap-3"
      >
        Expired Date
      </Label>
      <Input
        id="expired_date"
        name="expiredDate"
        className="mt-1 p-2 border rounded"
        type="date"
        value={announcementData.expiredDate}
        onChange={handleChange}
      />
    </div>

    <div className="flex flex-col space-y-2">
      <Label
        htmlFor="expired_time"
        className="text-sm font-medium text-muted-foreground flex gap-3"
      >
        Time
      </Label>
      <Input
        id="expired_time"
        name="expiredDateTime"
        className="mt-1 p-2 border rounded"
        type="time"
        value={announcementData.expiredDateTime}
        onChange={handleChange}
      />
    </div>
  </div>

  <DialogFooter>
    {/* Send and Cancel Buttons */}
    <div className="flex justify-end space-x-2 mt-6">
      <Button
        variant="ghost"
        onClick={(e) => {
          e.preventDefault();
          onOpenChange(false);
        }}
      >
        Cancel
      </Button>
      <Button
        variant="default"
        onClick={handleSave}
        disabled={mutation?.status === "pending"}
      >
        {mutation?.status === "pending" ? "Saving..." : "Save"}
      </Button>
    </div>
  </DialogFooter>
</form>;

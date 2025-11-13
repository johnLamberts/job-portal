import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const EditDialog = ({ isOpen, onOpenChange }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[50vw] p-6 rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update Terms and Condition</DialogTitle>
        <Textarea rows={20}>
          Lorem ipsum dolor sit amet consectetur, adipisicing elit. Suscipit
          obcaecati ipsam id dolores quia ipsum, consequuntur dignissimos a
          commodi possimus vel at quos repellat nesciunt amet eaque laudantium
          ratione necessitatibus rerum enim! Dolor eveniet neque, ratione nobis
          fuga expedita doloremque nulla veritatis ducimus provident natus
          quaerat maxime optio rem, eum totam atque. Fugiat doloribus minima
          alias amet perspiciatis molestias eius, beatae ex magni placeat quo
          doloremque animi, saepe nesciunt quidem error possimus repudiandae,
          laboriosam ipsa modi quas nostrum consequuntur! Assumenda eaque hic
          aspernatur maiores, molestias aliquid nam iste nostrum impedit neque
          eum quae placeat quis non similique asperiores laborum. Assumenda qui
          ex dicta rerum voluptatum explicabo numquam esse unde molestias natus
          sapiente rem magnam minus iusto error eligendi repellat maxime modi,
          consectetur quod tempora deserunt aliquid consequatur. Adipisci est at
          veritatis eaque? Tempore nobis numquam deleniti optio voluptatem
          facilis veritatis non natus quidem sapiente animi laudantium,
          obcaecati cumque explicabo nisi dolorem, similique dolorum possimus
          magnam, est repellendus? Molestiae libero quaerat doloremque? Qui in
          quibusdam alias, beatae laudantium voluptas, nemo facere consectetur
          facilis ullam quasi corrupti consequatur saepe officiis, voluptatibus
          modi rerum ad nulla magnam iusto sint! Eveniet, possimus laudantium,
          quas sequi explicabo iure vel blanditiis quibusdam minima nemo
          consectetur? Repudiandae!
        </Textarea>
        <DialogFooter>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={() => onOpenChange(false)}>Save</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditDialog;

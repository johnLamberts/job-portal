import { useState } from "react";
import Editor, { ContentEditableEvent } from "react-simple-wysiwyg";
import { toast } from "sonner";

const AnnoucementEditor = () => {
  const [html, setHtml] = useState("my <b>HTML</b>");

  function onChange(e: ContentEditableEvent) {
    setHtml(e.target.value);
  }

  return (
    <Editor
      onPaste={(e) => {
        const clipboardItems = Array.from(e.clipboardData?.items ?? []);
        const hasImageFile = clipboardItems.some((item) =>
          item.type.startsWith("image/")
        );
        const html = e.clipboardData?.getData("text/html") || "";
        const hasImageTag = /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(
          html
        );

        if (hasImageFile || hasImageTag) {
          e.preventDefault();
          toast.info("Pasting images is not allowed!");
        }
      }}
      containerProps={{ style: { resize: "vertical" } }}
      value={html}
      onChange={onChange}
    />
  );
};
export default AnnoucementEditor;

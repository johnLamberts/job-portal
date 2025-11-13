import { ScrollArea } from "@/components/ui/scroll-area";
import { ComponentProps, CSSProperties, useEffect, useRef } from "react";
import {
  Editor,
  EditorProvider,
  Toolbar,
  BtnNumberedList,
  BtnBulletList,
  BtnUndo,
  BtnUnderline,
  BtnRedo,
  BtnItalic,
  BtnBold,
} from "react-simple-wysiwyg";

type BasicTextEditorProps = ComponentProps<"div"> & {
  editorVal: string;
  valSetter?: (e: any) => void;
  readonly?: boolean;
  placeholder?: string;
};

function BasicTextEditor({
  editorVal,
  valSetter,
  readonly = false,
  placeholder,
  ...rest
}: BasicTextEditorProps) {
  const editorRef = useRef(null);
  const scrollRef = useRef(null);
  useEffect(() => {
    if (readonly)
      (editorRef!.current! as any).parentElement.classList.remove("rsw-editor");
  }, []);

  const style: CSSProperties = readonly
    ? {
        resize: "none",
        border: 0,
        width: "auto",
        overflowWrap: "break-word",
        wordBreak: "break-word",
        whiteSpace: "pre-wrap",
      }
    : {
        resize: "vertical",
        width: "auto",
        overflowWrap: "break-word",
        wordBreak: "break-word",
        whiteSpace: "pre-wrap",
      };
  return (
    <div className={readonly ? "h-fit w-fit" : ""} {...rest}>
      <EditorProvider>
        {!readonly ? (
          <ScrollArea
            viewportRef={scrollRef}
            className="relative h-[230px] break"
          >
            <EditorWrapper
              editorVal={editorVal}
              editorRef={editorRef}
              readonly={readonly}
              style={style}
              valSetter={valSetter}
              placeholder={placeholder}
            />
          </ScrollArea>
        ) : (
          <EditorWrapper
            editorVal={editorVal}
            editorRef={editorRef}
            readonly={readonly}
            style={style}
            valSetter={valSetter}
          />
        )}
      </EditorProvider>
    </div>
  );
}

const EditorWrapper = ({
  editorRef,
  readonly,
  style,
  editorVal,
  valSetter,
  placeholder,
}: {
  editorRef: any;
  readonly: boolean;
  style: CSSProperties;
  editorVal: string;
  valSetter?: (e: any) => void;
  placeholder?: string;
}) => {
  return (
    <Editor
      className="relative"
      ref={editorRef}
      containerProps={{
        style: readonly
          ? { ...style }
          : { ...style, minHeight: "230px", overflow: "unset" },
      }}
      value={editorVal}
      placeholder={placeholder}
      onChange={valSetter ? (e) => valSetter(e.target.value) : () => {}}
      disabled={readonly}
      // linkProps={{ href: "" }}
    >
      {!readonly && (
        <Toolbar
          style={{
            position: "sticky",
            top: "0",
            width: "100%",
            zIndex: 3,
          }}
        >
          <BtnRedo />
          <BtnUndo />
          <BtnBold />
          <BtnItalic />
          <BtnUnderline />
          <BtnBulletList />
          <BtnNumberedList />
        </Toolbar>
      )}
    </Editor>
  );
};

export default BasicTextEditor;

export const filterHtmlStringForDisplay = (htmlString: string) => {
  return (
    htmlString
      .replace(/<img .*?>/g, "")
      .replace(/style="[a-zA-Z0-9:;\.\s\(\)\-\,]*"/gi, "")
      // .replace(/(?<=href=")[^"]*/g, "")
      .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/g, "$1")
  );
};

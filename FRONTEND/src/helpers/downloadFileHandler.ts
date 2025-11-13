import { AxiosResponse } from "axios";

export const downloadFileHandler = (
  response: AxiosResponse<any, any>,
  fileName?: string
) => {
  if (response != null) {
    const blob = new Blob([response.data], {
      type: response.headers["content-type"],
    });

    // Trigger download
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.setAttribute("download", `${fileName}.zip`);
    document.body.appendChild(link);
    link.click();

    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);
  }
};

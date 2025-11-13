import moment from "moment";

export const formatDate = (dateString: string | Date): string => {
  if (!dateString) return ""; //return if null or undefined
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return ""; //handle invalid dates
  // return date.toLocaleDateString(undefined, {
  //   month: "short",
  //   day: "numeric",
  //   year: "numeric",
  // });
  return moment(date).format("ll");
};

// Date formatter for Month and Year only
export const formatDateMonthYear = (dateString: string | Date): string => {
  if (!dateString) return ""; //return if null or undefined
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return ""; //handle invalid dates
  return date.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
};
// Function to calculate days since the job was posted
export const daysSincePosted = (postedDate: string) => {
  const posted = new Date(postedDate);
  const today = new Date();
  const differenceInTime = today.getTime() - posted.getTime();
  const daysPassed = Math.floor(differenceInTime / (1000 * 3600 * 24));

  if (daysPassed === 0) return "Today";
  if (daysPassed === 1) return "1 day ago";
  return `${daysPassed} days ago`;
};

// Calculate age based on birthdate
export const getAge = (birthDate: Date) => {
  // Ensure birthDate is a valid Date object
  const date = birthDate instanceof Date ? birthDate : new Date(birthDate);

  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
    age--;
  }

  return age;
};

export const getTimeAgo = (createdDate: string) => {
  const created = new Date(createdDate);
  const now = new Date();
  const timeDiff = (now - created) / 1000; // Convert milliseconds to seconds

  if (timeDiff < 60)
    return `${Math.floor(timeDiff)} sec${
      Math.floor(timeDiff) !== 1 ? "s" : ""
    } ago`;
  if (timeDiff < 3600)
    return `${Math.floor(timeDiff / 60)} min${
      Math.floor(timeDiff / 60) !== 1 ? "s" : ""
    } ago`;
  if (timeDiff < 86400)
    return `${Math.floor(timeDiff / 3600)} hr${
      Math.floor(timeDiff / 3600) !== 1 ? "s" : ""
    } ago`;
  if (timeDiff < 2592000)
    return `${Math.floor(timeDiff / 86400)} day${
      Math.floor(timeDiff / 86400) !== 1 ? "s" : ""
    } ago`;
  if (timeDiff < 31536000)
    return `${Math.floor(timeDiff / 2592000)} month${
      Math.floor(timeDiff / 2592000) !== 1 ? "s" : ""
    } ago`;

  return `${Math.floor(timeDiff / 31536000)} yr${
    Math.floor(timeDiff / 31536000) !== 1 ? "s" : ""
  } ago`;
};

export const format1 = (
  year: number,
  month: number,
  day: number,
  addMonth: number = 0
) => {
  //1998-12-28
  return `${year}-${String(month + addMonth).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")}`;
};

export const getLocalTime = (date?: Date | string) => {
  if (!date) {
    return "-";
    // return new Date(date).toLocaleTimeString();
  }
  const utcDateString =
    typeof date === "string" && !date.includes("z") ? `${date}z` : date;
  return moment(utcDateString).format("LT");
};

export const to12Hour = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute.toString().padStart(2, "0")} ${period}`;
};

export const getMonthNameFromNumber = (month: number) => {
  const date = new Date(2025, month - 1, 1);

  return date.toLocaleString("en-US", { month: "long" });
};

// Formats to YYYY-MM-DD (Standard format to parse correctly by API)
export const formatToIsoDateString = (date: Date | string) => {
  const momentDateObj = moment(date);

  const formattedDate = momentDateObj.format("YYYY-MM-DD");

  return formattedDate;
};

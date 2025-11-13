export const getLocationFromCode = (location: string) => {
  switch (location) {
    case "ph":
      return "philippines";
    case "jp":
      return "japan";
    case "kr":
      return "korea";
    case "cn":
      return "china";
    default:
      return location;
  }
};

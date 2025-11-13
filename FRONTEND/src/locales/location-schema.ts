export interface LocationSchema {
  [country: string]: {
    [province: string]: string[];
  };
}

import axios from "axios";

export interface IExchangeRateResponse {
  conversion_rates: {
    [key: string]: number;
  };
}

export class CurrencyService {
  private static readonly API_KEY = "e8100f089b4123337b98abeb";
  // private static readonly API_URL = `https://api.exchangeratesapi.io/v1/latest?access_key=${this.API_KEY}&base=PHP`;

  // https://v6.exchangerate-api.com/v6/YOUR-API-KEY/latest/USD
  // private static readonly API_URL = `https://api.exchangeratesapi.io/v1/latest`;
  private static readonly API_URL = `https://v6.exchangerate-api.com/v6/${this.API_KEY}/latest/USD`;

  // private static readonly API_URL = `https://v6.exchangerate-api.com/v6/${this.API_KEY}/PHP`;
  private static cachedRate: number | null = localStorage.getItem(
    "cachedRate.rate",
  )
    ? Number(localStorage.getItem("cachedRate.rate"))
    : null; // will store this in local storage
  private static lastUpdated: Date | null = localStorage.getItem(
    "cachedRate.lastUpdated",
  )
    ? new Date(String(localStorage.getItem("cachedRate.lastUpdated")))
    : null;
  private static readonly CACHE_DURATION = 60 * 60 * 10000; // 1 hour in ms

  public static getPhpToUsdRate = async () => {
    if (
      this.cachedRate &&
      this.lastUpdated &&
      Date.now() - this.lastUpdated.getTime() < this.CACHE_DURATION
    ) {
      return this.cachedRate;
    }

    try {
      // const response = await fetch(this.API_URL);
      const response = await axios.get(this.API_URL);
      const data: IExchangeRateResponse = await response.data;

      this.cachedRate = data.conversion_rates.PHP;
      this.lastUpdated = new Date();

      // store in local storage
      localStorage.setItem(
        "cachedRate",
        JSON.stringify({
          rate: this.cachedRate,
          lastUpdated: this.lastUpdated,
        }),
      );

      return this.cachedRate;
    } catch (error) {
      console.error("Currency conversion failed: ", error);
      return 0;
    }
  };

  public static convertPhpToUsd = (phpAmount: number, usdRate?: number) => {
    if (!usdRate) {
      throw Error("Cannot convert to USD");
    }
    return phpAmount / usdRate;
  };
}

export const formatToCurrency = (number: number, currency?: string) => {
  try {
    if (currency) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        maximumFractionDigits: 2, // Removes decimal places
      }).format(number);
    } else {
      // Convert to dollar
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2, // Removes decimal places
      }).format(number);
    }
  } catch (error) {
    return "-";
  }
};

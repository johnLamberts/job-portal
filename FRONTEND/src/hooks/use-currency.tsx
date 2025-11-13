import { CurrencyService } from "@/helpers/currencyFormatter";
import { useEffect, useState } from "react";

export const useCurrency = () => {
  const [usdRate, setUsdRate] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRate = async () => {
      try {
        setIsLoading(true);
        const usdRate = await CurrencyService.getPhpToUsdRate();
        setUsdRate(usdRate);
        setError(null);
      } catch (error) {
        console.error(error);
        setError("Failed to fetch exchange rate");
      } finally {
        setIsLoading(false);
      }
    };
    fetchRate();
  }, []);

  const convertToUsd = (phpAmount: number) => {
    if (usdRate) {
      try {
        return CurrencyService.convertPhpToUsd(phpAmount, usdRate);
      } catch (error) {
        throw error;
      }
    }
  };

  const formatToCurrency = (amount: number, currency: "PHP" | "USD") => {
    try {
      const amountToDisplay = currency == "USD" ? convertToUsd(amount) : amount;

      if (amountToDisplay) {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: currency,
          maximumFractionDigits: 2, // Removes decimal places
        }).format(amountToDisplay);
      }
    } catch (error) {
      return "-";
    }
  };

  return { usdRate, isLoading, error, formatToCurrency };
};

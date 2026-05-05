import { useEffect, useState } from "react";
import type { PriceItem, Token } from "../types";

const PRICE_URL = "https://interview.switcheo.com/prices.json";

export function useTokenPrices() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchPrices = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(PRICE_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch token prices.");
        }

        const data: PriceItem[] = await response.json();
        const latestPrices = new Map<string, PriceItem>();

        data.forEach((item) => {
          if (
            !item.currency ||
            !Number.isFinite(item.price) ||
            item.price <= 0
          ) {
            return;
          }

          const current = latestPrices.get(item.currency);

          if (!current || new Date(item.date) > new Date(current.date)) {
            latestPrices.set(item.currency, item);
          }
        });

        const result: Token[] = Array.from(latestPrices.values())
          .map((item) => ({
            symbol: item.currency,
            price: item.price,
            icon: `/tokens/${item.currency}.svg`,
          }))
          .sort((a, b) => a.symbol.localeCompare(b.symbol));

        setTokens(result);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setError("Could not load token prices. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrices();

    return () => controller.abort();
  }, []);

  return {
    tokens,
    isLoading,
    error,
  };
}

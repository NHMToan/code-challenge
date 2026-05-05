import { useMemo, useState } from "react";
import { useTokenPrices } from "../../hooks/useTokenPrices";
import { formatNumber, formatUsd } from "../../utils/format";
import { TokenSelect } from "../TokenSelect";
import "./index.scss";

const DEFAULT_FROM_TOKEN = "ETH";
const DEFAULT_TO_TOKEN = "USDC";

export function CurrencySwapForm() {
  const { tokens, isLoading, error: loadError } = useTokenPrices();

  const [fromToken, setFromToken] = useState(DEFAULT_FROM_TOKEN);
  const [toToken, setToToken] = useState(DEFAULT_TO_TOKEN);
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const selectedFromToken =
    tokens.find((token) => token.symbol === fromToken) ?? tokens[0];

  const selectedToToken =
    tokens.find((token) => token.symbol === toToken) ?? tokens[1];

  const normalizedFromToken = selectedFromToken?.symbol ?? "";
  const normalizedToToken = selectedToToken?.symbol ?? "";

  const numericAmount = Number(amount);

  const receiveAmount = useMemo(() => {
    if (
      !selectedFromToken ||
      !selectedToToken ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      return 0;
    }

    return (numericAmount * selectedFromToken.price) / selectedToToken.price;
  }, [numericAmount, selectedFromToken, selectedToToken]);

  const validationError = useMemo(() => {
    if (!amount) return "";
    if (!Number.isFinite(numericAmount)) return "Please enter a valid amount.";
    if (numericAmount <= 0) return "Amount must be greater than 0.";
    if (normalizedFromToken === normalizedToToken) {
      return "Please select two different tokens.";
    }

    return "";
  }, [amount, numericAmount, normalizedFromToken, normalizedToToken]);

  const exchangeRate = useMemo(() => {
    if (!selectedFromToken || !selectedToToken) return 0;
    return selectedFromToken.price / selectedToToken.price;
  }, [selectedFromToken, selectedToToken]);

  const canSubmit =
    Boolean(amount) &&
    !validationError &&
    !isSubmitting &&
    Boolean(selectedFromToken) &&
    Boolean(selectedToToken);

  const handleAmountChange = (value: string) => {
    if (!/^\d*\.?\d*$/.test(value)) return;

    setAmount(value);
    setSuccessMessage("");
  };

  const handleReverse = () => {
    setFromToken(normalizedToToken);
    setToToken(normalizedFromToken);
    setSuccessMessage("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit) return;

    setIsSubmitting(true);
    setSuccessMessage("");

    await new Promise((resolve) => setTimeout(resolve, 900));

    setIsSubmitting(false);
    setSuccessMessage(
      `Swap submitted: ${formatNumber(numericAmount)} ${normalizedFromToken} → ${formatNumber(
        receiveAmount,
      )} ${normalizedToToken}`,
    );
  };

  if (isLoading) {
    return (
      <main className="swap-page">
        <section className="swap-card swap-card--loading">
          <div />
          <div />
          <div />
        </section>
      </main>
    );
  }

  if (loadError || tokens.length < 2) {
    return (
      <main className="swap-page">
        <section className="swap-card swap-card--error">
          <h1>Unable to load prices</h1>
          <p>{loadError || "Not enough token data to create a swap."}</p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="swap-page">
      <form className="swap-card" onSubmit={handleSubmit}>
        <header className="swap-card__header">
          <div>
            <p>Fancy Form</p>
            <h1>Currency Swap</h1>
            <span>Swap assets using the latest available token prices.</span>
          </div>
        </header>

        <section className="swap-box">
          <div className="swap-box__top">
            <label htmlFor="amount">You pay</label>
            {selectedFromToken && (
              <span>{formatUsd(selectedFromToken.price)}</span>
            )}
          </div>

          <input
            id="amount"
            value={amount}
            onChange={(event) => handleAmountChange(event.target.value)}
            placeholder="0.00"
            inputMode="decimal"
          />

          <TokenSelect
            label="From"
            value={normalizedFromToken}
            tokens={tokens}
            disabledToken={normalizedToToken}
            onChange={setFromToken}
          />
        </section>

        <button
          type="button"
          className="swap-card__reverse"
          onClick={handleReverse}
          aria-label="Reverse selected tokens"
        >
          ⇅
        </button>

        <section className="swap-box">
          <div className="swap-box__top">
            <label>You receive</label>
            {selectedToToken && <span>{formatUsd(selectedToToken.price)}</span>}
          </div>

          <div className="swap-box__receive">
            {receiveAmount > 0 ? formatNumber(receiveAmount) : "0.000000"}
          </div>

          <TokenSelect
            label="To"
            value={normalizedToToken}
            tokens={tokens}
            disabledToken={normalizedFromToken}
            onChange={setToToken}
          />
        </section>

        <section className="swap-details">
          <div>
            <span>Rate</span>
            <strong>
              1 {normalizedFromToken} ≈ {formatNumber(exchangeRate)}{" "}
              {normalizedToToken}
            </strong>
          </div>

          <div>
            <span>Estimated value</span>
            <strong>
              {formatUsd(numericAmount * (selectedFromToken?.price ?? 0))}
            </strong>
          </div>
        </section>

        {validationError && (
          <p className="swap-alert swap-alert--error">{validationError}</p>
        )}
        {successMessage && (
          <p className="swap-alert swap-alert--success">{successMessage}</p>
        )}

        <button
          className="swap-card__submit"
          type="submit"
          disabled={!canSubmit}
        >
          {isSubmitting ? <span className="swap-card__spinner" /> : "Swap now"}
        </button>
      </form>
    </main>
  );
}

import { useMemo, useRef, useState } from "react";
import type { Token } from "../../types";
import { formatUsd } from "../../utils/format";
import "./index.scss";

type Props = {
  label: string;
  value: string;
  tokens: Token[];
  disabledToken?: string;
  onChange: (value: string) => void;
};

export function TokenSelect({
  label,
  value,
  tokens,
  disabledToken,
  onChange,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedToken = tokens.find((token) => token.symbol === value);

  const filteredTokens = useMemo(() => {
    return tokens.filter((token) =>
      token.symbol.toLowerCase().includes(keyword.trim().toLowerCase()),
    );
  }, [tokens, keyword]);

  const handleSelect = (symbol: string) => {
    if (symbol === disabledToken) return;

    onChange(symbol);
    setIsOpen(false);
    setKeyword("");
  };

  return (
    <div className="token-select" ref={wrapperRef}>
      <div className="token-select__label">{label}</div>

      <button
        type="button"
        className="token-select__trigger"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="token-select__selected">
          {selectedToken && (
            <img
              src={selectedToken.icon}
              alt={selectedToken.symbol}
              onError={(event) => {
                event.currentTarget.src = "/tokens/USD.svg";
              }}
            />
          )}

          <strong>{selectedToken?.symbol || "Select token"}</strong>
        </span>

        <span className={`token-select__chevron ${isOpen ? "is-open" : ""}`}>
          ⌄
        </span>
      </button>

      {isOpen && (
        <div className="token-select__dropdown">
          <div className="token-select__search">
            <input
              autoFocus
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Search to Select"
            />
            <span>⌕</span>
          </div>

          <div className="token-select__menu">
            {filteredTokens.length > 0 ? (
              filteredTokens.map((token) => {
                const isDisabled = token.symbol === disabledToken;

                return (
                  <button
                    type="button"
                    key={token.symbol}
                    disabled={isDisabled}
                    className={`token-select__option ${
                      token.symbol === value ? "is-selected" : ""
                    }`}
                    onClick={() => handleSelect(token.symbol)}
                  >
                    <img
                      src={token.icon}
                      alt={token.symbol}
                      onError={(event) => {
                        event.currentTarget.src = "/tokens/USD.svg";
                      }}
                    />

                    <span>
                      <strong>{token.symbol}</strong>
                      <small>{formatUsd(token.price)}</small>
                    </span>

                    {isDisabled && <em>Selected</em>}
                  </button>
                );
              })
            ) : (
              <div className="token-select__empty">No token found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Problem 3: Messy React
 *
 * Part 1: Original code with inline comments pointing out issues.
 * Part 2: Refactored code with comments explaining the fixes.
 */

/* -------------------------------------------------------------------------- */
/* PART 1: ORIGINAL CODE WITH ISSUES                                           */
/* -------------------------------------------------------------------------- */

/*
interface WalletBalance {
  currency: string;
  amount: number;
  // ISSUE: blockchain is missing from this interface, but is used in the code below.
}

interface FormattedWalletBalance {
  currency: string;
  amount: number;
  formatted: string;
  // ISSUE: blockchain is missing from this interface, but is used in the code below.
}

interface Props extends BoxProps {
  // ISSUE: Props is empty and doesn't include any of the props used in the component.
}

const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props;
  // ISSUE: children is not used in the component, but is included in the props.
  const balances = useWalletBalances();
  const prices = usePrices();

  const getPriority = (blockchain: any): number => {
  // ISSUE: blockchain is typed as any, which is not type-safe. It should be typed as a specific union of blockchain names.
    switch (blockchain) {
      case 'Osmosis':
        return 100;
      case 'Ethereum':
        return 50;
      case 'Arbitrum':
        return 30;
      case 'Zilliqa':
        return 20;
      case 'Neo':
        return 20;
      default:
        return -99;
    }
  };

  const sortedBalances = useMemo(() => {
    return balances
      .filter((balance: WalletBalance) => {
        const balancePriority = getPriority(balance.blockchain);
        // ISSUE: WalletBalance does not define 'blockchain'
        if (lhsPriority > -99) {
        // ISSUE: `lhsPriority` is undefined. Should use `balancePriority`.
          if (balance.amount <= 0) {
           // ISSUE: Logic is inverted. This keeps zero/negative balances.
            return true;
          }
        }

        return false;
      })
      .sort((lhs: WalletBalance, rhs: WalletBalance) => {
        const leftPriority = getPriority(lhs.blockchain);
        const rightPriority = getPriority(rhs.blockchain);
        // ISSUE: WalletBalance does not define `blockchain`.
        if (leftPriority > rightPriority) {
          return -1;
        } else if (rightPriority > leftPriority) {
          return 1;
        }
        // ISSUE: Missing `return 0` for equal priorities.
      });
  }, [balances, prices]);
    // ISSUE: `prices` is not used inside this useMemo, so this causes unnecessary recomputation.
  const formattedBalances = sortedBalances.map((balance: WalletBalance) => {
    return {
      ...balance,
      formatted: balance.amount.toFixed(),
    // ISSUE: toFixed() defaults to 0 decimals, which may lose precision.
    };
  });
  // ISSUE: formattedBalances is created but never used.
  const rows = sortedBalances.map(
    (balance: FormattedWalletBalance, index: number) => {
      // ISSUE: sortedBalances contains WalletBalance, not FormattedWalletBalance.
      // Therefore `balance.formatted` will be undefined.
      const usdValue = prices[balance.currency] * balance.amount;
      // ISSUE: prices[balance.currency] may be undefined, causing NaN.
      return (
        <WalletRow
          className={classes.row}
          key={index}
          // ISSUE: index as key is unstable when list order changes.

          amount={balance.amount}
          usdValue={usdValue}
          formattedAmount={balance.formatted}
        />
      );
    }
  );

  return <div {...rest}>{rows}</div>;
  // ISSUE: children was destructured but not rendered.
};
*/

/* -------------------------------------------------------------------------- */
/* PART 2: REFACTORED CODE                                                     */
/* -------------------------------------------------------------------------- */

import React, { useMemo } from "react";

type Blockchain = "Osmosis" | "Ethereum" | "Arbitrum" | "Zilliqa" | "Neo";

interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: Blockchain;
}

type Props = BoxProps;
// FIX: Move priority mapping outside the component.
// This avoids recreating it on every render and makes it easier to maintain.
const BLOCKCHAIN_PRIORITY: Record<Blockchain, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};
// FIX: Use a typed parameter instead of `any`.
const getPriority = (blockchain: Blockchain): number => {
  return BLOCKCHAIN_PRIORITY[blockchain] ?? -99;
};

const WalletPage: React.FC<Props> = ({ children, ...rest }) => {
  const balances = useWalletBalances();
  const prices = usePrices();

  const sortedBalances = useMemo(() => {
    return balances
      .filter((balance: WalletBalance) => {
        // FIX: Use the correct priority variable.
        // FIX: Keep only supported chains and positive balances.
        return getPriority(balance.blockchain) > -99 && balance.amount > 0;
      })
      .sort((left: WalletBalance, right: WalletBalance) => {
        // FIX: Always return a number.
        // Higher priority should appear first.
        return getPriority(right.blockchain) - getPriority(left.blockchain);
      });
    // FIX: `prices` removed because sorting/filtering does not depend on prices.
  }, [balances]);

  const rows = useMemo(() => {
    return sortedBalances.map((balance: WalletBalance) => {
      // FIX: Safe fallback prevents NaN when price is missing.
      const price = prices[balance.currency] ?? 0;

      const usdValue = price * balance.amount;
      // FIX: Use explicit decimals for predictable formatting.
      const formattedAmount = balance.amount.toFixed(2);

      return (
        <WalletRow
          className={classes.row}
          // FIX: Use a stable key instead of array index.
          key={`${balance.blockchain}-${balance.currency}`}
          amount={balance.amount}
          usdValue={usdValue}
          formattedAmount={formattedAmount}
        />
      );
    });
  }, [sortedBalances, prices]);

  return (
    <div {...rest}>
      {rows}
      {/* FIX: Render children instead of silently dropping them. */}
      {children}
    </div>
  );
};

export default WalletPage;

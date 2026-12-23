# Build notes: piece 1 (Production Budget)

Branch: `ticket/money-two-decimals`

- New `src/utils/money.js` exposes `window.formatMoney`. Wired in both HTML files, before `validations.js`.
- About 40 amounts on the Production Budget screen now go through the helper.
- A raw negative net income used to read "$-500"; it now reads "-$500.00".
- Left as is: Royalties and Break-even figures (already two decimals with a comma, via a local `fmt`), chart edge labels (whole dollars), the "Last updated" time.
- Not in this piece: budget widget, Financial production budgets list, RestrictedFundsWidget (piece 2).

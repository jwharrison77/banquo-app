/**
 * One shared way to show money on screen: US dollars, a comma for
 * thousands and always two decimals. $39.50, $1,250.00, -$12.00.
 * Display only. Stored amounts never change.
 */
(function (global) {
  const moneyFormat = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  function formatMoney(amount) {
    const n = Number(amount);
    if (amount === null || amount === undefined || amount === '' || !Number.isFinite(n)) {
      return moneyFormat.format(0);
    }
    // Avoid showing "-$0.00" for tiny negative rounding leftovers.
    return moneyFormat.format(Math.abs(n) < 0.005 ? 0 : n);
  }

  global.formatMoney = formatMoney;
})(window);

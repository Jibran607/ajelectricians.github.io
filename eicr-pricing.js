// Approved residential EICR tiers, shared by all five calculators.
window.AJEICRPricing = Object.freeze({
  residential(bedrooms) {
    const prices = {Studio: 100, '1': 110, '2': 120, '3': 120, '4': 130, '5+': 150};
    return Object.hasOwn(prices, bedrooms) ? prices[bedrooms] : null;
  }
});

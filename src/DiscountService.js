class DiscountService {
  calculate(amount, customerType) {
    if (
      typeof amount !== 'number' ||
      Number.isNaN(amount) ||
      amount < 0
    ) {
      throw new Error('Valor da compra inválido');
    }

    if (customerType === 'VIP') {
      return amount >= 1000
        ? Number((amount * 0.20).toFixed(3))
        : Number((amount * 0.10).toFixed(3));
    }

    if (customerType === 'REGULAR') {
      return amount >= 500
        ? Number((amount * 0.05).toFixed(3))
        : 0;
    }

    return 0;
  }
}

module.exports = DiscountService;
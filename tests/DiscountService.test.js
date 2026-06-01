const DiscountService = require('../src/DiscountService');

describe('DiscountService', () => {
  let discountService;

  beforeEach(() => {
    discountService = new DiscountService();
  });

  describe('Validação de Entradas', () => {
    test('deve lançar erro para valor negativo', () => {
      expect(() => {
        discountService.calculate(-10, 'VIP');
      }).toThrow('Valor da compra inválido');
    });

    test('deve aceitar valor zero sem lançar erro', () => {
      expect(() => {
        discountService.calculate(0, 'REGULAR');
      }).not.toThrow();
    });

    test.each([
      null,
      undefined,
      NaN,
      '100'
    ])(
      'deve lançar erro para valor inválido: %p',
      (invalidValue) => {
        expect(() => {
          discountService.calculate(invalidValue, 'VIP');
        }).toThrow('Valor da compra inválido');
      }
    );
  });

  describe('Cliente não cadastrado', () => {
    test('deve retornar 0 de desconto', () => {
      
      const amount = 300;
      const customerType = 'GUEST';

      
      const result = discountService.calculate(
        amount,
        customerType
      );

     
      expect(result).toBe(0);
    });
  });

  describe('Regras VIP e REGULAR', () => {
    test.each([
      ['VIP', 999.99, 99.999],
      ['VIP', 1000.00, 200.00],
      ['REGULAR', 499.99, 0],
      ['REGULAR', 500.00, 25.00],
    ])(
      'deve calcular corretamente desconto para %s com valor %f',
      (customerType, amount, expected) => {
        const result = discountService.calculate(
          amount,
          customerType
        );

        expect(result).toBe(expected);
      }
    );
  });
});
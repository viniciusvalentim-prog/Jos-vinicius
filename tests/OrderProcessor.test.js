const OrderProcessor = require('../src/OrderProcessor');

describe('OrderProcessor', () => {
  let paymentGateway;
  let emailService;
  let orderProcessor;

  beforeEach(() => {
    paymentGateway = {
      charge: jest.fn(),
    };

    emailService = {
      sendReceipt: jest.fn(),
      sendFailureNotification: jest.fn(),
    };

    jest.clearAllMocks();

    orderProcessor = new OrderProcessor(
      paymentGateway,
      emailService
    );
  });

  describe('Guard Clauses', () => {
    test('deve rejeitar usuário null', async () => {
      await expect(
        orderProcessor.processOrder(null, 100)
      ).rejects.toThrow('Usuário inválido');

      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });

    test('deve rejeitar usuário sem email', async () => {
      const user = {
        id: 1,
      };

      await expect(
        orderProcessor.processOrder(user, 100)
      ).rejects.toThrow('Usuário inválido');

      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });
  });

  describe('Caminho Feliz', () => {
    test('deve processar pedido com sucesso', async () => {
      const user = {
        id: 1,
        email: 'teste@email.com',
      };

      paymentGateway.charge.mockResolvedValue(true);

      const result = await orderProcessor.processOrder(
        user,
        500
      );

      expect(result).toEqual({
        status: 'SUCCESS',
      });

      expect(paymentGateway.charge)
        .toHaveBeenCalledWith(1, 500);

      expect(emailService.sendReceipt)
        .toHaveBeenCalledWith(
          'teste@email.com',
          500
        );
    });
  });

  describe('Pagamento recusado', () => {
    test('deve enviar notificação de falha', async () => {
      const user = {
        id: 1,
        email: 'teste@email.com',
      };

      paymentGateway.charge.mockResolvedValue(false);

      await expect(
        orderProcessor.processOrder(user, 500)
      ).rejects.toThrow('Pagamento recusado');

      expect(emailService.sendFailureNotification)
        .toHaveBeenCalledWith('teste@email.com');

      expect(emailService.sendReceipt)
        .not.toHaveBeenCalled();
    });
  });

  describe('Falha de infraestrutura', () => {
    test('deve propagar erro do gateway', async () => {
      const user = {
        id: 1,
        email: 'teste@email.com',
      };

      paymentGateway.charge.mockRejectedValue(
        new Error('Timeout')
      );

      await expect(
        orderProcessor.processOrder(user, 500)
      ).rejects.toThrow('Timeout');

      expect(emailService.sendReceipt)
        .not.toHaveBeenCalled();

      expect(emailService.sendFailureNotification)
        .not.toHaveBeenCalled();
    });
  });
});
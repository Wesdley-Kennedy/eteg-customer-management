import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CustomersService } from './customers.service';

describe('CustomersService', () => {
  const color = {
    id: '7cc3520d-9143-4280-a034-530e95b7ca7e',
    name: 'Azul',
    hex: '#0000FF',
    active: true,
  };
  const customer = {
    id: '86f11aae-e88f-4374-8756-bd9c2addcfd2',
    fullName: 'John Doe',
    cpf: '52998224725',
    email: 'john@example.com',
    observations: null,
    colorId: color.id,
    color,
    createdAt: new Date('2026-08-27T00:00:00.000Z'),
  };
  const prisma = {
    customer: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    color: {
      findUnique: jest.fn(),
    },
  };
  const service = new CustomersService(prisma as unknown as PrismaService);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('create', () => {
    const data = {
      fullName: 'John Doe',
      cpf: '52998224725',
      email: 'john@example.com',
      colorId: color.id,
    };

    it('creates a customer with its color', async () => {
      prisma.customer.findUnique.mockResolvedValue(null);
      prisma.color.findUnique.mockResolvedValue(color);
      prisma.customer.create.mockResolvedValue(customer);

      await expect(service.create(data)).resolves.toEqual(customer);
      expect(prisma.customer.create).toHaveBeenCalledWith({
        data,
        include: { color: true },
      });
    });

    it('rejects a duplicated CPF', async () => {
      prisma.customer.findUnique.mockResolvedValue(customer);

      await expect(service.create(data)).rejects.toThrow(ConflictException);
      expect(prisma.customer.create).not.toHaveBeenCalled();
    });

    it.each([null, { ...color, active: false }])(
      'rejects a missing or inactive color',
      async (unavailableColor) => {
        prisma.customer.findUnique.mockResolvedValue(null);
        prisma.color.findUnique.mockResolvedValue(unavailableColor);

        await expect(service.create(data)).rejects.toThrow(NotFoundException);
        expect(prisma.customer.create).not.toHaveBeenCalled();
      },
    );
  });

  describe('findOne', () => {
    it('rejects when the customer does not exist', async () => {
      prisma.customer.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('updates a customer and returns its color', async () => {
      const data = {
        fullName: 'John Updated',
        cpf: '16899535009',
        colorId: color.id,
      };
      const updatedCustomer = { ...customer, ...data };

      prisma.customer.findUnique
        .mockResolvedValueOnce(customer)
        .mockResolvedValueOnce(null);
      prisma.color.findUnique.mockResolvedValue(color);
      prisma.customer.update.mockResolvedValue(updatedCustomer);

      await expect(service.update(customer.id, data)).resolves.toEqual(
        updatedCustomer,
      );
      expect(prisma.customer.update).toHaveBeenCalledWith({
        where: { id: customer.id },
        data,
        include: { color: true },
      });
    });

    it('rejects a CPF used by another customer', async () => {
      prisma.customer.findUnique
        .mockResolvedValueOnce(customer)
        .mockResolvedValueOnce({ ...customer, id: 'another-id' });

      await expect(
        service.update(customer.id, { cpf: '16899535009' }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.customer.update).not.toHaveBeenCalled();
    });

    it.each([null, { ...color, active: false }])(
      'rejects a missing or inactive color',
      async (unavailableColor) => {
        prisma.customer.findUnique.mockResolvedValue(customer);
        prisma.color.findUnique.mockResolvedValue(unavailableColor);

        await expect(
          service.update(customer.id, { colorId: color.id }),
        ).rejects.toThrow(NotFoundException);
        expect(prisma.customer.update).not.toHaveBeenCalled();
      },
    );
  });

  describe('remove', () => {
    it('removes an existing customer', async () => {
      prisma.customer.findUnique.mockResolvedValue(customer);
      prisma.customer.delete.mockResolvedValue(customer);

      await expect(service.remove(customer.id)).resolves.toEqual({
        message: 'Cliente removido com sucesso',
      });
      expect(prisma.customer.delete).toHaveBeenCalledWith({
        where: { id: customer.id },
      });
    });
  });
});

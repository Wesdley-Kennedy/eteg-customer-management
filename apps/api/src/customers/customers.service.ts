import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCustomerDto) {
    const existingCustomer = await this.prisma.customer.findUnique({
      where: {
        cpf: data.cpf,
      },
    });

    if (existingCustomer) {
      throw new ConflictException('Já existe um cliente com este CPF');
    }

    const color = await this.prisma.color.findUnique({
      where: {
        id: data.colorId,
      },
    });

    if (!color || !color.active) {
      throw new NotFoundException('Cor não encontrada');
    }

    return this.prisma.customer.create({
      data,
      include: {
        color: true,
      },
    });
  }

  async findAll() {
    return this.prisma.customer.findMany({
      include: {
        color: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: {
        id,
      },
      include: {
        color: true,
      },
    });

    if (!customer) {
      throw new NotFoundException('Cliente não encontrado');
    }

    return customer;
  }

  async update(id: string, data: UpdateCustomerDto) {
    await this.findOne(id);

    if (data.cpf) {
      const customerWithSameCpf = await this.prisma.customer.findUnique({
        where: {
          cpf: data.cpf,
        },
      });

      if (customerWithSameCpf && customerWithSameCpf.id !== id) {
        throw new ConflictException('Já existe um cliente com este CPF');
      }
    }

    if (data.colorId) {
      const color = await this.prisma.color.findUnique({
        where: {
          id: data.colorId,
        },
      });

      if (!color || !color.active) {
        throw new NotFoundException('Cor não encontrada');
      }
    }

    return this.prisma.customer.update({
      where: {
        id,
      },
      data,
      include: {
        color: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.customer.delete({
      where: {
        id,
      },
    });

    return {
      message: 'Cliente removido com sucesso',
    };
  }
}

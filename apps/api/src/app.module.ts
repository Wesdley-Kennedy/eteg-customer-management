import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { ColorsModule } from './colors/colors.module';
import { CustomersModule } from './customers/customers.module';

@Module({
  imports: [PrismaModule, ColorsModule, CustomersModule],
  controllers: [AppController],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { PanierController } from './panier.controller';
import { PanierService } from './panier.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PanierController],
  providers: [PanierService],
  exports: [PanierService],
})
export class PanierModule {}

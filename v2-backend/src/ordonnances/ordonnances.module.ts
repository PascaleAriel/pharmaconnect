import { Module } from '@nestjs/common';
import { OrdonnancesController } from './ordonnances.controller';
import { OrdonnancesService } from './ordonnances.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PanierModule } from '../panier/panier.module';

@Module({
  imports: [PrismaModule, PanierModule],
  controllers: [OrdonnancesController],
  providers: [OrdonnancesService],
  exports: [OrdonnancesService],
})
export class OrdonnancesModule {}

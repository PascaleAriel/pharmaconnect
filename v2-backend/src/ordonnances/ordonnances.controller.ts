import { Controller, Get, Post, Body, Param, Request, UseGuards, ParseIntPipe, UseInterceptors } from '@nestjs/common';
import { OrdonnancesService } from './ordonnances.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PharmacieContextInterceptor } from '../common/pharmacie-context.interceptor';

@Controller('ordonnances')
@UseGuards(JwtAuthGuard)
@UseInterceptors(PharmacieContextInterceptor)
export class OrdonnancesController {
  constructor(private readonly ordonnancesService: OrdonnancesService) {}

  @Post()
  create(@Body() data: any, @Request() req: any) {
    return this.ordonnancesService.create(data, req.user.sub);
  }

  @Get('client')
  findByClient(@Request() req: any) {
    return this.ordonnancesService.findByClient(req.user.sub);
  }

  @Get('pharmacy')
  findByPharmacy(@Request() req: any) {
    return this.ordonnancesService.findByPharmacy(req.pharmacieId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordonnancesService.findOne(id);
  }

  @Post(':id/convert-to-cart')
  convertToCart(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.ordonnancesService.convertToCart(id, req.user.sub);
  }
}

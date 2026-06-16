import { Controller, Get, Post, Put, Body, Param, Request, UseGuards, ParseIntPipe, UseInterceptors } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PharmacieContextInterceptor } from '../common/pharmacie-context.interceptor';

@Controller('consultations')
@UseGuards(JwtAuthGuard)
@UseInterceptors(PharmacieContextInterceptor)
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Post()
  create(@Body() data: any, @Request() req: any) {
    return this.consultationsService.create(data, req.user.sub);
  }

  @Get()
  findAll(@Request() req: any) {
    // req.pharmacieId is injected by the PharmacieContextInterceptor
    return this.consultationsService.findAll(req.user.sub, req.user.role, req.pharmacieId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.consultationsService.findOne(id);
  }

  @Put(':id/accept')
  accept(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.consultationsService.accept(id, req.user.sub);
  }

  @Put(':id/complete')
  complete(@Param('id', ParseIntPipe) id: number, @Body('prescription_path') path: string) {
    return this.consultationsService.complete(id, path);
  }
}

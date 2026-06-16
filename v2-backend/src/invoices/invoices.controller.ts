import { Controller, Get, Post, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('invoices')
@UseGuards(JwtAuthGuard)
export class InvoicesController {
  constructor(private invoicesService: InvoicesService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.invoicesService.findAll(req.user.sub, req.user.role);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.invoicesService.findOne(id, req.user.sub, req.user.role);
  }

  @Post('generate/:orderId')
  generate(@Param('orderId', ParseIntPipe) orderId: number, @Request() req: any) {
    return this.invoicesService.generate(orderId, req.user.sub, req.user.role);
  }
}

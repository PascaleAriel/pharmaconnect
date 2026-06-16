import { Controller, Get, Post, Put, Param, Body, UseGuards, Request, ParseIntPipe, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Get()
  findAll(@Request() req: any, @Query('status') status?: string) {
    return this.ordersService.findAll(req.user.sub, req.user.role, req.pharmacieId, status);
  }

  @Get('client')
  getClient(@Request() req: any) {
    // We pass req.pharmacieId to allow filtering by the active pharmacy context if provided
    return this.ordersService.findAll(req.user.sub, req.user.role, req.pharmacieId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.ordersService.findOne(id, req.user.sub, req.user.role);
  }

  @Post()
  create(@Body() data: any, @Request() req: any) {
    return this.ordersService.create(data, req.user.sub, req.pharmacieId);
  }

  @Put(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
    @Request() req: any,
  ) {
    return this.ordersService.updateStatus(id, status, req.user.role);
  }

  @Put(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.ordersService.cancel(id, req.user.sub);
  }

  @Post(':id/prescription')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/prescriptions',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
      },
    }),
  }))
  uploadPrescription(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.ordersService.updatePrescription(id, file.path, req.user.sub);
  }
}

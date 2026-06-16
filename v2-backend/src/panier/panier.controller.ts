import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { PanierService } from './panier.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('panier')
@UseGuards(JwtAuthGuard)
export class PanierController {
  constructor(private panierService: PanierService) {}

  @Get(':pharmacieId')
  get(@Request() req: any, @Param('pharmacieId', ParseIntPipe) pharmacieId: number) {
    return this.panierService.getOrCreate(req.user.sub, pharmacieId);
  }

  @Post(':pharmacieId/items')
  addItem(@Request() req: any, @Param('pharmacieId', ParseIntPipe) pharmacieId: number, @Body() body: { id_produit: number; quantite: number }) {
    return this.panierService.addItem(req.user.sub, pharmacieId, body.id_produit, body.quantite || 1);
  }

  @Put(':pharmacieId/items/:productId')
  updateItem(@Request() req: any, @Param('pharmacieId', ParseIntPipe) pharmacieId: number, @Param('productId', ParseIntPipe) productId: number, @Body() body: { quantite: number }) {
    return this.panierService.updateItem(req.user.sub, pharmacieId, productId, body.quantite);
  }

  @Delete(':pharmacieId/items/:productId')
  removeItem(@Request() req: any, @Param('pharmacieId', ParseIntPipe) pharmacieId: number, @Param('productId', ParseIntPipe) productId: number) {
    return this.panierService.removeItem(req.user.sub, pharmacieId, productId);
  }

  @Delete(':pharmacieId')
  clear(@Request() req: any, @Param('pharmacieId', ParseIntPipe) pharmacieId: number) {
    return this.panierService.clear(req.user.sub, pharmacieId);
  }

  @Get(':pharmacieId/count')
  getCount(@Request() req: any, @Param('pharmacieId', ParseIntPipe) pharmacieId: number) {
    return this.panierService.getCount(req.user.sub, pharmacieId);
  }
}

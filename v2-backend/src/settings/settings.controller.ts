import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('settings')
export class SettingsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getAll() {
    const params = await this.prisma.parametres_systeme.findMany();
    const result: Record<string, string> = {};
    params.forEach((p) => (result[p.parametre] = p.valeur || ''));
    return result;
  }
}

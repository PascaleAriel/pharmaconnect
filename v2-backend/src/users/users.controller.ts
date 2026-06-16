import { Controller, Get, Put, Delete, Param, Body, UseGuards, Request, ParseIntPipe, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  findAll(@Request() req: any, @Query('role') role?: string) {
    return this.usersService.findAll(req.user.role, role ? parseInt(role) : undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() data: any, @Request() req: any) {
    return this.usersService.update(id, data, req.user.sub, req.user.role);
  }

  @Put(':id/status')
  toggleStatus(@Param('id', ParseIntPipe) id: number, @Body('statut_compte') status: string) {
    return this.usersService.toggleStatus(id, status);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}

import { Controller, Get, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.conversationsService.getAllForUser(req.user.sub);
  }

  @Get('messages/:otherId')
  getMessages(
    @Param('otherId', ParseIntPipe) otherId: number,
    @Request() req: any
  ) {
    return this.conversationsService.getMessages(req.user.sub, otherId);
  }
}

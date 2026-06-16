import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { UsersModule } from './users/users.module';
import { InvoicesModule } from './invoices/invoices.module';
import { SettingsModule } from './settings/settings.module';
import { StatsModule } from './stats/stats.module';
import { ChatModule } from './chat/chat.module';
import { PharmaciesModule } from './pharmacies/pharmacies.module';
import { PanierModule } from './panier/panier.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CatalogController } from './catalog/catalog.controller';
import { CatalogService } from './catalog/catalog.service';
import { ConsultationsController } from './consultations/consultations.controller';
import { ConsultationsService } from './consultations/consultations.service';
import { ChatbotService } from './chatbot/chatbot.service';
import { ConversationsController } from './conversations/conversations.controller';
import { ConversationsService } from './conversations/conversations.service';
import { OrdonnancesModule } from './ordonnances/ordonnances.module';
import { UploadsController } from './uploads/uploads.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    PrismaModule,
    AuthModule,
    ProductsModule,
    OrdersModule,
    UsersModule,
    InvoicesModule,
    SettingsModule,
    StatsModule,
    ChatModule,
    PharmaciesModule,
    PanierModule,
    NotificationsModule,
    OrdonnancesModule,
  ],
  controllers: [CatalogController, ConsultationsController, ConversationsController, UploadsController],
  providers: [CatalogService, ConsultationsService, ChatbotService, ConversationsService],
})
export class AppModule {}

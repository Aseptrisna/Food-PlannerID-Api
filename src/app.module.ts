import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { mongooseConfig } from './config/database.config';
import appConfig from './config/app.config';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { MenuModule } from './modules/menu/menu.module';
import { RestaurantsModule } from './modules/restaurants/restaurants.module';
import { EmailModule } from './modules/email/email.module';
import { TelegramModule } from './modules/telegram/telegram.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { SchedulerModule as AppSchedulerModule } from './modules/scheduler/scheduler.module';

@Module({
  imports: [
    // Configuration module
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
    }),
    // Database connection
    MongooseModule.forRootAsync(mongooseConfig),
    // Scheduler module for cron jobs
    ScheduleModule.forRoot(),
    // Feature modules
    UsersModule,
    AuthModule,
    MenuModule,
    RestaurantsModule,
    EmailModule,
    TelegramModule,
    SubscriptionsModule,
    AppSchedulerModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

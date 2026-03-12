import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

class UpdateSubscriptionDto {
  email_notification: boolean;
  telegram_notification: boolean;
}

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getSubscription(@Request() req) {
    const subscription = await this.subscriptionsService.getByUserId(
      req.user.userId,
    );

    if (!subscription) {
      return {
        email_notification: false,
        telegram_notification: false,
      };
    }

    return subscription;
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async updateSubscription(
    @Request() req,
    @Body() updateSubscriptionDto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionsService.createOrUpdate(
      req.user.userId,
      updateSubscriptionDto.email_notification,
      updateSubscriptionDto.telegram_notification,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('toggle-email')
  async toggleEmail(@Request() req) {
    return this.subscriptionsService.toggleEmailNotification(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('toggle-telegram')
  async toggleTelegram(@Request() req) {
    return this.subscriptionsService.toggleTelegramNotification(
      req.user.userId,
    );
  }
}

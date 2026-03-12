import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('scheduler')
export class SchedulerController {
  constructor(private readonly schedulerService: SchedulerService) {}

  @Get('health')
  getHealth() {
    return this.schedulerService.getHealthStatus();
  }

  @UseGuards(JwtAuthGuard)
  @Post('trigger/menu-generation')
  async triggerMenuGeneration() {
    const result = await this.schedulerService.triggerMenuGeneration();
    return {
      message: 'Menu generation triggered successfully',
      menu: result,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('trigger/email-notifications')
  async triggerEmailNotifications() {
    const result = await this.schedulerService.triggerEmailNotifications();
    return {
      message: 'Email notifications triggered successfully',
      result,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('trigger/telegram-notifications')
  async triggerTelegramNotifications() {
    const result = await this.schedulerService.triggerTelegramNotifications();
    return {
      message: 'Telegram notifications triggered successfully',
      result,
    };
  }
}

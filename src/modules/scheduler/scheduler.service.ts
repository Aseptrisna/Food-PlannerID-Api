import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MenuService } from '../menu/menu.service';
import { EmailService } from '../email/email.service';
import { TelegramService } from '../telegram/telegram.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);
  private lastMenuGeneration: Date | null = null;
  private lastEmailNotification: Date | null = null;
  private lastTelegramNotification: Date | null = null;

  constructor(
    private menuService: MenuService,
    private emailService: EmailService,
    private telegramService: TelegramService,
    private subscriptionsService: SubscriptionsService,
  ) {
    this.logger.log('Scheduler service initialized');
  }

  // Generate menu every day at 07:00 AM
  @Cron('0 7 * * *', {
    name: 'generate-daily-menu',
    timeZone: 'Asia/Jakarta',
  })
  async handleDailyMenuGeneration() {
    this.logger.log('Starting daily menu generation...');

    try {
      const menu = await this.menuService.generateMenuForAllUsers();
      this.lastMenuGeneration = new Date();

      this.logger.log(
        `Daily menu generated successfully at ${this.lastMenuGeneration.toISOString()}`,
      );
      this.logger.log(`Menu: ${JSON.stringify(menu)}`);

      return menu;
    } catch (error) {
      this.logger.error('Failed to generate daily menu:', error);
      throw error;
    }
  }

  // Send email notifications every day at 07:05 AM
  @Cron('5 7 * * *', {
    name: 'send-email-notifications',
    timeZone: 'Asia/Jakarta',
  })
  async handleEmailNotifications() {
    this.logger.log('Starting email notifications...');

    try {
      // Get today's menu
      const menu = await this.menuService.getTodayMenu();

      if (!menu) {
        this.logger.warn('No menu available for today, skipping email notifications');
        return;
      }

      // Get users with email notifications enabled
      const subscriptions =
        await this.subscriptionsService.getUsersWithEmailNotifications();

      if (subscriptions.length === 0) {
        this.logger.log('No users with email notifications enabled');
        return;
      }

      // Build recipients list
      const recipients = subscriptions
        .filter((sub: any) => sub.user_id && sub.user_id.email)
        .map((sub: any) => ({
          email: sub.user_id.email,
          name: sub.user_id.name,
        }));

      this.logger.log(`Sending emails to ${recipients.length} recipients`);

      // Send emails
      const menuData = {
        breakfast: menu.breakfast,
        lunch: menu.lunch,
        dinner: menu.dinner,
      };

      const result = await this.emailService.sendBulkDailyMenus(
        recipients,
        menuData,
      );

      this.lastEmailNotification = new Date();

      this.logger.log(
        `Email notifications complete: ${result.sent} sent, ${result.failed} failed`,
      );

      return result;
    } catch (error) {
      this.logger.error('Failed to send email notifications:', error);
      throw error;
    }
  }

  // Send Telegram notifications every day at 07:05 AM
  @Cron('5 7 * * *', {
    name: 'send-telegram-notifications',
    timeZone: 'Asia/Jakarta',
  })
  async handleTelegramNotifications() {
    this.logger.log('Starting Telegram notifications...');

    try {
      // Get today's menu
      const menu = await this.menuService.getTodayMenu();

      if (!menu) {
        this.logger.warn(
          'No menu available for today, skipping Telegram notifications',
        );
        return;
      }

      // Get users with Telegram notifications enabled
      const subscriptions =
        await this.subscriptionsService.getUsersWithTelegramNotifications();

      if (subscriptions.length === 0) {
        this.logger.log('No users with Telegram notifications enabled');
        return;
      }

      // Build recipients list
      const recipients = subscriptions
        .filter(
          (sub: any) =>
            sub.user_id && sub.user_id.telegram_id && sub.user_id.name,
        )
        .map((sub: any) => ({
          telegram_id: sub.user_id.telegram_id,
          name: sub.user_id.name,
        }));

      this.logger.log(`Sending Telegram messages to ${recipients.length} recipients`);

      // Send Telegram messages
      const menuData = {
        breakfast: menu.breakfast,
        lunch: menu.lunch,
        dinner: menu.dinner,
      };

      const result = await this.telegramService.sendBulkDailyMenus(
        recipients,
        menuData,
      );

      this.lastTelegramNotification = new Date();

      this.logger.log(
        `Telegram notifications complete: ${result.sent} sent, ${result.failed} failed`,
      );

      return result;
    } catch (error) {
      this.logger.error('Failed to send Telegram notifications:', error);
      throw error;
    }
  }

  // Clean up old menus every Sunday at 02:00 AM
  @Cron('0 2 * * 0', {
    name: 'cleanup-old-menus',
    timeZone: 'Asia/Jakarta',
  })
  async handleMenuCleanup() {
    this.logger.log('Starting old menu cleanup...');

    try {
      const deletedCount = await this.menuService.deleteOldMenus(30);
      this.logger.log(`Cleaned up ${deletedCount} old menus`);
      return deletedCount;
    } catch (error) {
      this.logger.error('Failed to clean up old menus:', error);
      throw error;
    }
  }

  // Health check methods for monitoring
  getHealthStatus() {
    return {
      lastMenuGeneration: this.lastMenuGeneration,
      lastEmailNotification: this.lastEmailNotification,
      lastTelegramNotification: this.lastTelegramNotification,
      status: 'running',
    };
  }

  // Manual trigger methods for testing
  async triggerMenuGeneration() {
    this.logger.log('Manually triggering menu generation');
    return this.handleDailyMenuGeneration();
  }

  async triggerEmailNotifications() {
    this.logger.log('Manually triggering email notifications');
    return this.handleEmailNotifications();
  }

  async triggerTelegramNotifications() {
    this.logger.log('Manually triggering Telegram notifications');
    return this.handleTelegramNotifications();
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { DailyMenuRecommendation } from '../ai/ai.service';
import { buildDailyMenuEmail } from './templates/daily-menu.template';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const host = this.configService.get<string>('email.host');
    const port = this.configService.get<number>('email.port');
    const user = this.configService.get<string>('email.user');
    const password = this.configService.get<string>('email.password');

    if (!host || !user || !password) {
      this.logger.warn('Email configuration is incomplete. Email service disabled.');
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: false, // true for 465, false for other ports
      auth: {
        user,
        pass: password,
      },
    });

    this.logger.log('Email transporter initialized');
  }

  async sendDailyMenu(
    userEmail: string,
    userName: string,
    menu: DailyMenuRecommendation,
  ): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn('Email transporter not initialized');
      return false;
    }

    try {
      const from = this.configService.get<string>('email.from');
      const date = new Date();
      const subject = `Menu Hari Ini - ${date.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      })}`;

      const html = buildDailyMenuEmail(userName, menu, date);

      const info = await this.transporter.sendMail({
        from,
        to: userEmail,
        subject,
        html,
      });

      this.logger.log(`Email sent to ${userEmail}: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${userEmail}:`, error);
      return false;
    }
  }

  async sendBulkDailyMenus(
    recipients: Array<{ email: string; name: string }>,
    menu: DailyMenuRecommendation,
  ): Promise<{ sent: number; failed: number }> {
    this.logger.log(`Sending daily menu to ${recipients.length} recipients`);

    let sent = 0;
    let failed = 0;

    for (const recipient of recipients) {
      const success = await this.sendDailyMenu(
        recipient.email,
        recipient.name,
        menu,
      );

      if (success) {
        sent++;
      } else {
        failed++;
      }

      // Small delay to avoid overwhelming SMTP server
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    this.logger.log(
      `Bulk email sending complete: ${sent} sent, ${failed} failed`,
    );

    return { sent, failed };
  }

  async testConnection(): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn('Email transporter not initialized');
      return false;
    }

    try {
      await this.transporter.verify();
      this.logger.log('Email transporter connection verified');
      return true;
    } catch (error) {
      this.logger.error('Email transporter connection failed:', error);
      return false;
    }
  }
}

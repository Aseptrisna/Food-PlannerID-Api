import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as TelegramBot from 'node-telegram-bot-api';
import { DailyMenuRecommendation } from '../ai/ai.service';

@Injectable()
export class TelegramService implements OnModuleInit {
  private readonly logger = new Logger(TelegramService.name);
  private bot: TelegramBot;

  constructor(private configService: ConfigService) {
    this.initializeBot();
  }

  onModuleInit() {
    if (this.bot) {
      this.logger.log('Telegram bot initialized and ready');
    }
  }

  private initializeBot() {
    const token = this.configService.get<string>('telegram.botToken');

    if (!token || token === 'your-telegram-bot-token-here') {
      this.logger.warn(
        'Telegram bot token not configured. Telegram service disabled.',
      );
      return;
    }

    try {
      this.bot = new TelegramBot(token, { polling: true });
      this.setupCommands();
      this.logger.log('Telegram bot started');
    } catch (error) {
      this.logger.error('Failed to initialize Telegram bot:', error);
    }
  }

  private setupCommands() {
    if (!this.bot) return;

    // /start command
    this.bot.onText(/\/start/, async (msg) => {
      const chatId = msg.chat.id;
      const telegramId = msg.from?.id.toString();
      const username = msg.from?.first_name || 'User';

      const welcomeMessage = `
Halo ${username}! 👋

Selamat datang di FoodPlannerID Bot! 🍽️

Untuk menerima rekomendasi menu harian Bandar Lampung setiap pagi, silakan:
1. Login ke aplikasi FoodPlannerID
2. Masuk ke halaman Preferences
3. Aktifkan notifikasi Telegram

Telegram ID Anda: <code>${telegramId}</code>

Setelah menghubungkan akun Anda, Anda akan menerima rekomendasi menu setiap hari pukul 07:05 pagi.

Selamat menikmati! 😊
      `.trim();

      await this.bot.sendMessage(chatId, welcomeMessage, {
        parse_mode: 'HTML',
      });

      this.logger.log(
        `User ${username} (${telegramId}) started the bot`,
      );
    });

    // /help command
    this.bot.onText(/\/help/, async (msg) => {
      const chatId = msg.chat.id;

      const helpMessage = `
📖 Bantuan FoodPlannerID Bot

Perintah yang tersedia:
/start - Mulai bot dan lihat Telegram ID Anda
/help - Tampilkan pesan bantuan ini
/menu - Dapatkan menu hari ini (jika sudah terhubung)

Untuk pertanyaan lebih lanjut, silakan hubungi support@foodplannerid.com
      `.trim();

      await this.bot.sendMessage(chatId, helpMessage);
    });

    this.logger.log('Telegram bot commands configured');
  }

  async sendDailyMenu(
    telegramId: string,
    userName: string,
    menu: DailyMenuRecommendation,
  ): Promise<boolean> {
    if (!this.bot) {
      this.logger.warn('Telegram bot not initialized');
      return false;
    }

    try {
      const date = new Date();
      const formattedDate = date.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const message = `
🍽️ <b>Menu Hari Ini</b>
📅 ${formattedDate}

Halo ${userName},

Berikut adalah rekomendasi menu untuk hari ini di Bandar Lampung:

🌅 <b>SARAPAN</b>
⭐ <b>Rekomendasi Utama:</b>
🍴 ${menu.breakfast.main.menu}
📍 ${menu.breakfast.main.restaurant}
📌 ${menu.breakfast.main.address}
${menu.breakfast.alternatives.length > 0 ? `
<b>Pilihan Lain:</b>
${menu.breakfast.alternatives.map(alt => `• ${alt.menu} - ${alt.restaurant}`).join('\n')}` : ''}

☀️ <b>MAKAN SIANG</b>
⭐ <b>Rekomendasi Utama:</b>
🍴 ${menu.lunch.main.menu}
📍 ${menu.lunch.main.restaurant}
📌 ${menu.lunch.main.address}
${menu.lunch.alternatives.length > 0 ? `
<b>Pilihan Lain:</b>
${menu.lunch.alternatives.map(alt => `• ${alt.menu} - ${alt.restaurant}`).join('\n')}` : ''}

🌙 <b>MAKAN MALAM</b>
⭐ <b>Rekomendasi Utama:</b>
🍴 ${menu.dinner.main.menu}
📍 ${menu.dinner.main.restaurant}
📌 ${menu.dinner.main.address}
${menu.dinner.alternatives.length > 0 ? `
<b>Pilihan Lain:</b>
${menu.dinner.alternatives.map(alt => `• ${alt.menu} - ${alt.restaurant}`).join('\n')}` : ''}

Selamat menikmati makanan Anda! 😊
      `.trim();

      await this.bot.sendMessage(telegramId, message, {
        parse_mode: 'HTML',
      });

      this.logger.log(`Daily menu sent to Telegram ID: ${telegramId}`);
      return true;
    } catch (error) {
      this.logger.error(
        `Failed to send daily menu to Telegram ID ${telegramId}:`,
        error,
      );
      return false;
    }
  }

  async sendBulkDailyMenus(
    recipients: Array<{ telegram_id: string; name: string }>,
    menu: DailyMenuRecommendation,
  ): Promise<{ sent: number; failed: number }> {
    this.logger.log(
      `Sending daily menu via Telegram to ${recipients.length} recipients`,
    );

    let sent = 0;
    let failed = 0;

    for (const recipient of recipients) {
      const success = await this.sendDailyMenu(
        recipient.telegram_id,
        recipient.name,
        menu,
      );

      if (success) {
        sent++;
      } else {
        failed++;
      }

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    this.logger.log(
      `Bulk Telegram sending complete: ${sent} sent, ${failed} failed`,
    );

    return { sent, failed };
  }

  async testConnection(): Promise<boolean> {
    if (!this.bot) {
      this.logger.warn('Telegram bot not initialized');
      return false;
    }

    try {
      const me = await this.bot.getMe();
      this.logger.log(`Telegram bot connected: @${me.username}`);
      return true;
    } catch (error) {
      this.logger.error('Telegram bot connection failed:', error);
      return false;
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Menu, MenuDocument } from './schemas/menu.schema';
import { AiService, DailyMenuRecommendation } from '../ai/ai.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class MenuService {
  private readonly logger = new Logger(MenuService.name);

  constructor(
    @InjectModel(Menu.name) private menuModel: Model<MenuDocument>,
    private aiService: AiService,
    private usersService: UsersService,
  ) {}

  async generateMenuForUser(
    userId: string,
    forceRegenerate: boolean = false,
  ): Promise<MenuDocument> {
    this.logger.log(
      `Generating menu for user: ${userId} (force: ${forceRegenerate})`,
    );

    // Get user preferences
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const dislikedFoods = user.disliked_foods || [];

    // Check if menu already exists for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingMenu = await this.menuModel.findOne({ date: today });

    if (existingMenu && !forceRegenerate) {
      this.logger.log('Menu already exists for today, returning cached menu');
      return existingMenu;
    }

    // Generate new menu with AI
    const menuData = await this.aiService.generateMenuWithRetry(dislikedFoods);

    if (existingMenu && forceRegenerate) {
      // Update existing menu
      this.logger.log('Force regenerating menu, updating existing...');
      existingMenu.breakfast = {
        main: menuData.breakfast.main,
        alternatives: menuData.breakfast.alternatives,
      };
      existingMenu.lunch = {
        main: menuData.lunch.main,
        alternatives: menuData.lunch.alternatives,
      };
      existingMenu.dinner = {
        main: menuData.dinner.main,
        alternatives: menuData.dinner.alternatives,
      };
      existingMenu.generated_by = new Types.ObjectId(userId);
      return existingMenu.save();
    }

    // Save to database
    const menu = new this.menuModel({
      date: today,
      breakfast: {
        main: menuData.breakfast.main,
        alternatives: menuData.breakfast.alternatives,
      },
      lunch: {
        main: menuData.lunch.main,
        alternatives: menuData.lunch.alternatives,
      },
      dinner: {
        main: menuData.dinner.main,
        alternatives: menuData.dinner.alternatives,
      },
      generated_by: new Types.ObjectId(userId),
    });

    return menu.save();
  }

  async generateMenuForAllUsers(): Promise<MenuDocument> {
    this.logger.log('Generating menu for all users');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if menu already exists for today
    const existingMenu = await this.menuModel.findOne({ date: today });

    if (existingMenu) {
      this.logger.log('Menu already exists for today');
      return existingMenu;
    }

    // Generate menu without specific user preferences (general menu for all)
    const menuData = await this.aiService.generateMenuWithRetry([]);

    // Save to database
    const menu = new this.menuModel({
      date: today,
      breakfast: {
        main: menuData.breakfast.main,
        alternatives: menuData.breakfast.alternatives,
      },
      lunch: {
        main: menuData.lunch.main,
        alternatives: menuData.lunch.alternatives,
      },
      dinner: {
        main: menuData.dinner.main,
        alternatives: menuData.dinner.alternatives,
      },
    });

    return menu.save();
  }

  async getTodayMenu(): Promise<MenuDocument | null> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.menuModel.findOne({ date: today }).exec();
  }

  async getWeeklyMenu(): Promise<MenuDocument[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get menus for the last 7 days
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);

    return this.menuModel
      .find({
        date: {
          $gte: weekAgo,
          $lte: today,
        },
      })
      .sort({ date: -1 })
      .exec();
  }

  async getMenuByDate(date: Date): Promise<MenuDocument | null> {
    const searchDate = new Date(date);
    searchDate.setHours(0, 0, 0, 0);

    return this.menuModel.findOne({ date: searchDate }).exec();
  }

  async deleteOldMenus(daysToKeep: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    cutoffDate.setHours(0, 0, 0, 0);

    const result = await this.menuModel.deleteMany({
      date: { $lt: cutoffDate },
    });

    this.logger.log(`Deleted ${result.deletedCount} old menus`);
    return result.deletedCount;
  }
}

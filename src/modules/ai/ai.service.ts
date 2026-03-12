import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildMenuPrompt } from './prompts/menu-prompt';

export interface MealRecommendation {
  menu: string;
  restaurant: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface DailyMenuRecommendation {
  breakfast: MealRecommendation;
  lunch: MealRecommendation;
  dinner: MealRecommendation;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('gemini.apiKey');
    if (!apiKey) {
      this.logger.warn('Gemini API key not configured');
    } else {
      this.genAI = new GoogleGenerativeAI(apiKey);
      // Updated to use gemini-1.5-flash (faster and cheaper) or gemini-1.5-pro (more capable)
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    }
  }

  async generateDailyMenu(
    dislikedFoods: string[] = [],
  ): Promise<DailyMenuRecommendation> {
    if (!this.model) {
      throw new Error('Gemini API is not configured');
    }

    const prompt = buildMenuPrompt(dislikedFoods);

    try {
      this.logger.log('Generating menu with Gemini AI...');
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      this.logger.debug(`Gemini response: ${text}`);

      // Clean the response - remove markdown code blocks if present
      let cleanedText = text.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/```\n?/g, '');
      }

      // Parse JSON
      const menuData = JSON.parse(cleanedText);

      // Validate the response structure
      this.validateMenuData(menuData);

      // Validate against disliked foods
      this.validateDislikedFoods(menuData, dislikedFoods);

      this.logger.log('Menu generated successfully');
      return menuData;
    } catch (error) {
      this.logger.error('Failed to generate menu with AI', error);

      // Return fallback menu
      this.logger.warn('Returning fallback menu');
      return this.getFallbackMenu();
    }
  }

  private validateMenuData(data: any): void {
    const requiredFields = ['breakfast', 'lunch', 'dinner'];
    const requiredMealFields = [
      'menu',
      'restaurant',
      'address',
      'latitude',
      'longitude',
    ];

    for (const meal of requiredFields) {
      if (!data[meal]) {
        throw new Error(`Missing meal: ${meal}`);
      }

      for (const field of requiredMealFields) {
        if (!data[meal][field]) {
          throw new Error(`Missing field ${field} in ${meal}`);
        }
      }

      // Validate coordinates
      const lat = Number(data[meal].latitude);
      const lng = Number(data[meal].longitude);

      if (isNaN(lat) || isNaN(lng)) {
        throw new Error(`Invalid coordinates in ${meal}`);
      }

      // Validate Bandar Lampung coordinates range
      // Approximate bounds: lat -5.5 to -5.3, lng 105.2 to 105.4
      if (lat < -5.6 || lat > -5.2 || lng < 105.1 || lng > 105.5) {
        this.logger.warn(
          `Coordinates for ${meal} might be outside Bandar Lampung: ${lat}, ${lng}`,
        );
      }
    }
  }

  private validateDislikedFoods(
    menuData: DailyMenuRecommendation,
    dislikedFoods: string[],
  ): void {
    if (dislikedFoods.length === 0) return;

    const meals = [menuData.breakfast, menuData.lunch, menuData.dinner];

    for (const meal of meals) {
      const menuLower = meal.menu.toLowerCase();

      for (const disliked of dislikedFoods) {
        if (menuLower.includes(disliked.toLowerCase())) {
          throw new Error(
            `Menu contains disliked food: ${disliked} in ${meal.menu}`,
          );
        }
      }
    }
  }

  private getFallbackMenu(): DailyMenuRecommendation {
    return {
      breakfast: {
        menu: 'Nasi Uduk dengan Ayam Goreng',
        restaurant: 'Warung Bu Kris',
        address: 'Jl. Raden Intan No. 88, Tanjung Karang',
        latitude: -5.4292,
        longitude: 105.2619,
      },
      lunch: {
        menu: 'Seruit Khas Lampung',
        restaurant: 'Rumah Makan Pagi Sore',
        address: 'Jl. Teuku Umar No. 50, Bandar Lampung',
        latitude: -5.4253,
        longitude: 105.2631,
      },
      dinner: {
        menu: 'Pempek Palembang',
        restaurant: 'Pempek Vico',
        address: 'Jl. Kartini No. 8, Teluk Betung',
        latitude: -5.4491,
        longitude: 105.2668,
      },
    };
  }

  async generateMenuWithRetry(
    dislikedFoods: string[],
    maxRetries = 3,
  ): Promise<DailyMenuRecommendation> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.logger.log(`Generating menu (attempt ${attempt}/${maxRetries})`);
        return await this.generateDailyMenu(dislikedFoods);
      } catch (error) {
        this.logger.error(`Attempt ${attempt} failed:`, error);

        if (attempt === maxRetries) {
          this.logger.error('All retry attempts exhausted, returning fallback');
          return this.getFallbackMenu();
        }

        // Wait before retrying (exponential backoff)
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * Math.pow(2, attempt - 1)),
        );
      }
    }

    return this.getFallbackMenu();
  }
}

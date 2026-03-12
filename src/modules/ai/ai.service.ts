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

export interface MealTimeRecommendation {
  main: MealRecommendation;
  alternatives: MealRecommendation[];
}

export interface DailyMenuRecommendation {
  breakfast: MealTimeRecommendation;
  lunch: MealTimeRecommendation;
  dinner: MealTimeRecommendation;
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
      // Use gemini-1.5-flash with temperature for variety
      this.model = this.genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          temperature: 1.2, // Higher temperature = more creative/varied responses
          topK: 40,
          topP: 0.95,
        },
      });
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

    for (const mealTime of requiredFields) {
      if (!data[mealTime]) {
        throw new Error(`Missing meal: ${mealTime}`);
      }

      // Validate main meal
      if (!data[mealTime].main) {
        throw new Error(`Missing main in ${mealTime}`);
      }

      // Validate main meal fields
      for (const field of requiredMealFields) {
        if (!data[mealTime].main[field]) {
          throw new Error(`Missing field ${field} in ${mealTime}.main`);
        }
      }

      // Validate main coordinates
      this.validateCoordinates(
        data[mealTime].main.latitude,
        data[mealTime].main.longitude,
        `${mealTime}.main`,
      );

      // Validate alternatives
      if (!data[mealTime].alternatives || !Array.isArray(data[mealTime].alternatives)) {
        throw new Error(`Missing or invalid alternatives in ${mealTime}`);
      }

      if (data[mealTime].alternatives.length < 2) {
        throw new Error(`${mealTime} must have at least 2 alternatives`);
      }

      // Validate each alternative
      data[mealTime].alternatives.forEach((alt: any, index: number) => {
        for (const field of requiredMealFields) {
          if (!alt[field]) {
            throw new Error(
              `Missing field ${field} in ${mealTime}.alternatives[${index}]`,
            );
          }
        }

        this.validateCoordinates(
          alt.latitude,
          alt.longitude,
          `${mealTime}.alternatives[${index}]`,
        );
      });
    }
  }

  private validateCoordinates(lat: number, lng: number, location: string): void {
    const latitude = Number(lat);
    const longitude = Number(lng);

    if (isNaN(latitude) || isNaN(longitude)) {
      throw new Error(`Invalid coordinates in ${location}`);
    }

    // Validate Bandar Lampung coordinates range
    // Approximate bounds: lat -5.5 to -5.3, lng 105.2 to 105.4
    if (latitude < -5.6 || latitude > -5.2 || longitude < 105.1 || longitude > 105.5) {
      this.logger.warn(
        `Coordinates for ${location} might be outside Bandar Lampung: ${latitude}, ${longitude}`,
      );
    }
  }

  private validateDislikedFoods(
    menuData: DailyMenuRecommendation,
    dislikedFoods: string[],
  ): void {
    if (dislikedFoods.length === 0) return;

    const mealTimes = [
      { name: 'breakfast', data: menuData.breakfast },
      { name: 'lunch', data: menuData.lunch },
      { name: 'dinner', data: menuData.dinner },
    ];

    for (const { name, data } of mealTimes) {
      // Check main meal
      const mainMenuLower = data.main.menu.toLowerCase();
      for (const disliked of dislikedFoods) {
        if (mainMenuLower.includes(disliked.toLowerCase())) {
          throw new Error(
            `Menu contains disliked food: ${disliked} in ${name}.main (${data.main.menu})`,
          );
        }
      }

      // Check alternatives
      data.alternatives.forEach((alt, index) => {
        const altMenuLower = alt.menu.toLowerCase();
        for (const disliked of dislikedFoods) {
          if (altMenuLower.includes(disliked.toLowerCase())) {
            throw new Error(
              `Menu contains disliked food: ${disliked} in ${name}.alternatives[${index}] (${alt.menu})`,
            );
          }
        }
      });
    }
  }

  private getFallbackMenu(): DailyMenuRecommendation {
    return {
      breakfast: {
        main: {
          menu: 'Nasi Uduk dengan Ayam Goreng',
          restaurant: 'Warung Bu Kris',
          address: 'Jl. Raden Intan No. 88, Tanjung Karang',
          latitude: -5.4292,
          longitude: 105.2619,
        },
        alternatives: [
          {
            menu: 'Bubur Ayam Spesial',
            restaurant: 'Bubur Ayam Barito',
            address: 'Jl. Wolter Monginsidi No. 45, Bandar Lampung',
            latitude: -5.4265,
            longitude: 105.2612,
          },
          {
            menu: 'Lontong Sayur Padang',
            restaurant: 'Soto Banjar Ibu Hj. Siti',
            address: 'Jl. Diponegoro No. 22, Tanjung Karang',
            latitude: -5.4278,
            longitude: 105.2625,
          },
        ],
      },
      lunch: {
        main: {
          menu: 'Seruit Khas Lampung',
          restaurant: 'Rumah Makan Pagi Sore',
          address: 'Jl. Teuku Umar No. 50, Bandar Lampung',
          latitude: -5.4253,
          longitude: 105.2631,
        },
        alternatives: [
          {
            menu: 'Nasi Padang Komplit',
            restaurant: 'Restoran Sederhana',
            address: 'Jl. Kartini No. 15, Bandar Lampung',
            latitude: -5.4245,
            longitude: 105.2642,
          },
          {
            menu: 'Ayam Geprek Pedas',
            restaurant: 'Ayam Geprek Bensu',
            address: 'Jl. Z.A. Pagar Alam No. 88, Bandar Lampung',
            latitude: -5.4282,
            longitude: 105.2655,
          },
        ],
      },
      dinner: {
        main: {
          menu: 'Pempek Palembang',
          restaurant: 'Pempek Vico',
          address: 'Jl. Kartini No. 8, Teluk Betung',
          latitude: -5.4491,
          longitude: 105.2668,
        },
        alternatives: [
          {
            menu: 'Sate Padang Komplit',
            restaurant: 'Sate Padang Ajo Ramon',
            address: 'Jl. Imam Bonjol No. 32, Bandar Lampung',
            latitude: -5.4312,
            longitude: 105.2638,
          },
          {
            menu: 'Bakso Malang Special',
            restaurant: 'Bakso President',
            address: 'Jl. Sultan Agung No. 67, Bandar Lampung',
            latitude: -5.4298,
            longitude: 105.2649,
          },
        ],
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

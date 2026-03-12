import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Restaurant, RestaurantDocument } from './schemas/restaurant.schema';

@Injectable()
export class RestaurantsService {
  private readonly logger = new Logger(RestaurantsService.name);

  constructor(
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
  ) {
    this.seedInitialData();
  }

  async findAll(): Promise<RestaurantDocument[]> {
    return this.restaurantModel.find({ is_active: true }).exec();
  }

  async findById(id: string): Promise<RestaurantDocument | null> {
    return this.restaurantModel.findById(id).exec();
  }

  async findByCity(city: string): Promise<RestaurantDocument[]> {
    return this.restaurantModel.find({ city, is_active: true }).exec();
  }

  async create(restaurantData: Partial<Restaurant>): Promise<RestaurantDocument> {
    const restaurant = new this.restaurantModel(restaurantData);
    return restaurant.save();
  }

  async seedInitialData(): Promise<void> {
    const count = await this.restaurantModel.countDocuments();

    if (count > 0) {
      this.logger.log('Restaurants already seeded');
      return;
    }

    this.logger.log('Seeding initial restaurant data...');

    const bandarLampungRestaurants = [
      {
        name: 'Warung Bu Kris',
        address: 'Jl. Raden Intan No. 88, Tanjung Karang',
        city: 'Bandar Lampung',
        latitude: -5.4292,
        longitude: 105.2619,
        cuisine_types: ['Indonesian', 'Local'],
      },
      {
        name: 'Rumah Makan Pagi Sore',
        address: 'Jl. Teuku Umar No. 50, Bandar Lampung',
        city: 'Bandar Lampung',
        latitude: -5.4253,
        longitude: 105.2631,
        cuisine_types: ['Padang', 'Indonesian'],
      },
      {
        name: 'Pempek Vico',
        address: 'Jl. Kartini No. 8, Teluk Betung',
        city: 'Bandar Lampung',
        latitude: -5.4491,
        longitude: 105.2668,
        cuisine_types: ['Palembang', 'Seafood'],
      },
      {
        name: 'Kedai Kopi Espresso',
        address: 'Jl. Wolter Monginsidi No. 123, Bandar Lampung',
        city: 'Bandar Lampung',
        latitude: -5.4237,
        longitude: 105.2585,
        cuisine_types: ['Coffee', 'Breakfast'],
      },
      {
        name: 'Restoran Sederhana',
        address: 'Jl. Raden Intan No. 100, Tanjung Karang',
        city: 'Bandar Lampung',
        latitude: -5.4301,
        longitude: 105.2641,
        cuisine_types: ['Padang', 'Indonesian'],
      },
      {
        name: 'Soto Banjar Pak Kumis',
        address: 'Jl. Ahmad Yani No. 45, Bandar Lampung',
        city: 'Bandar Lampung',
        latitude: -5.4285,
        longitude: 105.2598,
        cuisine_types: ['Indonesian', 'Soup'],
      },
      {
        name: 'Bakso Malang Cak Man',
        address: 'Jl. Antasari No. 22, Bandar Lampung',
        city: 'Bandar Lampung',
        latitude: -5.4267,
        longitude: 105.2612,
        cuisine_types: ['Indonesian', 'Meatball'],
      },
      {
        name: 'Nasi Goreng Kambing Kebon Sirih',
        address: 'Jl. Hasanuddin No. 56, Teluk Betung',
        city: 'Bandar Lampung',
        latitude: -5.4478,
        longitude: 105.2655,
        cuisine_types: ['Indonesian', 'Goat'],
      },
      {
        name: 'Ayam Geprek Bensu',
        address: 'Jl. ZA Pagar Alam No. 78, Bandar Lampung',
        city: 'Bandar Lampung',
        latitude: -5.4312,
        longitude: 105.2577,
        cuisine_types: ['Indonesian', 'Chicken'],
      },
      {
        name: 'Seafood 95',
        address: 'Jl. Yos Sudarso No. 95, Bandar Lampung',
        city: 'Bandar Lampung',
        latitude: -5.4425,
        longitude: 105.2701,
        cuisine_types: ['Seafood', 'Chinese'],
      },
    ];

    await this.restaurantModel.insertMany(bandarLampungRestaurants);
    this.logger.log(`Seeded ${bandarLampungRestaurants.length} restaurants`);
  }
}

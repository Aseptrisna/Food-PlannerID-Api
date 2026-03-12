import {
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  NotFoundException,
} from '@nestjs/common';
import { MenuService } from './menu.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @UseGuards(JwtAuthGuard)
  @Get('today')
  async getTodayMenu() {
    const menu = await this.menuService.getTodayMenu();

    if (!menu) {
      throw new NotFoundException('No menu available for today');
    }

    return menu;
  }

  @UseGuards(JwtAuthGuard)
  @Get('weekly')
  async getWeeklyMenu() {
    return this.menuService.getWeeklyMenu();
  }

  @UseGuards(JwtAuthGuard)
  @Post('generate')
  async generateMenu(@Request() req) {
    return this.menuService.generateMenuForUser(req.user.userId);
  }
}

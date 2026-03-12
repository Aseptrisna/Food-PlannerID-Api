import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto, LoginDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      const user = await this.usersService.create(registerDto);

      // Don't include password in response
      const { password, ...result } = user.toObject();

      // Generate JWT token
      const token = this.generateToken(result._id.toString(), result.email);

      return {
        user: result,
        access_token: token,
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error('Failed to register user');
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Don't include password in response
    const { password, ...result } = user.toObject();

    // Generate JWT token
    const token = this.generateToken(result._id.toString(), result.email);

    return {
      user: result,
      access_token: token,
    };
  }

  private generateToken(userId: string, email: string): string {
    const payload = { email, sub: userId };
    return this.jwtService.sign(payload);
  }
}

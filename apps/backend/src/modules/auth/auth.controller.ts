import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import { TelegramAuthDto } from './dto/telegram-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('telegram')
  signInWithTelegram(@Body() dto: TelegramAuthDto) {
    return this.authService.signInWithTelegram(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req: { user: { sub: string } }) {
    return this.authService.getCurrentUser(req.user.sub);
  }

  @Post('login')
  signInWithCredentials(@Body() dto: { username: string; password?: string }) {
    return this.authService.signInWithCredentials(dto.username, dto.password);
  }

  @Post('logout')
  logout() {
    return { success: true };
  }

  @Post('delete-account')
  @UseGuards(JwtAuthGuard)
  deleteAccount(@Req() req: { user: { sub: string } }) {
    return this.authService.deleteAccount(req.user.sub);
  }
}

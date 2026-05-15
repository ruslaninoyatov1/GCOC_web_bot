import { ForbiddenException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { User, UserRole } from '@prisma/client';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { TelegramAuthDto } from './dto/telegram-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async signInWithTelegram(payload: TelegramAuthDto) {
    const verifiedProfile = this.resolveTelegramProfile(payload);
    const role = this.resolveRoleFromTelegramId(verifiedProfile.telegramId);

    const user = await this.prisma.user.upsert({
      where: { telegramId: verifiedProfile.telegramId },
      update: {
        firstName: verifiedProfile.firstName,
        ...(verifiedProfile.lastName ? { lastName: verifiedProfile.lastName } : {}),
        ...(verifiedProfile.username ? { username: verifiedProfile.username } : {}),
        ...(verifiedProfile.avatarUrl ? { avatarUrl: verifiedProfile.avatarUrl } : {}),
        role,
      },
      create: {
        telegramId: verifiedProfile.telegramId,
        firstName: verifiedProfile.firstName,
        lastName: verifiedProfile.lastName,
        username: verifiedProfile.username,
        avatarUrl: verifiedProfile.avatarUrl,
        role,
        registrationCompleted: false,
      },
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      telegramId: user.telegramId,
      role: user.role,
    });

    return {
      accessToken,
      user: this.serializeUser(user),
    };
  }

  async signInWithCredentials(username: string, password?: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        username,
        password, // In production, use hashed passwords!
      },
    });

    if (!user) {
      throw new ForbiddenException('Login yoki parol noto\'g\'ri');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      telegramId: user.telegramId,
      role: user.role,
    });

    return {
      accessToken,
      user: this.serializeUser(user),
    };
  }

  private resolveTelegramProfile(payload: TelegramAuthDto) {
    if (payload.initData) {
      return this.verifyAndExtractInitData(payload.initData);
    }

    if (!this.allowTelegramFallback()) {
      throw new ForbiddenException('Telegram initData is required');
    }

    return {
      telegramId: payload.telegramId,
      firstName: payload.firstName,
      lastName: payload.lastName,
      username: payload.username,
      avatarUrl: payload.avatarUrl,
    };
  }

  private verifyAndExtractInitData(initData: string) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;

    if (!botToken) {
      throw new ForbiddenException('Telegram bot token is not configured');
    }

    const params = new URLSearchParams(initData);
    const hash = params.get('hash');

    if (!hash) {
      throw new ForbiddenException('Telegram initData hash is missing');
    }

    const authDate = params.get('auth_date');
    if (!authDate) {
      throw new ForbiddenException('Telegram auth_date is missing');
    }

    const authTimestamp = Number(authDate);
    if (!Number.isFinite(authTimestamp)) {
      throw new ForbiddenException('Telegram auth_date is invalid');
    }

    const maxAgeSeconds = Number(process.env.TELEGRAM_INITDATA_MAX_AGE_SECONDS ?? 3600);
    if (Date.now() / 1000 - authTimestamp > maxAgeSeconds) {
      throw new ForbiddenException('Telegram initData is expired');
    }

    const pairs = Array.from(params.entries())
      .filter(([key]) => key !== 'hash')
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`);

    const dataCheckString = pairs.join('\n');
    const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
    const calculatedHash = createHmac('sha256', secret).update(dataCheckString).digest('hex');

    const provided = Buffer.from(hash, 'hex');
    const expected = Buffer.from(calculatedHash, 'hex');
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      throw new ForbiddenException('Telegram initData verification failed');
    }

    const userRaw = params.get('user');
    if (!userRaw) {
      throw new ForbiddenException('Telegram user payload is missing');
    }

    let user: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
      photo_url?: string;
    };

    try {
      user = JSON.parse(userRaw);
    } catch {
      throw new ForbiddenException('Telegram user payload is invalid');
    }

    if (!user.id || !user.first_name) {
      throw new ForbiddenException('Telegram user payload is incomplete');
    }

    return {
      telegramId: String(user.id),
      firstName: user.first_name,
      lastName: user.last_name,
      username: user.username,
      avatarUrl: user.photo_url,
    };
  }

  private allowTelegramFallback() {
    return process.env.ALLOW_TELEGRAM_FALLBACK === 'true' || process.env.NODE_ENV !== 'production';
  }

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    return this.serializeUser(user);
  }

  async deleteAccount(userId: string) {
    await this.prisma.$transaction([
      this.prisma.notification.deleteMany({ where: { userId } }),
      this.prisma.rating.deleteMany({ where: { userId } }),
      this.prisma.walletTransaction.deleteMany({ where: { userId } }),
      this.prisma.session.deleteMany({ where: { userId } }),
      this.prisma.bookingSnack.deleteMany({
        where: { booking: { userId } },
      }),
      this.prisma.booking.deleteMany({ where: { userId } }),
      this.prisma.clubAdmin.deleteMany({ where: { userId } }),
      this.prisma.user.delete({ where: { id: userId } }),
    ]);

    return { success: true };
  }

  private resolveRoleFromTelegramId(telegramId: string): UserRole {
    const superAdminIds = new Set(this.parseIdList(process.env.SUPER_ADMIN_TELEGRAM_IDS));
    const adminIds = new Set(this.parseIdList(process.env.ADMIN_TELEGRAM_IDS));

    if (superAdminIds.has(telegramId)) {
      return 'super_admin';
    }

    if (adminIds.has(telegramId)) {
      return 'admin';
    }

    return 'user';
  }

  private parseIdList(rawValue: string | undefined): string[] {
    if (!rawValue) {
      return [];
    }

    return rawValue
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private serializeUser(user: User) {
    const { password: _password, ...safeUser } = user;
    return safeUser;
  }
}

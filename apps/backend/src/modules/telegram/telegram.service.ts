import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { UserRole } from '@prisma/client';
import { Markup, Telegraf } from 'telegraf';
import { PrismaService } from '../../prisma/prisma.service';

type OnboardingStep = 'first_name' | 'last_name' | 'age' | 'phone';

type OnboardingSession = {
  step: OnboardingStep;
  firstName?: string;
  lastName?: string;
  age?: number;
};

@Injectable()
export class TelegramService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelegramService.name);
  private readonly bot: Telegraf;
  private readonly onboardingSessions = new Map<string, OnboardingSession>();

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    if (!token) {
      this.logger.error('TELEGRAM_BOT_TOKEN is missing in environment variables.');
    }

    this.bot = new Telegraf(token || '');
  }

  async onModuleInit() {
    try {
      const webAppUrl = this.getWebAppUrl();
      this.logger.log(`Using Web App URL: ${webAppUrl}`);

      this.bot.telegram
        .setChatMenuButton({
          menuButton: {
            type: 'web_app',
            text: 'Ilovani ochish',
            web_app: { url: webAppUrl },
          },
        })
        .catch((err) => this.logger.error('Failed to set global menu button', err));

      this.bot.command('start', async (ctx) => {
        await this.handleStart(ctx);
      });

      this.bot.command('cancel', async (ctx) => {
        const telegramId = String(ctx.from?.id ?? '');
        this.onboardingSessions.delete(telegramId);
        await ctx.reply(
          'Registratsiya bekor qilindi. Qaytadan boshlash uchun /start ni bosing.',
          Markup.removeKeyboard(),
        );
      });

      this.bot.on('contact', async (ctx) => {
        await this.handleContact(ctx);
      });

      this.bot.on('text', async (ctx) => {
        if (ctx.message.text.startsWith('/')) {
          return;
        }

        await this.handleText(ctx);
      });

      void this.bot
        .launch()
        .then(() => {
          this.logger.log('Telegram bot started successfully.');
        })
        .catch((error) => {
          this.logger.error('Failed to start Telegram bot:', error);
        });
    } catch (error) {
      this.logger.error('Failed to start Telegram bot:', error);
    }
  }

  onModuleDestroy() {
    this.bot.stop('SIGINT');
  }

  private async handleStart(ctx: Parameters<Telegraf['command']>[1] extends never ? never : any) {
    const webAppUrl = this.getWebAppUrl();
    const telegramId = String(ctx.from?.id ?? '');

    if (!telegramId) {
      await ctx.reply("Telegram profilingizni aniqlab bo'lmadi. Iltimos, qayta urinib ko'ring.");
      return;
    }

    await this.trySetChatMenuButton(ctx, webAppUrl);

    const existingUser = await this.prisma.user.findUnique({
      where: { telegramId },
    });

    if (existingUser?.registrationCompleted && existingUser.phone && existingUser.age) {
      this.onboardingSessions.delete(telegramId);
      await ctx.reply(
        `Xush kelibsiz, ${existingUser.firstName}! Profilingiz tayyor. Ilovani ochishingiz mumkin.`,
        this.buildOpenAppMarkup(webAppUrl),
      );
      return;
    }

    const session: OnboardingSession = {
      step: this.getNextOnboardingStep(existingUser),
      firstName: existingUser?.firstName ?? ctx.from?.first_name,
      lastName: existingUser?.lastName ?? ctx.from?.last_name ?? undefined,
      age: existingUser?.age ?? undefined,
    };

    this.onboardingSessions.set(telegramId, session);

    if (session.step === 'first_name') {
      await ctx.reply(
        `GameClub OS ga xush kelibsiz!\nRegistratsiyani boshlaymiz.\n\nIsmingizni yozing.${session.firstName ? ` Hozirgi Telegram ismi: ${session.firstName}` : ''}`,
        Markup.removeKeyboard(),
      );
      return;
    }

    if (session.step === 'last_name') {
      await ctx.reply('Familyangizni yozing.', Markup.removeKeyboard());
      return;
    }

    if (session.step === 'age') {
      await ctx.reply("Yoshingizni kiriting. Masalan: 21", Markup.removeKeyboard());
      return;
    }

    await this.askForPhone(ctx);
  }

  private async handleText(ctx: Parameters<Telegraf['on']>[1] extends never ? never : any) {
    const telegramId = String(ctx.from?.id ?? '');
    const session = this.onboardingSessions.get(telegramId);

    if (!session) {
      return;
    }

    const text = ctx.message.text.trim();

    if (session.step === 'first_name') {
      if (text.length < 2 || text.length > 100) {
        await ctx.reply("Ism 2 dan 100 tagacha belgidan iborat bo'lishi kerak.");
        return;
      }

      session.firstName = text;
      session.step = 'last_name';
      this.onboardingSessions.set(telegramId, session);
      await ctx.reply('Familyangizni yozing.');
      return;
    }

    if (session.step === 'last_name') {
      if (text.length < 2 || text.length > 100) {
        await ctx.reply("Familya 2 dan 100 tagacha belgidan iborat bo'lishi kerak.");
        return;
      }

      session.lastName = text;
      session.step = 'age';
      this.onboardingSessions.set(telegramId, session);
      await ctx.reply("Yoshingizni kiriting. Masalan: 21");
      return;
    }

    if (session.step === 'age') {
      const age = Number.parseInt(text, 10);
      if (!Number.isInteger(age) || age < 7 || age > 99) {
        await ctx.reply("Yosh noto'g'ri. 7 dan 99 gacha raqam kiriting.");
        return;
      }

      session.age = age;
      session.step = 'phone';
      this.onboardingSessions.set(telegramId, session);
      await this.askForPhone(ctx);
      return;
    }

    if (session.step === 'phone') {
      await ctx.reply(
        "Telefon raqamni tugma orqali ulashing. Bu booking va eslatmalar uchun kerak bo'ladi.",
        this.buildContactKeyboard(),
      );
    }
  }

  private async handleContact(ctx: Parameters<Telegraf['on']>[1] extends never ? never : any) {
    const telegramId = String(ctx.from?.id ?? '');
    const session = this.onboardingSessions.get(telegramId);

    if (!session || session.step !== 'phone') {
      return;
    }

    const contact = 'contact' in ctx.message ? ctx.message.contact : undefined;
    if (!contact?.phone_number) {
      await ctx.reply("Telefon raqam olinmadi. Iltimos, tugma orqali qayta yuboring.", this.buildContactKeyboard());
      return;
    }

    if (contact.user_id && String(contact.user_id) !== telegramId) {
      await ctx.reply("Faqat o'zingizning telefon raqamingizni ulashing.", this.buildContactKeyboard());
      return;
    }

    const firstName = session.firstName ?? ctx.from?.first_name ?? 'Guest';
    const lastName = session.lastName ?? ctx.from?.last_name ?? null;
    const age = session.age ?? null;
    const phone = this.normalizePhone(contact.phone_number);
    const role = this.resolveRoleFromTelegramId(telegramId);

    await this.prisma.user.upsert({
      where: { telegramId },
      update: {
        firstName,
        lastName,
        username: ctx.from?.username,
        avatarUrl: ctx.from?.photo_url,
        phone,
        age,
        role,
        registrationCompleted: true,
      },
      create: {
        telegramId,
        firstName,
        lastName,
        username: ctx.from?.username,
        avatarUrl: ctx.from?.photo_url,
        phone,
        age,
        role,
        registrationCompleted: true,
      },
    });

    this.onboardingSessions.delete(telegramId);

    await ctx.reply(
      "Profilingiz yaratildi. Endi Web App ichida slotlarni ko'rib, booking qilishingiz mumkin.",
      Markup.removeKeyboard(),
    );

    await ctx.reply('Ilovani ochish uchun tugmani bosing.', this.buildOpenAppMarkup(this.getWebAppUrl()));
  }

  private async askForPhone(ctx: Parameters<Telegraf['on']>[1] extends never ? never : any) {
    await ctx.reply(
      "Telefon raqamingizni ulashing. Tugmani bosganda Telegram sizning raqamingizni xavfsiz yuboradi.",
      this.buildContactKeyboard(),
    );
  }

  private buildContactKeyboard() {
    return Markup.keyboard([
      [Markup.button.contactRequest("Telefon raqamni ulashish")],
    ])
      .resize()
      .oneTime();
  }

  private buildOpenAppMarkup(webAppUrl: string) {
    return Markup.inlineKeyboard([
      [Markup.button.webApp('Ilovani ochish', webAppUrl)],
    ]);
  }

  private getNextOnboardingStep(user: {
    firstName: string;
    lastName: string | null;
    age: number | null;
    phone: string | null;
  } | null): OnboardingStep {
    if (!user?.firstName) {
      return 'first_name';
    }

    if (!user.lastName) {
      return 'last_name';
    }

    if (!user.age) {
      return 'age';
    }

    return 'phone';
  }

  private normalizePhone(phone: string) {
    if (phone.startsWith('+')) {
      return phone;
    }

    return `+${phone}`;
  }

  private getWebAppUrl() {
    return this.configService.get<string>('WEB_APP_URL') || 'http://localhost:5173';
  }

  private async trySetChatMenuButton(ctx: Parameters<Telegraf['command']>[1] extends never ? never : any, webAppUrl: string) {
    try {
      await ctx.setChatMenuButton({
        type: 'web_app',
        text: 'Ilovani ochish',
        web_app: { url: webAppUrl },
      });
    } catch {
      this.logger.warn('Could not set Chat Menu Button (requires HTTPS URL)');
    }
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
}

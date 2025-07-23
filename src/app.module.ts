import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './models/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { CountryModule } from './models/country/country.module';
import { SportModule } from './models/sport/sport.module';
import { AttachmentModule } from './models/attachment/attachment.module';
import { AthleteModule } from './models/athlete/athlete.module';
import { ItemModule } from './models/item/item.module';
import { AppService } from './app.service';
import { RankModule } from './models/rank/rank.module';
import { CategoryModule } from './models/category/category.module';
import { CartModule } from './models/cart/cart.module';
import { InvestorModule } from './models/investor/investor.module';
import { StockModule } from './models/stock/stock.module';
import { InvestorStockModule } from './models/investor-stock/investor-stock.module';
import { I18nConfigModule } from './i18n/i18n.module';
import { ProfileModule } from './models/profile/profile.module';

@Module({
  imports: [
    UserModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './.env',
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI!),
    AthleteModule,
    AttachmentModule,
    AuthModule,
    CountryModule,
    SportModule,
    ItemModule,
    UserModule,
    RankModule,
    CategoryModule,
    CartModule,
    InvestorModule,
    StockModule,
    InvestorStockModule,
    I18nConfigModule,
    ProfileModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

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
import { BankModule } from './models/bank/bank.module';
import { CampaignModule } from './models/campaign/campaign.module';
import { ItemModule } from './models/item/item.module';
import { AppService } from './app.service';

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
    BankModule,
    CampaignModule,
    CountryModule,
    SportModule,
    ItemModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

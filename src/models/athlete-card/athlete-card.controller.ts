import { Controller, Get, Body, Param, Put } from '@nestjs/common';
import { AthleteCardService } from './athlete-card.service';
import { UpdateAthleteCardDto } from './dto/update-athlete-card.dto';

@Controller('athlete-cards')
export class AthleteCardController {
  constructor(private readonly athleteCardService: AthleteCardService) {}

  @Get(':athleteId')
  findOne(@Param('athleteId') athleteId: string) {
    return this.athleteCardService.findByAthlete(athleteId);
  }

  @Put(':athleteId')
  async updateOne(
    @Param('athleteId') athleteId: string,
    @Body() updateAthleteCardDto: UpdateAthleteCardDto,
  ) {
    return await this.athleteCardService.updateOne(
      athleteId,
      updateAthleteCardDto,
    );
  }
}

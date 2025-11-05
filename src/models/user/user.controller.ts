import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiQuery, ApiTags } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get('investors')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, type: String })
  findInvestors(@Query() query: any) {
    return this.userService.findInvestorsPaginated(query);
  }
  @Get('owned-stocks')
  getOwnedStocks() {
    console.log('getOwnedStocks');
    return this.userService.getOwnedStocks('6817f4e441998730dca21abf');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Post('add-athlete-to-cart')
  buyAthleteCard(
    @Body('userId') userId: string,
    @Body('athleteId') athleteId: string,
  ) {
    return this.userService.buyAthleteCard(userId, athleteId);
  }

  @Post('add-athlete-to-owned-stocks')
  addToOwnedStocks(
    @Body('userId') userId: string,
    @Body('athleteId') athleteId: string,
  ) {
    return this.userService.addToOwnedStocks(userId, athleteId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }
}

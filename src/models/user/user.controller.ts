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
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { IUser } from './interfaces/user.interface';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // 🧩 1️⃣ Create User
  @Post()
  @ApiOperation({ summary: 'Create new user', description: 'Create new user with Investor or Admin type' })
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  // 🧩 2️⃣ Get All Users
  @Get()
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'Number of results per page' })
  @ApiQuery({ name: 'sort', required: false, type: String, example: '-createdAt', description: 'Sort order for results' })
  @ApiOperation({ summary: 'Get all users', description: 'Returns a list of all users' })
  @ApiResponse({ status: 200, description: 'List of users returned successfully' })
  findAll(@Query() query: any) {
    return this.userService.findAll(query);
  }

  // 🧩 3️⃣ Get all Investors (with pagination)
  @Get('investors')
  @ApiOperation({ summary: 'Get paginated list of investors', description: 'Returns list of investors with pagination options' })
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'Number of results per page' })
  @ApiQuery({ name: 'sort', required: false, type: String, example: '-createdAt', description: 'Sort order for results' })
  @ApiResponse({ status: 200, description: 'Paginated list of investors returned successfully' })
  findInvestors(@Query() query: any) {
    return this.userService.findInvestorsPaginated(query);
  }

  // 🧩 4️⃣ Get Owned Stocks
  @Get('owned-stocks')
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiOperation({
    summary: 'Get user owned stocks',
    description: 'Returns all owned athlete stocks for a specific user',
  })
  @ApiResponse({ status: 200, description: 'Owned stocks returned successfully' })
  getOwnedStocks() {
    return this.userService.getOwnedStocks('6817f4e441998730dca21abf'); //  Replace with actual user ID
  }

  // 🧩 5️⃣ Get Single User by ID
  @Get(':id')
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiOperation({ summary: 'Get user by ID', description: 'Finds a user by their ID' })
  @ApiParam({ name: 'id', type: String, description: 'User ID', example: '676fbb384fbb1b1234abcd12' })
  @ApiResponse({ status: 200, description: 'User found successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  // 🧩 6️⃣ Update User by ID
  @Patch(':id')
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiOperation({ summary: 'Update user data', description: 'Update an existing user by their ID' })
  @ApiParam({ name: 'id', type: String, description: 'User ID', example: '676fbb384fbb1b1234abcd12' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  // 🧩 7️⃣ Add Athlete to Cart
  @Post('add-athlete-to-cart')
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiOperation({
    summary: 'Add athlete to user cart',
    description: 'Adds a specific athlete to the user’s shopping cart',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          example: '6817f4e441998730dca21abf',
        },
        athleteId: {
          type: 'string',
          example: '6820aad441998730dca11111',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Athlete added to cart successfully' })
  @ApiResponse({ status: 400, description: 'Invalid userId type' })
  buyAthleteCard(
    @Body('userId') userId: string,
    @Body('athleteId') athleteId: string,
  ) {
    return this.userService.buyAthleteCard(userId, athleteId);
  }

  // 🧩 8️⃣ Add Athlete to Owned Stocks
  @Post('add-athlete-to-owned-stocks')
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiOperation({
    summary: 'Add athlete to owned stocks',
    description: 'Adds a purchased athlete to the user’s owned stocks list',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        userId: { type: 'string', example: '6817f4e441998730dca21abf' },
        athleteId: { type: 'string', example: '6820aad441998730dca11111' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Athlete added to owned stocks successfully' })
  addToOwnedStocks(
    @Body('userId') userId: string,
    @Body('athleteId') athleteId: string,
  ) {
    return this.userService.addToOwnedStocks(userId, athleteId);
  }

  // 🧩 9️⃣ Delete User by ID
  @Delete(':id')
    @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['ar', 'en'],
    description: 'Language code for translation',
    example: 'en',
  })
  @ApiOperation({ summary: 'Delete user', description: 'Removes a user from the system by ID' })
  @ApiParam({ name: 'id', type: String, example: '676fbb384fbb1b1234abcd12' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
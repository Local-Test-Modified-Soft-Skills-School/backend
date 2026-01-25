import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { findByIdDto } from 'src/common/dto/findById.dto';
import { User } from 'src/types/user.type';
import { UserService } from './user.service';
import { isValidObjectId } from 'mongoose';
import { HttpException, HttpStatus } from '@nestjs/common';
import {
  AddBelbinResultsRequest,
  AddBelbinResultsResponse,
  DeleteUserResponse,
  GetAllUsersResponse,
  GetUserResponse,
  UpdateUserRequest,
  UpdateUserResponse,
} from './dto/user-swagger.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { UpdateByIdDto } from 'src/common/dto/updateById.dto';
import {
  AddBelbinResultsDto,
  AddResultsDto,
  UpdateUserDto,
} from './dto/user.dto';
import { BelbinService } from './belbin.service';
import { LoggerService } from 'src/common/helpers/winston.logger';

@ApiTags('User')
@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly belbinService: BelbinService,
    private readonly logger: LoggerService,
  ) { }

  @Get()
  @HttpCode(200)
  @Permissions(PERMISSIONS.PANEL_USERS)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Get all users' })
  @ApiBearerAuth()
  @ApiResponse({
    type: [GetAllUsersResponse],
    status: 200,
    description: 'The users successfully retrieve from database',
  })
  @ApiResponse({
    status: 404,
    description: 'Items not found',
  })
  async getAllUsers(): Promise<User[]> {
    const users = await this.userService.findAll();

    return users;
  }

  @Get(':id')
  @HttpCode(200)
  @Permissions(PERMISSIONS.PAGE_PROFILE)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Get user' })
  @ApiBearerAuth()
  @ApiResponse({
    type: GetUserResponse,
    status: 200,
    description: 'The user successfully retrieve from database',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async getUser(@Param() id: findByIdDto): Promise<User> {
    if (!isValidObjectId(id)) {
      throw new HttpException('Invalid ID', HttpStatus.BAD_REQUEST);
    }

    const fetchedUser = await this.userService.findUserById(id);

    return fetchedUser;
  }

  @Patch(':id')
  @HttpCode(200)
  @Permissions(PERMISSIONS.USERS_EDIT_ROLE)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Update user' })
  @ApiBearerAuth()
  @ApiBody({
    type: UpdateUserRequest,
    description: 'JSON structure for update user',
  })
  @ApiResponse({
    type: UpdateUserResponse,
    status: 200,
    description: 'The user has been successfully updated',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async updateUser(
    @Param() id: UpdateByIdDto,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    if (!isValidObjectId(id)) {
      throw new HttpException('Invalid ID', HttpStatus.BAD_REQUEST);
    }

    const updatedUser = await this.userService.update(id, updateUserDto);

    return updatedUser;
  }

  @Delete(':id')
  @HttpCode(200)
  @Permissions(PERMISSIONS.USERS_DELETE)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Delete user' })
  @ApiBearerAuth()
  @ApiResponse({
    type: DeleteUserResponse,
    status: 200,
    description: 'The user has been successfully deleted',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async deleteUser(@Param() id: findByIdDto): Promise<{ deleted: boolean }> {
    if (!isValidObjectId(id)) {
      throw new HttpException('Invalid ID', HttpStatus.BAD_REQUEST);
    }

    const result = await this.userService.delete(id.id);

    return result;
  }

  @Post(':userId/tests/belbin/results')
  @HttpCode(201)
  @Permissions(PERMISSIONS.PAGE_PROFILE)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Submit belbin test results' })
  @ApiBearerAuth()
  @ApiBody({
    type: [AddBelbinResultsRequest],
    description: 'JSON structure for submitting Belbin test results.',
  })
  @ApiResponse({
    type: AddBelbinResultsResponse,
    status: 201,
    description: 'The results have been successfully added',
  })
  async addBelbinResults(
    @Body() body: AddBelbinResultsDto[],
    @Param('userId') userId: string,
  ): Promise<User> {
    const result = await this.belbinService.calculate(body as any);

    const res = await this.userService.addBelbinResults(result, userId);

    return res;
  }

  @Post(':userId/tests/:testId/results')
  @HttpCode(201)
  @Permissions(PERMISSIONS.PAGE_PROFILE)
  @UseGuards(AuthGuard, PermissionsGuard)
  async addResults(
    @Body() body: AddResultsDto[],
    @Param('userId') userId: string,
    @Param('testId') testId: string,
  ): Promise<User> {
    const res = await this.userService.addResults(body, userId, testId);

    return res;
  }
}

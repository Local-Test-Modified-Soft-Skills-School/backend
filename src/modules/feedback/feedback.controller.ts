import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  UseGuards,
} from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto, UpdateFeedbackDto } from './dto/feedback.dto';
import { Feedback } from 'src/types/feedback.type';
import { findByIdDto } from 'src/common/dto/findById.dto';
import { deleteByIdDto } from 'src/common/dto/deleteById.dto';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateFeedbackRequest,
  CreateFeedbackResponse,
  DeleteFeedbackResponse,
  GetAllFeedbacksResponse,
  GetFeedbackResponse,
  UpdateFeedbackRequest,
  UpdateFeedbackResponse,
} from './dto/feedback-swagger.dto';

@ApiTags('Feedback')
@Controller('feedbacks')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) { }

  @Post()
  @HttpCode(201)
  @Permissions(PERMISSIONS.FEEDBACK_CREATE)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Add feedback' })
  @ApiBearerAuth()
  @ApiBody({
    type: CreateFeedbackRequest,
    description: 'JSON structure for feedback',
  })
  @ApiResponse({
    type: CreateFeedbackResponse,
    status: 201,
    description: 'The feedback has been successfully created',
  })
  async create(@Body() body: CreateFeedbackDto): Promise<Feedback> {
    return await this.feedbackService.create(body);
  }

  @Get()
  @HttpCode(200)
  @Permissions(PERMISSIONS.FEEDBACK_VIEW)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Get all feedbacks' })
  @ApiBearerAuth()
  @ApiResponse({
    type: [GetAllFeedbacksResponse],
    status: 200,
    description: 'The feedbacks successfully retrieve from database',
  })
  async findAll() {
    return await this.feedbackService.findAll();
  }

  @Get(':id')
  @HttpCode(200)
  @Permissions(PERMISSIONS.FEEDBACK_VIEW)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Get feedback' })
  @ApiBearerAuth()
  @ApiResponse({
    type: GetFeedbackResponse,
    status: 200,
    description: 'The feedback successfully retrieve from database',
  })
  @ApiResponse({
    status: 404,
    description: 'Feedback not found',
  })
  async findOne(@Param('id') id: findByIdDto): Promise<Feedback> {
    return await this.feedbackService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(200)
  @Permissions(PERMISSIONS.FEEDBACK_MANAGE)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Update feedback' })
  @ApiBearerAuth()
  @ApiBody({
    type: UpdateFeedbackRequest,
    description: 'JSON structure for feedback',
  })
  @ApiResponse({
    type: UpdateFeedbackResponse,
    status: 200,
    description: 'The feedback successfully updated',
  })
  update(
    @Param('id') id: string,
    @Body() body: UpdateFeedbackDto,
  ): Promise<Feedback> {
    return this.feedbackService.update({ id }, body);
  }

  @Delete(':id')
  @HttpCode(200)
  @Permissions(PERMISSIONS.FEEDBACK_MANAGE)
  @UseGuards(AuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Delete feedback' })
  @ApiBearerAuth()
  @ApiResponse({
    type: DeleteFeedbackResponse,
    status: 200,
    description: 'The feedback successfully deleted from database',
  })
  @ApiResponse({
    status: 404,
    description: 'Feedback not found',
  })
  async remove(@Param('id') id: string): Promise<Feedback> {
    return await this.feedbackService.remove({ id });
  }
}

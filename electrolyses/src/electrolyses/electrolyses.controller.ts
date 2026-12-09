import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse, ApiForbiddenResponse } from '@nestjs/swagger';
import { CurrentUserId, SessionGuard } from '../users/current-user';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CreateElectrolyteSolutionDto } from './dto/create-electrolyte-solution.dto';
import { ElectrolyteSolutionFeedQueryDto } from './dto/electrolyte-solution-feed-query.dto';
import { ElectrolyteSolutionFiltersDto } from './dto/electrolyte-solution-filters.dto';
import type { ElectrolyteSolutionMediaFiles } from './dto/electrolyte-solution-media-files';
import {
  ElectrolyteSolutionCardDto,
  ElectrolyteSolutionDto,
  ElectrolyteSolutionFeedDto,
  ElectrolyteSolutionLikesDto,
} from './dto/electrolyte-solution-response.dto';
import { LikeElectrolyteSolutionDto } from './dto/like-electrolyte-solution.dto';
import { PublishElectrolyteSolutionDto } from './dto/publish-electrolyte-solution.dto';
import { MAX_VIDEO_SIZE } from './electrolyte-solution-media';
import { ElectrolysesService } from './electrolyses.service';

@ApiTags('Растворы электролитов')
@Controller('electrolyses')
export class ElectrolysesController {
  constructor(private readonly electrolysesService: ElectrolysesService) {}

  @Get()
  @ApiOperation({ summary: 'Список опубликованных растворов с фильтрацией' })
  @ApiOkResponse({ type: ElectrolyteSolutionCardDto, isArray: true })
  getElectrolyses(
    @Query() filters: ElectrolyteSolutionFiltersDto,
    @CurrentUserId() currentUserId: number | null,
  ): Promise<ElectrolyteSolutionCardDto[]> {
    return this.electrolysesService.getPublishedElectrolyses(filters, currentUserId);
  }

  @Get('feed')
  @ApiOperation({ summary: 'Первая карточка ленты' })
  @ApiOkResponse({ type: ElectrolyteSolutionFeedDto })
  getElectrolyteSolutionFeed(
    @Query() query: ElectrolyteSolutionFeedQueryDto,
    @CurrentUserId() currentUserId: number | null,
  ): Promise<ElectrolyteSolutionFeedDto> {
    return this.electrolysesService.getElectrolyteSolutionFeed(undefined, query.next === true, currentUserId);
  }

  @Get('feed/:id')
  @ApiOperation({ summary: 'Карточка ленты по id или следующая карточка' })
  @ApiOkResponse({ type: ElectrolyteSolutionFeedDto })
  getElectrolyteSolutionFeedById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: ElectrolyteSolutionFeedQueryDto,
    @CurrentUserId() currentUserId: number | null,
  ): Promise<ElectrolyteSolutionFeedDto> {
    return this.electrolysesService.getElectrolyteSolutionFeed(id, query.next === true, currentUserId);
  }

  @Get('draft')
  @UseGuards(SessionGuard)
  @ApiCookieAuth('session')
  @ApiUnauthorizedResponse({ description: 'Необходима аутентификация' })
  @ApiOperation({ summary: 'Черновик текущего пользователя' })
  @ApiOkResponse({ type: ElectrolyteSolutionDto })
  getDraft(@CurrentUserId() currentUserId: number): Promise<ElectrolyteSolutionDto> {
    return this.electrolysesService.getDraft(currentUserId);
  }

  @Post('draft')
  @UseGuards(SessionGuard)
  @ApiCookieAuth('session')
  @ApiUnauthorizedResponse({ description: 'Необходима аутентификация' })
  @ApiOperation({ summary: 'Создать черновик с изображением и видео' })
  @ApiCreatedResponse({ type: ElectrolyteSolutionDto })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: {
    type: 'object',
    required: ['compoundName', 'image', 'video'],
    properties: {
      compoundName: { type: 'string', maxLength: 120 },
      image: { type: 'string', format: 'binary' },
      video: { type: 'string', format: 'binary' },
    },
  } })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'image', maxCount: 1 },
        { name: 'video', maxCount: 1 },
      ],
      { limits: { fileSize: MAX_VIDEO_SIZE } },
    ),
  )
  createDraft(
    @Body() dto: CreateElectrolyteSolutionDto,
    @UploadedFiles() files: ElectrolyteSolutionMediaFiles,
    @CurrentUserId() currentUserId: number,
  ): Promise<ElectrolyteSolutionDto> {
    return this.electrolysesService.createDraft(dto, files, currentUserId);
  }

  @Put('draft')
  @UseGuards(SessionGuard)
  @ApiCookieAuth('session')
  @ApiUnauthorizedResponse({ description: 'Необходима аутентификация' })
  @ApiOperation({ summary: 'Опубликовать черновик' })
  @ApiOkResponse({ type: ElectrolyteSolutionDto })
  publishDraft(@Body() dto: PublishElectrolyteSolutionDto, @CurrentUserId() currentUserId: number): Promise<ElectrolyteSolutionDto> {
    return this.electrolysesService.publishDraft(dto, currentUserId);
  }

  @Delete(':id')
  @UseGuards(SessionGuard)
  @ApiCookieAuth('session')
  @ApiUnauthorizedResponse({ description: 'Необходима аутентификация' })
  @ApiOperation({ summary: 'Логически удалить свой раствор' })
  @ApiNoContentResponse()
  @ApiForbiddenResponse({ description: 'Можно удалять только свои растворы' })
  @HttpCode(204)
  deleteElectrolyteSolution(@Param('id', ParseIntPipe) id: number, @CurrentUserId() currentUserId: number): Promise<void> {
    return this.electrolysesService.deleteElectrolyteSolution(id, currentUserId);
  }

  @Post(':id/like')
  @UseGuards(SessionGuard)
  @ApiCookieAuth('session')
  @ApiUnauthorizedResponse({ description: 'Необходима аутентификация' })
  @ApiOperation({ summary: 'Поставить или снять лайк' })
  @ApiOkResponse({ type: ElectrolyteSolutionLikesDto })
  @HttpCode(200)
  likeElectrolyteSolution(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: LikeElectrolyteSolutionDto,
    @CurrentUserId() currentUserId: number,
  ): Promise<ElectrolyteSolutionLikesDto> {
    return this.electrolysesService.likeElectrolyteSolution(id, dto, currentUserId);
  }
}

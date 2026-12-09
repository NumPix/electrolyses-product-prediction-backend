import { ApiProperty } from '@nestjs/swagger';
import { ElectrolyteSolutionStatus } from '../../entities/electrolyte-solution.entity';

export class ElectrolyteSolutionCardDto {
  @ApiProperty()
  id: number;
  @ApiProperty()
  compoundName: string;
  @ApiProperty()
  imageUrl: string;
  @ApiProperty({ type: Number, nullable: true })
  anodeCathodeMassRatio: number | null;
  @ApiProperty({ type: Number, nullable: true })
  concentrationPercent: number | null;
  @ApiProperty()
  likes: number;
  @ApiProperty({ type: Number, enum: [0, 1] })
  createdByCurrentUser: 0 | 1;
}

export class ElectrolyteSolutionFeedDto {
  @ApiProperty()
  id: number;
  @ApiProperty()
  compoundName: string;
  @ApiProperty({ type: String, nullable: true })
  shortDescription: string | null;
  @ApiProperty()
  imageUrl: string;
  @ApiProperty()
  videoUrl: string;
  @ApiProperty({ type: Number, nullable: true })
  anodeCathodeMassRatio: number | null;
  @ApiProperty({ type: Number, nullable: true })
  concentrationPercent: number | null;
  @ApiProperty()
  likes: number;
  @ApiProperty({ type: Number, enum: [0, 1] })
  likedByCurrentUser: 0 | 1;
}

export class ElectrolyteSolutionDto {
  @ApiProperty()
  id: number;
  @ApiProperty()
  compoundName: string;
  @ApiProperty({ type: String, nullable: true })
  shortDescription: string | null;
  @ApiProperty({ enum: ElectrolyteSolutionStatus })
  status: ElectrolyteSolutionStatus;
  @ApiProperty()
  imageUrl: string;
  @ApiProperty()
  videoUrl: string;
  @ApiProperty({ type: Number, nullable: true })
  anodeCathodeMassRatio: number | null;
  @ApiProperty({ type: Number, nullable: true })
  concentrationPercent: number | null;
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  formedAt: Date | null;
}

export class ElectrolyteSolutionLikesDto {
  @ApiProperty()
  id: number;
  @ApiProperty()
  likes: number;
  @ApiProperty({ type: Number, enum: [0, 1] })
  likedByCurrentUser: 0 | 1;
}

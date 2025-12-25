import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SecretariatService } from './secretariat.service';
import { SecretariatController } from './secretariat.controller';
import { Letter } from './entities/letter.entity';
import { LetterRelation } from './entities/letter-relation.entity';
import { LetterWorkflow } from './entities/letter-workflow.entity';
import { IndicatorBook } from './entities/indicator-book.entity';
import { AdministrativeRequest } from './entities/administrative-request.entity';
import { LetterAttachment } from './entities/letter-attachment.entity';
import { LetterTemplate } from './entities/letter-template.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Letter,
      LetterRelation,
      LetterWorkflow,
      IndicatorBook,
      AdministrativeRequest,
      LetterAttachment,
      LetterTemplate,
    ]),
  ],
  controllers: [SecretariatController],
  providers: [SecretariatService],
  exports: [SecretariatService],
})
export class SecretariatModule {}

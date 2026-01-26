import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { SecretariatService } from './secretariat.service';
import { CreateLetterDto } from './dto/create-letter.dto';
import { UpdateLetterDto } from './dto/update-letter.dto';
import { CreateAdministrativeRequestDto } from './dto/create-administrative-request.dto';
import { UpdateAdministrativeRequestStatusDto } from './dto/update-administrative-request-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { WorkflowActionType } from './entities/letter-workflow.entity';

@ApiTags('Secretariat')
@Controller('secretariat')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class SecretariatController {
  constructor(private readonly secretariatService: SecretariatService) {}

  // --- Letters ---

  @Post()
  @Roles(Role.ADMIN, Role.MANAGER)
  create(@Body() createLetterDto: CreateLetterDto, @Request() req) {
    return this.secretariatService.create(createLetterDto, req.user.userId);
  }

  @Get('cartable')
  @Roles(Role.ADMIN, Role.MANAGER, Role.TEACHER)
  getCartable(@Request() req) {
      return this.secretariatService.getCartable(req.user.userId);
  }

  @Post(':id/refer')
  @Roles(Role.ADMIN, Role.MANAGER)
  refer(@Param('id') id: string, @Body() body: { receiverUserId: string; actionType: WorkflowActionType; paraph: string }, @Request() req) {
    return this.secretariatService.refer(id, req.user.userId, body.receiverUserId, body.actionType, body.paraph);
  }

  @Get()
  @Roles(Role.ADMIN, Role.MANAGER)
  findAll(@Query() query: any) {
    return this.secretariatService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.MANAGER, Role.TEACHER)
  findOne(@Param('id') id: string) {
    return this.secretariatService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  update(@Param('id') id: string, @Body() updateLetterDto: UpdateLetterDto) {
    return this.secretariatService.update(id, updateLetterDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  remove(@Param('id') id: string) {
    return this.secretariatService.remove(id);
  }

  @Post('templates')
  @Roles(Role.ADMIN, Role.MANAGER)
  createTemplate(@Body() body: { title: string; body: string; category?: string }) {
    return this.secretariatService.createTemplate(body);
  }

  @Get('templates')
  @Roles(Role.ADMIN, Role.MANAGER, Role.TEACHER)
  findAllTemplates() {
    return this.secretariatService.findAllTemplates();
  }

  @Delete('templates/:id')
  @Roles(Role.ADMIN, Role.MANAGER)
  deleteTemplate(@Param('id') id: string) {
    return this.secretariatService.deleteTemplate(id);
  }

  @Post(':id/attachments')
  @Roles(Role.ADMIN, Role.MANAGER)
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/letters',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        return cb(null, `${randomName}${extname(file.originalname)}`);
      }
    })
  }))
  addAttachment(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    return this.secretariatService.addAttachment(id, file);
  }

  @Get(':id/attachments')
  @Roles(Role.ADMIN, Role.MANAGER, Role.TEACHER)
  getAttachments(@Param('id') id: string) {
    return this.secretariatService.getAttachments(id);
  }

  // --- Administrative Requests ---

  @Post('requests')
  @Roles(Role.ADMIN, Role.MANAGER, Role.TEACHER)
  createRequest(@Body() createRequestDto: CreateAdministrativeRequestDto, @Request() req) {
      return this.secretariatService.createRequest(createRequestDto, req.user.userId);
  }

  @Get('requests')
  @Roles(Role.ADMIN, Role.MANAGER, Role.TEACHER)
  findAllRequests(@Query() query: any, @Request() req) {
      // If admin/manager, show all (filtered by query)
      // If teacher, show only own
      // Note: Implementation of Role checking inside method might be needed or separate guards/endpoints.
      // But passing req.user to service allows service to decide.
      // For now, let's assume if query.mine=true or role is teacher, filter by user.
      
      // I'll assume req.user has role info or I can check it.
      // NestJS Request User usually has minimal info unless populated.
      // Assuming roles are in user object from JWT strategy.
      
      const isStaff = req.user.roles?.includes(Role.ADMIN) || req.user.roles?.includes(Role.MANAGER);
      const userId = isStaff && !query.mine ? undefined : req.user.userId;
      
      return this.secretariatService.findAllRequests(query, userId);
  }

  @Patch('requests/:id/status')
  @Roles(Role.ADMIN, Role.MANAGER)
  updateRequestStatus(@Param('id') id: string, @Body() updateStatusDto: UpdateAdministrativeRequestStatusDto) {
      return this.secretariatService.updateRequestStatus(id, updateStatusDto);
  }
}

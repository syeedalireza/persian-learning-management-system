import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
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

@Controller('secretariat')
@UseGuards(JwtAuthGuard, RolesGuard)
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

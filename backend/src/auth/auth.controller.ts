import { Controller, Request, Post, UseGuards, Get, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @UseGuards(LocalAuthGuard)
    @Post('login')
    @ApiOperation({ 
        summary: 'User login',
        description: 'Authenticate user with email and password. Returns JWT access token.'
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                email: {
                    type: 'string',
                    example: 'teacher1@school.edu',
                    description: 'User email address'
                },
                password: {
                    type: 'string',
                    example: '123456',
                    description: 'User password'
                }
            }
        }
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Login successful',
        schema: {
            type: 'object',
            properties: {
                accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                user: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'uuid-here' },
                        email: { type: 'string', example: 'teacher1@school.edu' },
                        roles: { type: 'array', items: { type: 'string' }, example: ['teacher'] }
                    }
                }
            }
        }
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Invalid credentials'
    })
    async login(@Request() req) {
        return this.authService.login(req.user);
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ 
        summary: 'Get current user profile',
        description: 'Returns the authenticated user profile information'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Profile retrieved successfully'
    })
    @ApiResponse({ 
        status: 401, 
        description: 'Unauthorized - Invalid or missing token'
    })
    async getProfile(@Request() req) {
        return this.authService.getUserProfile(req.user.userId);
    }
}

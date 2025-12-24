import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService
    ) { }

    async validateUser(username: string, pass: string): Promise<any> {
        console.log('AuthService.validateUser called with:', { username, pass });
        const user = await this.usersService.findByUsername(username);
        console.log('AuthService.validateUser: Found user:', user ? { ...user, passwordHash: 'HIDDEN' } : 'null');
        if (user && await bcrypt.compare(pass, user.passwordHash)) {
            console.log('AuthService.validateUser: Password match');
            const { passwordHash, ...result } = user;
            return result;
        }
        console.log('AuthService.validateUser: Password mismatch or user not found');
        return null;
    }

    async login(user: any) {
        // Update last login
        await this.usersService.update(user.id, { lastLogin: new Date() });

        const payload = { nationalCode: user.nationalCode, sub: user.id, roles: user.roles };
        return {
            access_token: this.jwtService.sign(payload),
            user,
        };
    }

    async getUserProfile(userId: string) {
        return this.usersService.findOneById(userId);
    }
}

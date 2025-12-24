import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(req: any): Promise<{
        access_token: string;
        user: any;
    }>;
    getProfile(req: any): Promise<import("../users/entities/user.entity").User | null>;
}

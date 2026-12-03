// src/services/authService.ts
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { UnauthorizedError } from '../utils/errors';
import { config } from '../config/env';
import { createLogger } from '../utils/logger';

const logger = createLogger('AuthService');
const userRepository = AppDataSource.getRepository(User);

// Login input
interface LoginInput {
    email: string;
    password: string;
}

// JWT payload
interface TokenPayLoad {
    userId: number;
    email: string;
}

// Authentication response
interface AuthResponse {
    token: string;
    user: {
        id: number;
        email: string;
        name: string;
    };
}

export class AuthService {
    // Login user and gerate JWT token 

    static async login(input: LoginInput): Promise<AuthResponse>
    {
        const { email, password } = input;
        
        // 1. Find user by email (include password for comparison)
        const user = await userRepository.findOne({
            where: { email },
            select: {
                id: true, 
                email: true,
                name: true, 
                password: true, 
                isActive: true,
                isVerified: true
            }
        });

        if (!user) {
            logger.warn('Login attempt with no-existent email', { email });
            throw new UnauthorizedError('Invalid email or password');
        }

        // Check if email is verified
        if (!user.isVerified) {
            logger.warn('Login attempt for unverified account', { email });
            throw new UnauthorizedError(
                'Please verify your email address before logging in Check your inbox for the verification link'
            );
        }

        // 2. Check if user is active
        if (!user.isActive) {
            logger.warn('Login attempt for inactive account', { email });
            throw new UnauthorizedError('Account is deactivated');
        }

        // 3. Compare password with bcrypt
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            logger.warn('Login attempt with wrong password', { email });
            throw new UnauthorizedError('Invalid email or password');
        }

        // 4. Generate JWT token
        const tokenPayload: TokenPayLoad = {
            userId: user.id,
            email: user.email,
        };

        const token = jwt.sign(tokenPayload, config.jwt.secret, {
            expiresIn: config.jwt.expiresIn,
        });

        logger.info('User logged in successfully', { userId: user.id, email });

        // 5. Return token and user data (without password)
        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        };
    }

    // Verify JWT token and return decoded payload

    static async verifyToken(token: string): Promise<TokenPayLoad> {
        try {
            const decoded = jwt.verify(
                token, 
                config.jwt.secret
            );

            if (
                typeof decoded === 'string' || 
                typeof decoded.userId !== 'number' ||
                typeof decoded.email !== 'string'
            ) {
                throw new UnauthorizedError('Invalid token payload');
            }

            return {
                userId: decoded.userId,
                email: decoded.email
            }
           
        } catch (error: unknown) {
            if (error instanceof jwt.TokenExpiredError) {
                throw new UnauthorizedError('Token has epired');
            }
            if (error instanceof jwt.JsonWebTokenError) {
                throw new UnauthorizedError('Invalid token');
            }

            if (error instanceof UnauthorizedError){
                throw error;
            }

            throw new UnauthorizedError('Authentication failed');
        }
    }

    // Get user from token (useful for getting full user data)

    static async getUserFromToken(token: string): Promise<User> {
        const decoded = await this.verifyToken(token);

        const user = await userRepository.findOne({
            where: { id: decoded.userId },
            select: {
                id: true, 
                email: true, 
                name: true, 
                isActive: true
               
            }
        });

        if (!user) {
            throw new UnauthorizedError('User not found');
        }
        
        if (!user.isActive) {
            throw new UnauthorizedError('Account is deactivated');
        }

        return user;
    }
} 
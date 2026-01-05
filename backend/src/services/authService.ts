import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, UserRole } from '@prisma/client';
import { config } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

const prisma = new PrismaClient();

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  baseId?: string;
}

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    role: UserRole;
    baseId?: string;
  };
}

export class AuthService {
  private readonly HASH_ROUNDS = 12;

  async register(payload: RegisterPayload): Promise<AuthToken> {
    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: payload.username },
          { email: payload.email },
        ],
      },
    });

    if (existingUser) {
      throw new AppError('User with this username or email already exists', 400);
    }

    // Hash password
    const passwordHash = await bcryptjs.hash(payload.password, this.HASH_ROUNDS);

    // Create user
    const user = await prisma.user.create({
      data: {
        username: payload.username,
        email: payload.email,
        passwordHash,
        role: payload.role,
        baseId: payload.baseId,
        isActive: true,
      },
    });

    logger.info(`User registered: ${user.id}`);

    return this.generateTokens(user);
  }

  async login(payload: LoginPayload): Promise<AuthToken> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { username: payload.username },
    });

    if (!user) {
      throw new AppError('Invalid username or password', 401);
    }

    if (!user.isActive) {
      throw new AppError('User account is inactive', 401);
    }

    // Verify password
    const isPasswordValid = await bcryptjs.compare(
      payload.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      throw new AppError('Invalid username or password', 401);
    }

    logger.info(`User logged in: ${user.id}`);

    return this.generateTokens(user);
  }

  private generateTokens(user: any): AuthToken {
    const accessTokenPayload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      baseId: user.baseId,
    };

    const accessToken = jwt.sign(accessTokenPayload, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRY,
      algorithm: 'HS256',
    });

    const refreshToken = jwt.sign(
      { userId: user.id },
      config.JWT_REFRESH_SECRET,
      {
        expiresIn: config.JWT_REFRESH_EXPIRY,
        algorithm: 'HS256',
      }
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        baseId: user.baseId,
      },
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const decoded = jwt.verify(
        refreshToken,
        config.JWT_REFRESH_SECRET
      ) as any;

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || !user.isActive) {
        throw new AppError('User not found or inactive', 401);
      }

      const accessToken = jwt.sign(
        {
          userId: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          baseId: user.baseId,
        },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRY }
      );

      return { accessToken };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }
}

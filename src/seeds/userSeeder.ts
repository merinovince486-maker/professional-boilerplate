// src/seeds/userSeeder.ts
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import bcrypt from 'bcrypt';
import { createLogger } from '../utils/logger';

const logger = createLogger('Seeder');

export const seedUsers = async () => {
    const userRepository = 
    AppDataSource.getRepository(User);

    const users = [
        {
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'Admin123!',
            isActive: true,
        },
        {
            name: 'Test User',
            email: 'test@example.com',
            password: 'Test123',
            isActive: true,
        },
    ];

    for (const userData of users) {
        const existing = await userRepository.findOne({
            where: { email: userData.email }
        });

        if (!existing) {
           
           const hashedPassword = await bcrypt.hash(userData.password, 10);

           await userRepository.save({
              ...userData,
              password: hashedPassword,
           });

           logger.info(`User seeded: ${userData.email}`);
        } else {
            logger.info(`User already exists: ${userData.email}`);
        }
    }
};
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../../entities/user.entity';

export interface CreateUserDto {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
}

export interface UpdateUserDto {
    fullName?: string;
    role?: UserRole;
    password?: string;
}

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async create(dto: CreateUserDto): Promise<User> {
        const existing = await this.userRepository.findOne({ where: { email: dto.email } });
        if (existing) {
            throw new ConflictException('Email already exists');
        }

        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = this.userRepository.create({
            email: dto.email,
            passwordHash,
            fullName: dto.fullName,
            role: dto.role,
        });

        return this.userRepository.save(user);
    }

    async findAll(): Promise<Omit<User, 'passwordHash'>[]> {
        const users = await this.userRepository.find({
            order: { createdAt: 'DESC' },
        });
        return users.map(({ passwordHash, ...user }) => user as Omit<User, 'passwordHash'>);
    }

    async findById(id: string): Promise<User> {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }
        return user;
    }

    async update(id: string, dto: UpdateUserDto): Promise<User> {
        const user = await this.findById(id);

        if (dto.fullName) user.fullName = dto.fullName;
        if (dto.role) user.role = dto.role;
        if (dto.password) {
            user.passwordHash = await bcrypt.hash(dto.password, 10);
        }

        return this.userRepository.save(user);
    }

    async delete(id: string): Promise<void> {
        await this.findById(id);
        await this.userRepository.delete(id);
    }

    // Get users for assignment dropdown
    async findAgentsAndAdmins() {
        const users = await this.userRepository.find({
            where: [{ role: UserRole.Admin }, { role: UserRole.Agent }],
            order: { fullName: 'ASC' },
        });
        return users.map((u) => ({ id: u.id, fullName: u.fullName, email: u.email, role: u.role }));
    }
}

import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService, CreateUserDto, UpdateUserDto } from './users.service';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../../entities/user.entity';

@Controller('users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get()
    @Roles(UserRole.Admin)
    async findAll() {
        return this.usersService.findAll();
    }

    @Get('assignees')
    @Roles(UserRole.Admin, UserRole.Agent)
    async findAssignees() {
        return this.usersService.findAgentsAndAdmins();
    }

    @Get(':id')
    @Roles(UserRole.Admin)
    async findById(@Param('id') id: string) {
        const user = await this.usersService.findById(id);
        const { passwordHash, ...result } = user;
        return result;
    }

    @Post()
    @Roles(UserRole.Admin)
    async create(@Body() dto: CreateUserDto) {
        const user = await this.usersService.create(dto);
        const { passwordHash, ...result } = user;
        return result;
    }

    @Put(':id')
    @Roles(UserRole.Admin)
    async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
        const user = await this.usersService.update(id, dto);
        const { passwordHash, ...result } = user;
        return result;
    }

    @Delete(':id')
    @Roles(UserRole.Admin)
    @HttpCode(HttpStatus.NO_CONTENT)
    async delete(@Param('id') id: string) {
        await this.usersService.delete(id);
    }
}

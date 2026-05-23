import { ConflictException, Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { UserEntity } from './user.entity';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  findById(id: string) {
    return this.usersRepository.findById(id);
  }

  async create(user: Pick<UserEntity, 'name' | 'email' | 'password'>) {
    const existing = await this.findByEmail(user.email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }
    return this.usersRepository.create(user);
  }
}

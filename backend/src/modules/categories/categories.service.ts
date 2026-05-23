import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoriesRepository } from './categories.repository';

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  async findAll(user: CurrentUser) {
    return (await this.categoriesRepository.findAll()).filter((category) => category.user_id === user.id);
  }

  create(user: CurrentUser, dto: CreateCategoryDto) {
    return this.categoriesRepository.create({ user_id: user.id, ...dto });
  }

  async update(user: CurrentUser, id: string, dto: UpdateCategoryDto) {
    await this.assertOwner(user, id);
    return this.categoriesRepository.update(id, { ...dto });
  }

  async remove(user: CurrentUser, id: string) {
    await this.assertOwner(user, id);
    return this.categoriesRepository.delete(id);
  }

  private async assertOwner(user: CurrentUser, id: string) {
    const category = await this.categoriesRepository.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    if (category.user_id !== user.id) {
      throw new ForbiddenException('You cannot access this category');
    }
    return category;
  }
}

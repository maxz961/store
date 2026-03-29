import { Injectable, NotFoundException, ConflictException } from "@nestjs/common";
import { db } from "@store/shared";
import { CreateTagDto } from "./dto/create-tag.dto";
import { UpdateTagDto } from "./dto/update-tag.dto";

@Injectable()
export class TagsService {
  async findAll() {
    return db.tag.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });
  }

  async findBySlug(slug: string) {
    const tag = await db.tag.findUnique({ where: { slug } });
    if (!tag) throw new NotFoundException(`Tag "${slug}" not found`);
    return tag;
  }

  async create(data: CreateTagDto) {
    const [existingSlug, existingName] = await Promise.all([
      db.tag.findFirst({ where: { slug: data.slug } }),
      db.tag.findFirst({ where: { name: data.name } }),
    ]);
    if (existingSlug) throw new ConflictException('Slug is already taken, choose another');
    if (existingName) throw new ConflictException('Name is already taken, choose another');
    return db.tag.create({ data });
  }

  async update(id: string, data: UpdateTagDto) {
    const tag = await db.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException(`Tag ${id} not found`);

    if (data.slug) {
      const existingSlug = await db.tag.findFirst({ where: { slug: data.slug, NOT: { id } } });
      if (existingSlug) throw new ConflictException('Slug is already taken, choose another');
    }
    if (data.name) {
      const existingName = await db.tag.findFirst({ where: { name: data.name, NOT: { id } } });
      if (existingName) throw new ConflictException('Name is already taken, choose another');
    }

    return db.tag.update({ where: { id }, data });
  }

  async remove(id: string) {
    const tag = await db.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException(`Tag ${id} not found`);
    return db.tag.delete({ where: { id } });
  }
}

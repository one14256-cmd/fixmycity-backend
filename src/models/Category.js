const prisma = require('../config/database');

class Category {
  static async findAll() {
    return await prisma.category.findMany({ orderBy: { name: 'asc' } });
  }

  static async findById(id) {
    return await prisma.category.findUnique({ where: { id: Number(id) } });
  }

  static async create(name) {
    return await prisma.category.create({ data: { name } });
  }

  static async update(id, name) {
    return await prisma.category.update({ where: { id: Number(id) }, data: { name } });
  }

  static async delete(id) {
    await prisma.category.delete({ where: { id: Number(id) } });
  }
}

module.exports = Category;
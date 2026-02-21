import prisma from '../models/prisma';

export class LineOfServiceService {
  async getAllLinesOfService() {
    return await prisma.lineOfService.findMany({
      orderBy: { name: 'asc' },
    });
  }
}

import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { DRIZZLE } from '../../database/database.provider.js';
import * as schema from '../../database/schema/schema.js'
import { of } from 'rxjs';
import { defaultBrowserPort } from 'vitest/config';

const testDatabaseURL = process.env.DATABASE_URL_TEST;

describe('UsersService', () => {

  let service: UsersService;
  const mockDb = {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn()
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, {
        provide: DRIZZLE,
        useValue: mockDb,
      }],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

});

import postgres from 'postgres';
import {DrizzleDB} from '../../database/database.type.js'
import * as schema from '../../database/schema/schema.js'
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { DRIZZLE } from '../../database/database.provider.js';
import { drizzle } from 'drizzle-orm/postgres-js';
import { faker } from '@faker-js/faker';
import { sql } from 'drizzle-orm';

const UUID_V7_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function makeUUIDv7(seq:number):string{
    const hexSeq = seq.toString(16).padStart(12, '0');
    return `0193a8f2-7c4b-7e10-8000-${hexSeq}`; // Example
}

describe('UserServices Integrate Test', () => {
    let client: ReturnType<typeof postgres>;
    let db:DrizzleDB;
    let service:UsersService;

    beforeAll(async () => {
        const connection = process.env.DATABASE_URL_TEST;
        if(!connection){
            throw new Error('Missing DATABASE_URL_TEST');
        }

        client = postgres(connection, {max: 1}); // Test CRUD first
        db = drizzle(client, {schema, casing: 'snake_case'});

        const moduleRef = await Test.createTestingModule({
            providers: [UsersService,
                {
                    provide: DRIZZLE,
                    useValue: db
                }
            ]
        }).compile();

        service = moduleRef.get(UsersService);
    });

    beforeEach(async () => {

        await db.execute(sql`TRUNCATE TABLE "users", "roles" RESTART IDENTITY`)

        const insertedRow = await db.insert(schema.roles).values([
                {name: 'admin'},
                {name: 'manager'}
            ]).returning();
        // console.log('Inserted roles:', insertedRow);
    });

    afterAll(async () => {
        await client.end();
    });

    describe('findAll()', () => {
        it('should return all users from findAll()', async () =>{
            await db.insert(schema.users).values([
                {
                    id: makeUUIDv7(1),
                    email: 'abc@gmail.com',
                    passwordHash: '9XN_0iqL2DxdI52'
                },
                {
                    id: makeUUIDv7(2),
                    email: 'aaaaabbbb@example.com',
                    passwordHash: '68zPUwlKypuvMAr'
                }
            ]);

            const rows = await service.findAll();

            expect(rows).toHaveLength(2);
            expect(rows).toEqual(expect.arrayContaining([
                expect.objectContaining({id: makeUUIDv7(1), roleID:1, email:'abc@gmail.com',passwordHash:'9XN_0iqL2DxdI52'}),
                expect.objectContaining({id: makeUUIDv7(2), roleID:1, email:'aaaaabbbb@example.com',passwordHash:'68zPUwlKypuvMAr'}),
            ]));
        });

        it('should return 5 limit rows', async () => {

            const seeds = Array.from({length:5}, (_, i) => ({
                id: makeUUIDv7(i+55),
                email: `user-${i+1}@example.com`,
                passwordHash: faker.internet.password()
            }));

            await db.insert(schema.users).values(seeds);

            const rows = await service.findAll();
            expect(rows).toHaveLength(5);
        });
    });
})
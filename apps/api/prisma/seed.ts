import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
    adapter,
});

const colors = [
    { name: 'Vermelho', hex: '#FF0000' },
    { name: 'Laranja', hex: '#FFA500' },
    { name: 'Amarelo', hex: '#FFFF00' },
    { name: 'Verde', hex: '#008000' },
    { name: 'Azul', hex: '#0000FF' },
    { name: 'Anil', hex: '#4B0082' },
    { name: 'Violeta', hex: '#8F00FF' },
];

async function main() {
    for (const color of colors) {
        await prisma.color.upsert({
            where: {
                name: color.name,
            },
            update: {
                hex: color.hex,
                active: true,
            },
            create: {
                name: color.name,
                hex: color.hex,
            },
        });
    }
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (error) => {
        console.error(error);
        await prisma.$disconnect();
        process.exit(1);
    });
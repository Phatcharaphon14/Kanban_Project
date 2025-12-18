import { defineConfig } from "prisma/config";

export default defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
    },
    datasource: {
        url: process.env.DATABASE_URL ?? "postgresql://kanban:kanban@localhost:5432/kanban_db",
    },
});

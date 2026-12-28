import type { MigrationInterface, QueryRunner } from "typeorm";

export class TituloUnicoPorCategoria1798403678139 implements MigrationInterface {
    name = 'TituloUnicoPorCategoria1798403678139'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tarefas" DROP CONSTRAINT "UQ_5c32d927b3468b20fc7cf14b9ee"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_tarefas_titulo_sem_categoria" ON "tarefas"  ("titulo") WHERE "categoria_id" IS NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_tarefas_titulo_categoria" ON "tarefas"  ("titulo", "categoria_id") WHERE "categoria_id" IS NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."UQ_tarefas_titulo_categoria"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_tarefas_titulo_sem_categoria"`);
        await queryRunner.query(`ALTER TABLE "tarefas" ADD CONSTRAINT "UQ_5c32d927b3468b20fc7cf14b9ee" UNIQUE ("titulo")`);
    }

}

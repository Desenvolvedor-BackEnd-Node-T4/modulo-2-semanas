import type { MigrationInterface, QueryRunner } from "typeorm";

export class AdicionarUniqueTitulo1796942194831 implements MigrationInterface {
    name = 'AdicionarUniqueTitulo1796942194831'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tarefas" ADD CONSTRAINT "UQ_5c32d927b3468b20fc7cf14b9ee" UNIQUE ("titulo")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tarefas" DROP CONSTRAINT "UQ_5c32d927b3468b20fc7cf14b9ee"`);
    }

}

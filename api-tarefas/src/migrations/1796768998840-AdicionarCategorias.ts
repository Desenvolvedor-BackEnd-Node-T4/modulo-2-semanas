import type { MigrationInterface, QueryRunner } from "typeorm";

export class AdicionarCategorias1796768998840 implements MigrationInterface {
    name = 'AdicionarCategorias1796768998840'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "categorias" ("id" SERIAL NOT NULL, "nome" character varying(50) NOT NULL, CONSTRAINT "UQ_de8a2d8979f7820616e31dc1e15" UNIQUE ("nome"), CONSTRAINT "PK_3886a26251605c571c6b4f861fe" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "tarefas" ADD "categoria_id" integer`);
        await queryRunner.query(`ALTER TABLE "tarefas" ADD CONSTRAINT "FK_9e6ea651227e72302d6a68c53f3" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tarefas" DROP CONSTRAINT "FK_9e6ea651227e72302d6a68c53f3"`);
        await queryRunner.query(`ALTER TABLE "tarefas" DROP COLUMN "categoria_id"`);
        await queryRunner.query(`DROP TABLE "categorias"`);
    }

}

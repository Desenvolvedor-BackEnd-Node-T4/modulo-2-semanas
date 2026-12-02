import type { MigrationInterface, QueryRunner } from "typeorm";

export class CriarTarefas1796170999790 implements MigrationInterface {
    name = 'CriarTarefas1796170999790'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "tarefas" ("id" SERIAL NOT NULL, "titulo" character varying(120) NOT NULL, "concluida" boolean NOT NULL DEFAULT false, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_2f57a4443470e61ac5de297e30a" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "tarefas"`);
    }

}

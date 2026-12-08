import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Tarefa } from "./Tarefa.js";

@Entity('categorias')
export class Categoria{

    @PrimaryGeneratedColumn()
    id!: number

    @Column({ type: 'varchar', length: 50, unique: true })
    nome!: string

    @OneToMany(() => Tarefa, (t) => t.categoria)
    tarefas!: Relation<Tarefa[]>
}
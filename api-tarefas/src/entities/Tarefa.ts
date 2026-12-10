import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Categoria } from "./Categoria.js";

@Entity('tarefas')
export class Tarefa{
    @PrimaryGeneratedColumn()
    id!: number
    
    @Column({ type: 'varchar', length: 120, unique: true})
    titulo!: string

    @Column({ type: 'boolean', default: false })
    concluida!: boolean

    @CreateDateColumn({ name: 'criado_em' })
    criadoEm!: Date

    @ManyToOne(() => Categoria, (c) => c.tarefas, {
        nullable: true,
        onDelete: 'SET NULL'
    })
    @JoinColumn({ name: 'categoria_id'})
    categoria!: Relation<Categoria> | null
}
import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Categoria } from "./Categoria.js";

@Entity('tarefas')
@Index('UQ_tarefas_titulo_categoria', ['titulo', 'categoria'], {
    unique: true,
    where: '"categoria_id" IS NOT NULL'
})
@Index('UQ_tarefas_titulo_sem_categoria', ['titulo'], {
    unique: true,
    where: '"categoria_id" IS NULL'
})
export class Tarefa{
    @PrimaryGeneratedColumn()
    id!: number
    
    @Column({ type: 'varchar', length: 120 })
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
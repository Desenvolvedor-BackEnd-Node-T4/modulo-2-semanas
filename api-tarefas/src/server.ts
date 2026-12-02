import app from './app.js'
import { AppDataSource } from './data-source.js'

const PORT = Number(process.env.PORT ?? 3000)

await AppDataSource.initialize().then(() => {
    app.listen(PORT, () => {
        console.log(`API na porta ${PORT}`)
    })
}).catch((error) => {
    console.error('Erro ao conectar com o banco de dados', error)
})




import express from 'express'
import cors from 'cors'
import carrosRoutes from './router/carros'

const app = express()
const PORT = process.env.PORT || 3000;

app.use(cors())
app.use(express.json())

app.use('/api', carrosRoutes);

app.get('/health', (req, res) => {
    res.json({ 
        status: '✅ API funcionando!',
        timestamp: new Date().toISOString()
    });
});

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.message);
  res.status(500).json({ message: "Erro interno" });
});


app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🔍 API Carros: http://localhost:${PORT}/api/carros`);
});
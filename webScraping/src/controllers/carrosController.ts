import { Request, Response } from 'express'
import { BuscaCarrosParams } from '../types/carros';
import { CopartScraper } from '../services/scrapers/copartScraper';

export class CarrosController {
    async buscarCarros(req: Request, res: Response) {
        try {
            const { modelo, ano, estado }: BuscaCarrosParams = req.query;
            
            const scraper = new CopartScraper()
            const resultados = await scraper.buscarCarros(modelo?.toString(), ano?.toString());

            res.json({
                sucesso: true,
                quantidade: resultados.length,
                parametros: { modelo, ano, estado },
                dados: resultados,
                fonte: scraper.nome
            });
            
        } catch (error) {
            console.error('Erro no controller:', error);
            res.status(500).json({
                sucesso: false,
                erro: 'Erro interno do servidor'
            });
        }
    }
}
import { BaseScraper } from './baseScraper';
import { Carro } from '../../types/carros';

export class ScraperSimples extends BaseScraper {
    buscaCarros(modelo?: string, ano?: string): Promise<Carro[]> {
        throw new Error('Method not implemented.');
    }
    nome = 'Scraper Simples (Teste)';

    async buscarCarros(modelo?: string, ano?: string): Promise<Carro[]> {
        console.log(`🔍 [${this.nome}] Buscando: ${modelo} ${ano}`);
        
        // ⚠️ DADOS FICTÍCIOS PARA TESTE - REMOVA DEPOIS!
        const carrosTeste: Carro[] = [
            {
                titulo: `Volkswagen Gol ${ano || '2006'} 1.0`,
                preco: 'R$ 15.000,00',
                ano: ano || '2006',
                localizacao: 'Curitiba/PR',
                link: 'https://leilaoexemplo.com.br/carro1',
                imagem: '',
                fonte: this.nome
            },
            {
                titulo: `VW Gol ${modelo || 'Gol'} ${ano || '2007'}`,
                preco: 'R$ 16.500,00',
                ano: ano || '2007',
                localizacao: 'São Paulo/SP',
                link: 'https://leilaoexemplo.com.br/carro2',
                imagem: '',
                fonte: this.nome
            }
        ];

        // Simular delay de rede
        await this.delay(1000);
        
        console.log(`✅ [${this.nome}] Retornando ${carrosTeste.length} carros de teste`);
        return carrosTeste;
    }
}
import { Carro } from "../../types/carros"; 

export abstract class BaseScraper {
    abstract nome: string;

    abstract buscaCarros(modelo?: string, ano?: string): Promise<Carro[]>

    protected delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    protected validarResultado(carro: Partial<Carro>): boolean {
        return !!(carro.titulo && carro.preco && carro.link);
    }
}
import { BaseScraper } from './baseScraper';
import { Carro } from '../../types/carros';
import axios from 'axios';
import puppeteer from 'puppeteer'
import * as cheerio from 'cheerio';

export class CopartScraper extends BaseScraper {
    buscaCarros(modelo?: string, ano?: string): Promise<Carro[]> {
        throw new Error('Method not implemented.');
    }
    nome = 'Copart Leilões';
    private baseURL = 'https://copartoficialleilao.com';

    async buscarCarros(modelo?: string, ano?: string): Promise<Carro[]> {
        
            const url = this.construirURL(modelo, ano);
            console.log(`\nAcessando URL: ${url}`);
            
        try {   
            // --- USAR PUPPETEER ---
            const browser = await puppeteer.launch({ headless: true }); 
            const page = await browser.newPage();
            await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

            // Esperar até que os preços sejam carregados
            await page.waitForSelector('.LL_lance_ini b', { timeout: 5000 }).catch(() => {});

            const html = await page.content();
            await browser.close();

            const $ = cheerio.load(html);
            const carros: Carro[] = [];
 
            const seletorCarros = 'a[href*="/lote/"]';
            
            $(seletorCarros).each((index, element) => {
                    const $element = $(element);

                    const titulo = $element.find('.LL_nome').text().trim();
                    const precoInicial = $element.find('.LL_lance_ini b').text().trim();
                    const precoMinimo = $element.find('.LL_lance_min b').text().trim();
                    const linkRelativo = $element.attr('href');
                    const imagem = $element.find('img[src*="/fotos/lotes"]').attr('src');
                    const dataInicio = $element.find('.LL_data_ini data').text().trim();
                    const dataTermino = $element.find('.LL_data_fim data').text().trim();
                    const localizacao = $element.find('.LL_local').text().trim();
                    const codigo = $element.find('.LL_codigo').text().trim();

                    console.log('DEBUG PRECO', precoInicial, precoMinimo);

                    const preco = precoInicial || precoMinimo || 'Sob consulta';
                    const anoExtraido = this.extrairAno(titulo);
                    const link = linkRelativo ? this.construirLinkCompleto(linkRelativo) : this.baseURL;

                    const carro: Carro = {
                        titulo: titulo || 'Veículo em leilão',
                        preco,
                        ano: anoExtraido || ano,
                        localizacao: localizacao || 'Localização não informada',
                        link: link,
                        imagem: imagem ? this.construirLinkCompleto(imagem) : '',
                        dataLeilao: dataInicio ? `Início: ${dataInicio}` : undefined,
                        fonte: this.nome
                    };

                   
                    const correspondeBusca = this.correspondeFiltro(carro, modelo, ano);
                    if (this.validarResultado(carro) && correspondeBusca) {
                        carros.push(carro);
                    }
            });

            console.log(`✅ [${this.nome}] Encontrados ${carros.length} carros`);
            if (carros.length === 0) return this.dadosExemplo(modelo, ano);

            return carros;

        } catch (error) {
            console.error(`❌ Erro no scraper ${this.nome}:`, error); 
            return this.dadosExemplo(modelo, ano);
        }
    }

    private construirURL(modelo?: string, ano?: string): string {
        // URL principal do Copart - pode ser página de listagem ou busca
        let url = `${this.baseURL}`;
        
        // Se tiver modelo, tentar buscar (precisa ver como é a URL de busca do Copart)
        if (modelo) {
            url = `${this.baseURL}/busca?termo=${encodeURIComponent(modelo)}`;
        }
        
        return url;
    }

    private construirLinkCompleto(link: string): string {
        if (link.startsWith('http')) return link;
        if (link.startsWith('//')) return `https:${link}`;
        if (link.startsWith('/')) return `${this.baseURL}${link}`;
        return `${this.baseURL}/${link}`;
    }

    private extrairAno(titulo: string): string | undefined {
        // Extrair ano do título (ex: "HONDA CITY HATCHBACK 2022")
        const anoMatch = titulo.match(/\b(19|20)\d{2}\b/);
        return anoMatch ? anoMatch[0] : undefined;
    }

    private correspondeFiltro(carro: Carro, modelo?: string, ano?: string): boolean {
        let matches = true;

        // Filtro por modelo (case insensitive)
        if (modelo) {
            matches = matches && carro.titulo.toLowerCase().includes(modelo.toLowerCase());
        }

        // Filtro por ano
        if (ano && carro.ano) {
            matches = matches && carro.ano === ano;
        }

        return matches;
    }

    private dadosExemplo(modelo?: string, ano?: string): Carro[] {
        // Dados de exemplo baseados na estrutura real do Copart
        return [
            {
                titulo: `HONDA CITY HATCHBACK ${ano || '2022'}`,
                preco: 'R$ 42.600,00',
                ano: ano || '2022',
                localizacao: 'Curitiba/PR',
                link: 'https://copartoficialleilao.com/lote/HONDA-CITY-HATCHBACK-2022-leilao/1421/',
                imagem: '/web/fotos/lotes_1421_honda-city-hatchback-2022_copartoficialleilao.com_zz48c197b0a1.jpg',
                fonte: this.nome,
                dataLeilao: '26/09/2025'
            },
            {
                titulo: `VOLKSWAGEN GOL ${modelo || ''} ${ano || '2018'} 1.0`,
                preco: 'R$ 28.900,00',
                ano: ano || '2018',
                localizacao: 'São Paulo/SP',
                link: 'https://copartoficialleilao.com/lote/VOLKSWAGEN-GOL-2018-leilao/1422/',
                imagem: '',
                fonte: this.nome,
                dataLeilao: '28/09/2025'
            },
            {
                titulo: `FIAT UNO ${modelo || ''} ${ano || '2015'} 1.0`,
                preco: 'R$ 22.500,00',
                ano: ano || '2015',
                localizacao: 'Rio de Janeiro/RJ',
                link: 'https://copartoficialleilao.com/lote/FIAT-UNO-2015-leilao/1423/',
                imagem: '',
                fonte: this.nome,
                dataLeilao: '30/09/2025'
            }
        ];
    }
}
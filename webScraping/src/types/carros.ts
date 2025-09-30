export interface Carro {
    titulo: string;
    preco: string;
    ano?: string;
    localizacao?: string;
    link: string;
    imagem?: string;
    dataLeilao?: string;
    fonte: string;
}

export interface BuscaCarrosParams {
    modelo?: string;
    ano?: string;
    estado?: string;
}
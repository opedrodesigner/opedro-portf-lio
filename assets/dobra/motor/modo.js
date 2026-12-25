// A mesma base serve a duas versões. ATELIE liga a que vai no arquivo da Dobra para o Claude de cada pessoa: só mapas, sem conta, jogadores nem personagens.
// ferramentas/gera-skill.mjs troca o valor ao montar o arquivo.
export const ATELIE = false, VERSAO = 4;
// Quantos mapas e andares cabem: numa mesa do site, ou em todo o ateliê.
export const LIMITE = ATELIE ? 300 : 60;

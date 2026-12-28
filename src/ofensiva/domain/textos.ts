const NUMERO = new Intl.NumberFormat('pt-BR')

/** "1 dia", "2 dias". */
export const contar = (n: number, singular: string, plural: string) => `${NUMERO.format(n)} ${n === 1 ? singular : plural}`

export interface RespostaGenericaPaginada<T> {
    items: T[],
    total: number,
    pagina: number,
    tamanhoPagina: number
}
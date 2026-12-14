/** Error uniforme de acceso a datos, con causa original para diagnóstico. */
export class DataAccessError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "DataAccessError";
  }
}

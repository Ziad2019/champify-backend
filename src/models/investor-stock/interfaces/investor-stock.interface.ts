export type RefType = 'Athlete' | 'SignatureItems';

export interface StockReference {
  refType: RefType;
  refId: string;
  quantity: number;
  belongTo?: string;
}

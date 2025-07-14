export type RefType = 'Athlete' | 'Item';

export interface StockReference {
    refType: RefType;
    refId: string;
    quantity: number;
    belongTo?: string;
}


export enum ServiceType {
  PREVENTIVE = 'Preventiva',
  CORRECTIVE = 'Corretiva',
  PREDICTIVE = 'Preditiva'
}

export enum QuoteStatus {
  PENDING = 'Em análise',
  APPROVED = 'Aprovado',
  REJECTED = 'Reprovado'
}

export interface Client {
  id: string;
  name: string;
  tradingName: string;
  cnpj: string;
  stateRegistration?: string;
  address: string;
  phone: string;
  email: string;
}

export interface Equipment {
  id: string;
  clientId: string;
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  assetNumber?: string;
  manufacturingYear?: string;
  location: string;
  condition: string;
  techNotes?: string;
}

export interface ServiceItem {
  id: string;
  description: string;
  type: ServiceType;
  price: number;
  estimatedTime: string;
}

export interface MaterialItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  partCode?: string;
}

export interface Quote {
  id: string;
  number: number;
  date: string;
  expiryDate: string;
  clientId: string;
  equipmentId: string;
  services: ServiceItem[];
  materials: MaterialItem[];
  discount: number;
  travelFee: number;
  paymentTerms: string;
  notes: string;
  status: QuoteStatus;
}

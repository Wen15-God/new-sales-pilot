export enum AppView {
  ASSISTANT = 'ASSISTANT',
  CALCULATOR = 'CALCULATOR',
  DATABASE = 'DATABASE',
  SETTINGS = 'SETTINGS',
}

export enum AssistantTab {
  REFINE = 'REFINE',
  CRAFT = 'CRAFT',
  SCRATCH = 'SCRATCH',
}

export enum Tone {
  PROFESSIONAL = 'Professional',
  FRIENDLY = 'Friendly',
  PERSUASIVE = 'Persuasive',
  CONCISE = 'Concise',
  EMPATHETIC = 'Empathetic',
}

export enum Region {
  AU = 'Australia',
  SG = 'Singapore',
}

export interface CalculatorInputs {
  costPrice: number;
  weight: number;
  length: number;
  width: number;
  height: number;
  multiplier: number;
}

export interface CalculationResult {
  region: Region;
  finalPrice: number;
  baseSellingPrice: number;
  totalAddOn: number;
  
  // Specific breakdowns
  volumetricWeight?: number;
  chargeableWeight?: number;
  volumeCBM?: number;
  shippingBase?: number;
  costPart?: number;
  shippingPart?: number;
  innerMargin?: number;
  partA?: number;
  partBTotal?: number;
}

export interface AnalysisResult {
  sentiment?: string;
  intel?: string;
}

export interface MessageHistory {
  id: string;
  tab: AssistantTab;
  input: string;
  output: string;
  timestamp: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  status: 'Active' | 'Lead' | 'Inactive';
  lastOrderDate: string;
  region: Region;
  notes?: string;
}
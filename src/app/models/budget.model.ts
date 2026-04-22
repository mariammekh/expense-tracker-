export interface Budget{
    id? : string;
    userId: string;
    category: string;
    monthlyLimit: number;
    month: string;
    spent: number;
    alertsEnabled: boolean;


}
export interface BudgetAlert{
    category: string;
    budgetLimit: number;
    spent: number;
    percentage: number;
    message: string;
}
import type { Product, CustomerHistory } from "@/types";

export const products: Product[] = [
    { id: 'rice-26', name: 'Rice 26kg', price: 1350 },
];

export const customerPurchaseHistory: CustomerHistory = {
    '1234567890': ['Rice 26kg', 'Sugar 1kg'],
    '0987654321': ['Cooking Oil 1L', 'Lentils 1kg', 'Sugar 1kg'],
    '1122334455': ['Rice 26kg', 'Wheat Flour 5kg'],
};

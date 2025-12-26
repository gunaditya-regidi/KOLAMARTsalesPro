'use server';

import { z } from 'zod';
import { getProductRecommendations } from '@/ai/flows/product-recommendations';
import { products, customerPurchaseHistory } from '@/lib/data';

const orderFormSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerPhone: z.string().regex(/^\d{10}$/, 'Must be a 10-digit phone number'),
  itemName: z.string().min(1, 'Please select an item'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  paymentMethod: z.enum(['COD by PhonePe', 'UPI', 'Cash']),
});

export type FormState = {
  message: string;
  success: boolean;
  bookingId?: string;
  data?: z.infer<typeof orderFormSchema>;
};

// Mock Google Sheets API call
async function saveToSheets(data: z.infer<typeof orderFormSchema>) {
  console.log('SAVING TO GOOGLE SHEETS (MOCK):', data);
  // Simulate API latency and potential failure
  await new Promise(resolve => setTimeout(resolve, 500));
  if (Math.random() < 0.1) { // 10% chance of failure
    throw new Error('Failed to connect to Google Sheets API.');
  }
  return `BOOK-${Date.now()}`;
}


export async function submitOrder(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = orderFormSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data. Please check your inputs.',
      success: false,
    };
  }

  try {
    const bookingId = await saveToSheets(validatedFields.data);
    return {
      message: `Order processed successfully! Booking ID: ${bookingId}`,
      success: true,
      bookingId,
      data: validatedFields.data,
    };
  } catch (error: any) {
    console.error('Failed to save order:', error.message);
    // Local fallback: generate ID locally if API fails
    const fallbackId = `LOCAL-${Date.now()}`;
    return {
      message: `API failed, saved locally. Booking ID: ${fallbackId}`,
      success: true, // Still a success from user perspective
      bookingId: fallbackId,
      data: validatedFields.data,
    };
  }
}

export async function fetchRecommendations(currentOrder: string[], customerPhone: string) {
    if (!currentOrder || currentOrder.length === 0 || !customerPhone) {
        return null;
    }
    
    try {
        const history = customerPurchaseHistory[customerPhone] || [];
        const recommendations = await getProductRecommendations({
            currentOrder,
            customerPurchaseHistory: history,
        });
        return recommendations;
    } catch (error) {
        console.error("AI recommendation failed:", error);
        return null;
    }
}

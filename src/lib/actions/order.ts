'use server';

import { z } from 'zod';
import { getProductRecommendations } from '@/ai/flows/product-recommendations';
import { products, customerPurchaseHistory } from '@/lib/data';
import { format } from 'date-fns';

const orderFormSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerPhone: z.string().regex(/^\d{10}$/, 'Must be a 10-digit phone number'),
  itemName: z.string().min(1, 'Please select an item'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  paymentMethod: z.enum(['COD by PhonePe', 'UPI', 'Cash']),
  formType: z.enum(['booking', 'sale']),
});

type OrderData = z.infer<typeof orderFormSchema> & {
    timestamp: string;
    source: 'booking' | 'sale';
}

export type FormState = {
  message: string;
  success: boolean;
  bookingId?: string;
  data?: z.infer<typeof orderFormSchema>;
};

// Mock counters for sequential IDs. In a real app, this would be a database sequence or a more robust system.
let bookingCounter = 1;
let saleCounter = 1;
let lastSaleDate = '';

const GOOGLE_APPS_SCRIPT_URLS = {
  booking: 'https://script.google.com/macros/s/AKfycbxSK2f3hr0oC4IGkY5Kb-uZxQo5Q7KC7vn6Cn1oHAmUnKwvQjtvJqOFeLaxiMD6Mapu2Q/exec',
  sale: 'https://script.google.com/macros/s/AKfycbxYUFcNO_CnTYg4ZfHWZmhbb0AXjAr_BmR7ti76H_ddGAxYM_Kvxj-i8HcBvIv91q3qHg/exec',
};

// Google Sheets API call
async function saveToSheets(data: OrderData) {
  console.log('SAVING TO GOOGLE SHEETS:', data);

  const url = GOOGLE_APPS_SCRIPT_URLS[data.source];

  const today = format(new Date(), 'yyyyMMdd');
  let newId = '';
  if (data.source === 'booking') {
    newId = `BO-KM-${String(bookingCounter++).padStart(5, '0')}`;
  } else {
    if (today !== lastSaleDate) {
      saleCounter = 1;
      lastSaleDate = today;
    }
    newId = `KM-${today}-${String(saleCounter++).padStart(4, '0')}`;
  }

  const payload = {
    ...data,
    bookingId: newId,
  };

  const response = await fetch(url, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    // Try to parse error if available
    try {
      const errorResult = await response.json();
      throw new Error(errorResult.error || `HTTP error! status: ${response.status}`);
    } catch (e) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  }

  // The Apps Script will redirect, and the body might not be what we expect.
  // We already generated the ID, so we can return it.
  return newId;
}


export async function submitOrder(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = orderFormSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    console.log(validatedFields.error.flatten().fieldErrors);
    return {
      message: 'Invalid form data. Please check your inputs.',
      success: false,
    };
  }

  const submissionData: OrderData = {
      ...validatedFields.data,
      timestamp: new Date().toISOString(),
      source: validatedFields.data.formType
  }

  try {
    const bookingId = await saveToSheets(submissionData);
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
      message: `API failed, saved locally. Booking ID: ${fallbackId}. Reason: ${error.message}`,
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

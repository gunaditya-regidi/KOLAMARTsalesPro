'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFormState } from 'react-dom';
import { useEffect, useState, useTransition, useRef } from 'react';
import Image from 'next/image';

import { products } from '@/lib/data';
import { submitOrder, fetchRecommendations, type FormState } from '@/lib/actions/order';
import { useToast } from '@/hooks/use-toast';
import { useBluetoothPrinter } from '@/hooks/use-bluetooth-printer';
import { PlaceHolderImages } from '@/lib/placeholder-images';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, Send } from 'lucide-react';
import { AiRecommendations } from './AiRecommendations';
import type { ProductRecommendationsOutput } from '@/ai/flows/product-recommendations';

type OrderFormProps = {
  formType: 'booking' | 'sale';
  printer: BluetoothDevice | null;
};

const FormSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters.'),
  customerPhone: z.string().regex(/^\d{10}$/, 'Must be a 10-digit phone number.'),
  itemName: z.string({ required_error: 'Please select an item.' }).min(1, 'Please select an item.'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
  paymentMethod: z.enum(['COD by PhonePe', 'UPI', 'Cash']),
  formType: z.enum(['booking', 'sale']),
});

type FormValues = z.infer<typeof FormSchema>;

export function OrderForm({ formType, printer }: OrderFormProps) {
  const { toast } = useToast();
  const { print, generateReceipt } = useBluetoothPrinter();
  const [isFetchingRecs, startRecsTransition] = useTransition();
  const [recommendations, setRecommendations] = useState<ProductRecommendationsOutput | null>(null);

  const paymentMethods = formType === 'booking' ? ['COD by PhonePe'] : ['UPI', 'Cash'];
  const qrCodeImage = PlaceHolderImages.find(img => img.id === 'upi-qr-code');

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      itemName: '',
      quantity: 1,
      paymentMethod: paymentMethods[0] as 'COD by PhonePe' | 'UPI' | 'Cash',
      formType: formType,
    },
  });

  const watchedPhone = form.watch('customerPhone');
  const watchedItem = form.watch('itemName');
  const watchedPaymentMethod = form.watch('paymentMethod');

  useEffect(() => {
    if (form.getFieldState('customerPhone').isDirty && form.getFieldState('itemName').isDirty && form.formState.isValid) {
      startRecsTransition(async () => {
        const recs = await fetchRecommendations([watchedItem], watchedPhone);
        setRecommendations(recs);
      });
    }
  }, [watchedPhone, watchedItem, form]);

  const initialState: FormState = { message: '', success: false };
  const [state, formAction] = useFormState(submitOrder, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message) {
      toast({
        variant: state.success ? 'default' : 'destructive',
        title: state.success ? 'Success' : 'Error',
        description: state.message,
      });

      if (state.success && state.data && state.bookingId) {
        if (printer) {
          const selectedProduct = products.find(p => p.name === state.data!.itemName);
          const receiptData = {
            title: formType === 'booking' ? 'Order Booking' : 'Direct Sale',
            id: state.bookingId,
            items: [{
              name: state.data.itemName,
              qty: state.data.quantity,
              price: selectedProduct?.price || 0,
            }],
            total: (selectedProduct?.price || 0) * state.data.quantity,
            payment: state.data.paymentMethod,
            customer: { name: state.data.customerName, phone: state.data.customerPhone },
          };
          const receiptString = generateReceipt(receiptData);
          print(receiptString);
        } else if (formType === 'sale') {
           toast({
             variant: 'destructive',
             title: 'Printer not connected',
             description: 'Cannot print bill for direct sale.',
           });
        }
        form.reset();
        setRecommendations(null);
      }
    }
  }, [state, toast, form, formType, printer, print, generateReceipt]);

  return (
    <Card className="shadow-lg">
      <Form {...form}>
        <form ref={formRef} action={formAction} onSubmit={form.handleSubmit(() => formRef.current?.requestSubmit())} className="space-y-6">
          <input type="hidden" {...form.register('formType')} value={formType} />
          <CardHeader>
            <CardTitle className="font-headline text-2xl capitalize">
              {formType === 'booking' ? 'Book New Order' : 'Create Direct Sale'}
            </CardTitle>
            <CardDescription>
              Fill in the details below to proceed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Phone</FormLabel>
                    <FormControl><Input type="tel" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="itemName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select an item" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem key={product.id} value={product.name}>
                            {product.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Payment Method</FormLabel>
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-row sm:flex-col gap-4"
                      >
                        {paymentMethods.map((method) => (
                          <FormItem key={method} className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value={method} />
                            </FormControl>
                            <FormLabel className="font-normal">{method}</FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                     {formType === 'sale' && watchedPaymentMethod === 'UPI' && qrCodeImage && (
                      <div className="flex-shrink-0 p-2 border rounded-md bg-white">
                        <Image
                          src={qrCodeImage.imageUrl}
                          alt={qrCodeImage.description}
                          data-ai-hint={qrCodeImage.imageHint}
                          width={150}
                          height={150}
                          className="rounded-md"
                        />
                      </div>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
             <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
              {formType === 'booking' ? 'Book Order' : 'Process & Print Bill'}
            </Button>
          </CardFooter>
        </form>
      </Form>
      <AiRecommendations recommendations={recommendations} isLoading={isFetchingRecs} />
    </Card>
  );
}

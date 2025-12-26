'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrderForm } from './OrderForm';
import { BluetoothManager } from './BluetoothManager';
import { Book, Receipt } from 'lucide-react';

export function Dashboard() {
  const [printer, setPrinter] = useState<BluetoothDevice | null>(null);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <Tabs defaultValue="booking" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-primary/10">
              <TabsTrigger value="booking" className="gap-2">
                <Book /> Order Booking
              </TabsTrigger>
              <TabsTrigger value="sale" className="gap-2">
                <Receipt /> Direct Sale
              </TabsTrigger>
            </TabsList>
            <TabsContent value="booking">
              <OrderForm
                formType="booking"
                printer={printer}
              />
            </TabsContent>
            <TabsContent value="sale">
              <OrderForm
                formType="sale"
                printer={printer}
              />
            </TabsContent>
          </Tabs>
        </div>
        <div className="md:col-span-1">
          <BluetoothManager onDeviceConnected={setPrinter} />
        </div>
      </div>
    </div>
  );
}

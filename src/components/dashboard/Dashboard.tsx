'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrderForm } from './OrderForm';
import { BluetoothManager } from './BluetoothManager';
import { Book, Receipt } from 'lucide-react';

export function Dashboard() {
  const [printer, setPrinter] = useState<BluetoothDevice | null>(null);

  return (
    <div className="max-w-md mx-auto">
      <div className="grid grid-cols-1 gap-6">
        <div>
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
        <div>
          <BluetoothManager onDeviceConnected={setPrinter} />
        </div>
      </div>
    </div>
  );
}

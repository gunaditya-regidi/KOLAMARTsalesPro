'use client';

import { useBluetoothPrinter } from '@/hooks/use-bluetooth-printer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bluetooth, BluetoothConnected, BluetoothOff, Loader2 } from 'lucide-react';
import { useEffect } from 'react';

type BluetoothManagerProps = {
  onDeviceConnected: (device: BluetoothDevice | null) => void;
};

export function BluetoothManager({ onDeviceConnected }: BluetoothManagerProps) {
  const { device, isConnecting, isConnected, connect, disconnect } = useBluetoothPrinter();

  useEffect(() => {
    onDeviceConnected(isConnected ? device : null);
  }, [isConnected, device, onDeviceConnected]);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bluetooth /> Printer Connection
        </CardTitle>
        <CardDescription>
          Connect to a Bluetooth thermal printer.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
        {isConnecting ? (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Searching for devices...</p>
          </>
        ) : isConnected && device ? (
          <>
            <BluetoothConnected className="h-10 w-10 text-green-500" />
            <p className="font-semibold">{device.name}</p>
            <p className="text-sm text-muted-foreground">Connected</p>
            <Button onClick={disconnect} variant="destructive" className="w-full">
              Disconnect
            </Button>
          </>
        ) : (
          <>
            <BluetoothOff className="h-10 w-10 text-destructive" />
            <p className="text-muted-foreground">No printer connected.</p>
            <Button onClick={connect} variant="outline" className="w-full">
              Connect Printer
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

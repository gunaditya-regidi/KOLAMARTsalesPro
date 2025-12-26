'use client';

import { useState, useCallback, useEffect } from 'react';
import { useToast } from './use-toast';

// Simplified ESC/POS command generation
const ESC = '\x1B';
const GS = '\x1D';

const initPrinter = ESC + '@';
const setJustification = (align: 'left' | 'center' | 'right') => {
  const n = align === 'left' ? 0 : align === 'center' ? 1 : 2;
  return ESC + 'a' + String.fromCharCode(n);
};
const setBold = (bold: boolean) => ESC + 'E' + (bold ? '\x01' : '\x00');
const setSize = (size: 'normal' | 'large') => {
  const n = size === 'normal' ? 0 : 0x11; // Double height and width
  return GS + '!' + String.fromCharCode(n);
};
const feedLines = (n: number) => ESC + 'd' + String.fromCharCode(n);
const cutPaper = GS + 'V' + String.fromCharCode(66) + String.fromCharCode(0);

export function useBluetoothPrinter() {
  const [device, setDevice] = useState<BluetoothDevice | null>(null);
  const [server, setServer] = useState<BluetoothRemoteGATTServer | null>(null);
  const [characteristic, setCharacteristic] =
    useState<BluetoothRemoteGATTCharacteristic | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const { toast } = useToast();

  const handleDisconnected = useCallback(() => {
    setIsConnected(false);
    setDevice(null);
    setServer(null);
    setCharacteristic(null);
    toast({
      title: 'Printer Disconnected',
      description: 'The Bluetooth printer has been disconnected.',
    });
  }, [toast]);
  
  useEffect(() => {
    if (device) {
      device.addEventListener('gattserverdisconnected', handleDisconnected);
      return () => {
        device.removeEventListener('gattserverdisconnected', handleDisconnected);
      };
    }
  }, [device, handleDisconnected]);


  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      toast({
        variant: 'destructive',
        title: 'Unsupported Browser',
        description: 'Web Bluetooth API is not available in your browser.',
      });
      return null;
    }
    setIsConnecting(true);
    try {
      const selectedDevice = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }],
      });

      setDevice(selectedDevice);
      toast({ title: 'Device selected', description: selectedDevice.name ?? "Unnamed device" });

      const gattServer = await selectedDevice.gatt?.connect();
      if (!gattServer) throw new Error('Could not connect to GATT server.');
      setServer(gattServer);

      const service = await gattServer.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
      if (!service) throw new Error('Could not find service.');
      
      const writeCharacteristic = await service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
      if (!writeCharacteristic) throw new Error('Could not find characteristic.');

      setCharacteristic(writeCharacteristic);
      setIsConnected(true);
      toast({
        variant: 'default',
        title: 'Printer Connected',
        description: `Successfully connected to ${selectedDevice.name}.`,
      });
      return selectedDevice;
    } catch (error: any) {
      console.error('Bluetooth connection failed:', error);
      toast({
        variant: 'destructive',
        title: 'Connection Failed',
        description: error.message || 'Could not connect to the printer.',
      });
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [toast]);

  const disconnect = useCallback(async () => {
    if (server?.connected) {
      server.disconnect();
      handleDisconnected();
    }
  }, [server, handleDisconnected]);

  const print = useCallback(async (receiptText: string) => {
    if (!characteristic) {
      toast({
        variant: 'destructive',
        title: 'Print Failed',
        description: 'Printer is not connected or ready.',
      });
      return;
    }

    try {
      const encoder = new TextEncoder();
      const encodedText = encoder.encode(receiptText);
      const chunkSize = 20;
      for (let i = 0; i < encodedText.length; i += chunkSize) {
        const chunk = encodedText.slice(i, i + chunkSize);
        await characteristic.writeValueWithoutResponse(chunk);
      }
      toast({ title: 'Printing...', description: 'Sent data to printer.' });
    } catch (error: any) {
      console.error('Printing error:', error);
      toast({
        variant: 'destructive',
        title: 'Print Error',
        description: error.message || 'Failed to send data to the printer.',
      });
    }
  }, [characteristic, toast]);

  const generateReceipt = (data: { title: string; id: string; items: { name: string; qty: number; price: number }[]; total: number; payment: string; customer: { name: string; phone: string } }) => {
    const now = new Date();
    const receipt = [
      initPrinter,
      setJustification('center'),
      setBold(true),
      setSize('large'),
      'Kolamart\n',
      setSize('normal'),
      setBold(false),
      'Sales Receipt\n',
      now.toLocaleDateString() + ' ' + now.toLocaleTimeString() + '\n',
      '--------------------------------\n',
      setJustification('left'),
      `ID: ${data.id}\n`,
      `Customer: ${data.customer.name}\n`,
      `Phone: ${data.customer.phone}\n`,
      '--------------------------------\n',
      'Item            Qty    Price\n',
      '--------------------------------\n',
      ...data.items.map(item => `${item.name.padEnd(15)} ${item.qty.toString().padStart(3)}  ${item.price.toFixed(2).padStart(7)}\n`),
      '--------------------------------\n',
      setJustification('right'),
      setBold(true),
      `Total: ${data.total.toFixed(2)}\n`,
      setBold(false),
      `Payment: ${data.payment}\n\n`,
      setJustification('center'),
      'Thank you for your business!\n\n',
      feedLines(3),
      cutPaper,
    ].join('');
    return receipt;
  };
  

  return { device, isConnecting, isConnected, connect, disconnect, print, generateReceipt };
}

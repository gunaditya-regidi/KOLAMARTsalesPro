# **App Name**: Kolamart Sales Pro

## Core Features:

- Employee Login: Login using Employee ID (SME1 to SME10).
- Order Booking: Input customer name, phone number, item (Rice 26kg), quantity, and payment method (COD by PhonePe). Generates a unique Booking ID.
- Bill Printing: Process direct sales with customer name, phone number, item (Rice 26kg), quantity, and payment method (UPI/Cash). Prints bill receipt via connected Bluetooth thermal printer.
- Thermal Receipt Printing: Print physical receipts via Bluetooth using ESC/POS commands after successful order booking or bill printing.
- Bluetooth Management: Connect, reconnect, and disconnect Bluetooth thermal printer.
- Google Sheets Sync: Submit bookings and sales data to Google Sheets, with local fallback on API failure.
- AI-Powered Product Recommendations: Suggest additional products based on current order and customer purchase history. The AI will use customer purchase history from Google Sheets as a tool when considering its recommendation.

## Style Guidelines:

- Primary color: A muted, earthy green (#8F9779) to reflect nature and reliability.
- Background color: Light, desaturated beige (#F2F1EB) to create a clean and calm environment.
- Accent color: Soft orange (#D99E5B) for interactive elements, buttons and highlights.
- Font pairing: 'Inter' for body text (sans-serif, neutral), and 'Alegreya' (serif, elegant) for headers.
- Simple, clear icons representing order status, payment methods, and inventory items.
- Mobile-first layout, designed to fit on smaller screens, with a clear hierarchy of information and easy-to-reach action buttons.
- Subtle animations and transitions to provide feedback on user actions and guide navigation.
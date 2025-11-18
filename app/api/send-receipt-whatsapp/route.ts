import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber, orderData } = await req.json();

    if (!phoneNumber || !orderData) {
      return NextResponse.json(
        { error: 'Phone number and order data are required' },
        { status: 400 }
      );
    }

    const formattedPhone = phoneNumber.replace(/[^0-9+]/g, '');

    const message = `*NEO MART - Purchase Receipt*

Order Number: ${orderData.orderNumber}
Customer: ${orderData.customerName}
Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}
Payment Method: ${orderData.paymentMethod.toUpperCase()}

*Items Purchased:*
${orderData.cart.map((item: any) => `• ${item.name} × ${item.cartQuantity} - ₹${(item.sellPrice * item.cartQuantity).toFixed(2)}`).join("\n")}

*Total Amount: ₹${orderData.total.toFixed(2)}*

Your payment at NEO MART has been successfully processed.
Thank you for your purchase.

Visit us at Vimannagar, Pune | Open 8 AM to 10 PM`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

    // Also send notification to admin
    const adminPhone = '919356427933';
    const adminMessage = `New Order: ${orderData.orderNumber} from ${orderData.customerName} - ₹${orderData.total.toFixed(2)}`;
    const adminEncodedMessage = encodeURIComponent(adminMessage);
    const adminWhatsappUrl = `https://wa.me/${adminPhone}?text=${adminEncodedMessage}`;

    return NextResponse.json({
      success: true,
      customerUrl: whatsappUrl,
      adminUrl: adminWhatsappUrl,
      message: 'WhatsApp URLs generated. Please open the customer link to send receipt.'
    });
  } catch (error) {
    console.error('Error in WhatsApp endpoint:', error);
    return NextResponse.json(
      { error: 'Failed to generate WhatsApp link' },
      { status: 500 }
    );
  }
}

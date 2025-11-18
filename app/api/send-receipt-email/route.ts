import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, orderData } = await req.json();

    if (!email || !orderData) {
      return NextResponse.json(
        { error: 'Email and order data are required' },
        { status: 400 }
      );
    }

    const brevoApiKey = process.env.BREVO_API_KEY;
    
    if (!brevoApiKey) {
      console.error('[v0] Brevo API key is missing');
      return NextResponse.json(
        { error: 'Brevo API key is not configured. Please add BREVO_API_KEY to environment variables.' },
        { status: 500 }
      );
    }

    const { generateReceiptPDF } = await import('@/lib/generate-receipt-pdf');
    const pdfBuffer = await generateReceiptPDF(orderData);
    const pdfBase64 = Buffer.from(pdfBuffer).toString('base64');

    const emailMessage = `
Your payment at NEO MART has been successfully processed.
Please find your official CartX receipt attached as a PDF.
Thank you for your purchase.

Order Details:
Order Number: ${orderData.orderNumber}
Customer: ${orderData.customerName}
Total Amount: ₹${orderData.total.toFixed(2)}
Payment Method: ${orderData.paymentMethod.toUpperCase()}
Date: ${new Date().toLocaleDateString()}

Items Purchased:
${orderData.cart.map((item: any) => `- ${item.name} × ${item.cartQuantity} = ₹${(item.sellPrice * item.cartQuantity).toFixed(2)}`).join('\n')}

Thank you for shopping with NEO MART!
Visit us at Vimannagar, Pune | Open 8 AM to 10 PM
    `;

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': brevoApiKey,
      },
      body: JSON.stringify({
        sender: { 
          name: 'NEO MART', 
          email: 'thecartx@gmail.com' 
        },
        to: [{ email: email }],
        subject: `NEO MART Receipt - Order ${orderData.orderNumber}`,
        htmlContent: `
          <html>
            <body style="font-family: Arial, sans-serif; background: #f8fafc; padding: 20px;">
              <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
                <h2 style="color: #164e63; text-align: center;">NEO MART Receipt</h2>
                <p style="color: #666;">Your payment at NEO MART has been successfully processed.<br>
                Please find your official CartX receipt attached as a PDF.<br>
                Thank you for your purchase.</p>
                
                <div style="background: #f0f9ff; padding: 20px; border-radius: 10px; margin: 20px 0;">
                  <strong>Order Number:</strong> ${orderData.orderNumber}<br>
                  <strong>Customer:</strong> ${orderData.customerName}<br>
                  <strong>Total Amount:</strong> ₹${orderData.total.toFixed(2)}<br>
                  <strong>Payment Method:</strong> ${orderData.paymentMethod.toUpperCase()}<br>
                </div>

                <h3 style="color: #164e63;">Items Purchased:</h3>
                <ul style="color: #333;">
                  ${orderData.cart.map((item: any) => `<li>${item.name} × ${item.cartQuantity} = ₹${(item.sellPrice * item.cartQuantity).toFixed(2)}</li>`).join('')}
                </ul>

                <div style="border-top: 2px solid #164e63; padding-top: 20px; margin-top: 20px;">
                  <p style="text-align: center; color: #666; font-size: 12px;">
                    Thank you for shopping with NEO MART!<br>
                    Visit us at Vimannagar, Pune | Open 8 AM to 10 PM<br>
                    For support, contact us at thecartx@gmail.com
                  </p>
                </div>
              </div>
            </body>
          </html>
        `,
        attachment: [
          {
            content: pdfBase64,
            name: `NEO_MART_Receipt_${orderData.orderNumber}.pdf`
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("[v0] Brevo API error:", errorData);
      throw new Error('Failed to send email via Brevo');
    }

    return NextResponse.json({
      success: true,
      message: `Receipt sent successfully to ${email}`,
    });
  } catch (error) {
    console.error('[v0] Error sending email:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to send receipt email',
        fallback: true 
      },
      { status: 500 }
    );
  }
}

import { jsPDF } from 'jspdf';

export async function generateReceiptPDF(orderData: {
  orderNumber: string;
  customerName: string;
  cart: Array<{ name: string; sellPrice: number; cartQuantity: number }>;
  total: number;
  paymentMethod: string;
}) {
  const doc = new jsPDF();

  doc.setFont("helvetica");
  doc.setFontSize(24);
  doc.setTextColor(22, 78, 99);
  doc.text("NEO MART", 105, 30, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text("Powered by CartX", 105, 40, { align: "center" });

  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text("PURCHASE RECEIPT", 105, 55, { align: "center" });

  doc.setDrawColor(22, 78, 99);
  doc.setLineWidth(0.5);
  doc.rect(20, 70, 170, 40);

  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Order Number: ${orderData.orderNumber}`, 25, 80);
  doc.text(`Customer: ${orderData.customerName}`, 25, 90);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 25, 100);
  doc.text(`Time: ${new Date().toLocaleTimeString()}`, 120, 80);
  doc.text(`Payment Method: ${orderData.paymentMethod.toUpperCase()}`, 120, 90);
  doc.text(`Status: CONFIRMED`, 120, 100);

  doc.setFontSize(14);
  doc.setTextColor(22, 78, 99);
  doc.text("Items Purchased:", 20, 130);

  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text("Item", 25, 145);
  doc.text("Qty", 120, 145);
  doc.text("Price", 140, 145);
  doc.text("Total", 165, 145);

  doc.line(20, 148, 190, 148);

  let yPos = 160;
  orderData.cart.forEach((item) => {
    doc.text(item.name, 25, yPos);
    doc.text(item.cartQuantity.toString(), 120, yPos);
    doc.text(`₹${item.sellPrice.toFixed(2)}`, 140, yPos);
    doc.text(`₹${(item.sellPrice * item.cartQuantity).toFixed(2)}`, 165, yPos);
    yPos += 10;
  });

  doc.setLineWidth(1);
  doc.line(20, yPos + 5, 190, yPos + 5);

  doc.setFontSize(14);
  doc.setTextColor(22, 78, 99);
  doc.text(`Total Amount: ₹${orderData.total.toFixed(2)}`, 165, yPos + 20, { align: "right" });

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("Your payment at NEO MART has been successfully processed", 105, yPos + 40, { align: "center" });
  doc.text("Please find your official CartX receipt above", 105, yPos + 50, { align: "center" });
  doc.text("Thank you for your purchase", 105, yPos + 60, { align: "center" });

  return doc.output('arraybuffer');
}

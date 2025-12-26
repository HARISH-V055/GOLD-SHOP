import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate invoice PDF for an order
 */
export const generateInvoicePDF = (order, user) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const filename = `invoice-${order.orderNumber}.pdf`;
      const filepath = path.join(__dirname, '../invoices', filename);
      
      // Ensure invoices directory exists
      const invoicesDir = path.dirname(filepath);
      if (!fs.existsSync(invoicesDir)) {
        fs.mkdirSync(invoicesDir, { recursive: true });
      }
      
      const stream = fs.createWriteStream(filepath);
      doc.pipe(stream);

      // Header
      doc.fontSize(20).text('JEWELRY INVOICE', { align: 'center' });
      doc.moveDown();
      
      // Company details
      doc.fontSize(10)
        .text('Sudha Jewelry', { align: 'left' })
        .text('Premium Gold & Diamond Jewelry', { align: 'left' })
        .text('Email: info@sudhajewelry.com', { align: 'left' })
        .text('Phone: +91-XXXXXXXXXX', { align: 'left' });
      
      doc.moveDown();
      
      // Invoice details
      doc.fontSize(12)
        .text(`Invoice Number: ${order.orderNumber}`, { align: 'right' })
        .text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, { align: 'right' });
      
      doc.moveDown();
      
      // Customer details
      doc.fontSize(12).text('Bill To:', { underline: true });
      doc.fontSize(10)
        .text(user.name)
        .text(user.email);
      
      if (order.shippingAddress) {
        doc.text(order.shippingAddress.street || '')
          .text(`${order.shippingAddress.city || ''}, ${order.shippingAddress.state || ''}`)
          .text(`Phone: ${order.shippingAddress.phone || ''}`);
      }
      
      doc.moveDown();
      
      // Items table header
      const tableTop = doc.y;
      doc.fontSize(10)
        .text('Item', 50, tableTop)
        .text('Qty', 200, tableTop)
        .text('Weight', 250, tableTop)
        .text('Rate', 320, tableTop)
        .text('Amount', 400, tableTop, { width: 100, align: 'right' });
      
      // Items
      let y = tableTop + 20;
      order.items.forEach((item, index) => {
        if (y > 700) {
          doc.addPage();
          y = 50;
        }
        
        doc.fontSize(9)
          .text(item.name || 'Product', 50, y, { width: 150 })
          .text(item.quantity.toString(), 200, y)
          .text(`${item.weight}g`, 250, y)
          .text(`₹${item.unitPrice?.toFixed(2) || '0.00'}`, 320, y)
          .text(`₹${item.totalPrice?.toFixed(2) || '0.00'}`, 400, y, { width: 100, align: 'right' });
        
        y += 15;
      });
      
      // Totals
      y += 10;
      doc.fontSize(10)
        .text(`Subtotal: ₹${order.subtotal.toFixed(2)}`, 400, y, { width: 100, align: 'right' })
        .text(`GST (3%): ₹${order.gst.toFixed(2)}`, 400, y + 15, { width: 100, align: 'right' })
        .fontSize(12)
        .text(`Total: ₹${order.total.toFixed(2)}`, 400, y + 35, { width: 100, align: 'right' });
      
      doc.moveDown(3);
      
      // Footer
      doc.fontSize(8)
        .text('Thank you for your purchase!', { align: 'center' })
        .text('This is a computer-generated invoice.', { align: 'center' });
      
      doc.end();
      
      stream.on('finish', () => {
        resolve({ filepath, filename });
      });
      
      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};


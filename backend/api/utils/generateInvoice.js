const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const generateInvoice = (order) => {

    return new Promise((resolve, reject) => {

        try {

            const doc = new PDFDocument({
                size: 'A4',
                margin: 50
            });

            const chunks = [];

            doc.on('data', chunk => chunks.push(chunk));

            doc.on('end', () => {
                resolve(Buffer.concat(chunks));
            });

            doc.on('error', reject);


            // =============================================
            // BEAUTIVA LOGO AND BRAND HEADER
            // =============================================

            const logoPath = path.join(
                __dirname,
                '../assets/beautiva-logo.png'
            );

            if (fs.existsSync(logoPath)) {

                doc.image(
                    logoPath,
                    50,
                    35,
                    {
                        fit: [110, 75],
                        align: 'center',
                        valign: 'center'
                    }
                );

            } else {

                console.error(
                    'Beautiva logo not found:',
                    logoPath
                );
            }

            // BRAND NAME
            doc
                .fillColor('#34302F')
                .fontSize(23)
                .font('Helvetica-Bold')
                .text('BEAUTIVA', 175, 48);

            // BRAND TAGLINE
            doc
                .fillColor('#817775')
                .fontSize(10)
                .font('Helvetica')
                .text(
                    'Your Beauty, Your Confidence.',
                    175,
                    77
                );

            // HEADER DIVIDER
            doc
                .moveTo(50, 125)
                .lineTo(545, 125)
                .strokeColor('#EADBD2')
                .stroke();

            doc.y = 145;


            // =============================================
            // INVOICE TITLE
            // =============================================

            doc
                .fillColor('#34302F')
                .fontSize(22)
                .font('Helvetica-Bold')
                .text('INVOICE');

            doc.moveDown(0.5);

            doc
                .fontSize(10)
                .font('Helvetica')
                .text(`Invoice Number: BV-${order._id}`);

            doc.text(`Order ID: ${order._id}`);

            doc.text(
                `Order Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`
            );

            doc.text(
                `Payment Method: ${order.paymentMethod}`
            );

            doc.text(
                `Payment Status: ${order.paymentStatus}`
            );

            if (order.razorpayPaymentId) {
                doc.text(
                    `Razorpay Payment ID: ${order.razorpayPaymentId}`
                );
            }

            doc.moveDown(1);


            // =============================================
            // CUSTOMER DETAILS
            // =============================================

            doc
                .fillColor('#B8757B')
                .fontSize(13)
                .font('Helvetica-Bold')
                .text('BILLING / DELIVERY DETAILS');

            doc.moveDown(0.4);

            doc
                .fillColor('#34302F')
                .fontSize(10)
                .font('Helvetica');

            doc.text(
                `Name: ${order.shippingAddress.fullName}`
            );

            doc.text(
                `Email: ${order.user.email}`
            );

            doc.text(
                `Phone: ${order.shippingAddress.phone}`
            );

            doc.text(
                `Address: ${order.shippingAddress.address}`
            );

            doc.text(
                `${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`
            );

            doc.moveDown(1);


            // =============================================
            // PRODUCT DETAILS
            // =============================================

            doc
                .fillColor('#B8757B')
                .fontSize(13)
                .font('Helvetica-Bold')
                .text('ORDER DETAILS');

            doc.moveDown(0.5);


            // TABLE HEADER
            const tableTop = doc.y;

            doc
                .rect(50, tableTop, 495, 25)
                .fill('#EADBD2');

            doc
                .fillColor('#34302F')
                .fontSize(9)
                .font('Helvetica-Bold');

            doc.text('Product', 58, tableTop + 8, {
                width: 220
            });

            doc.text('Price', 285, tableTop + 8, {
                width: 65
            });

            doc.text('Qty', 370, tableTop + 8, {
                width: 35
            });

            doc.text('Total', 430, tableTop + 8, {
                width: 100
            });


            let currentY = tableTop + 35;


            // TABLE ROWS
            order.items.forEach(item => {

                if (currentY > 720) {
                    doc.addPage();
                    currentY = 50;
                }

                const itemTotal = item.price * item.quantity;

                doc
                    .fillColor('#34302F')
                    .font('Helvetica')
                    .fontSize(9);

                doc.text(item.product_name, 58, currentY, {
                    width: 220
                });

                doc.text(
                    `Rs. ${item.price.toFixed(2)}`,
                    285,
                    currentY
                );

                doc.text(
                    String(item.quantity),
                    370,
                    currentY
                );

                doc.text(
                    `Rs. ${itemTotal.toFixed(2)}`,
                    430,
                    currentY
                );

                currentY += 30;

            });


            // =============================================
            // TOTALS
            // =============================================

            currentY += 15;

            if (currentY > 700) {
                doc.addPage();
                currentY = 50;
            }

            doc
                .moveTo(50, currentY)
                .lineTo(545, currentY)
                .strokeColor('#EADBD2')
                .stroke();

            currentY += 15;

            doc
                .fontSize(10)
                .font('Helvetica')
                .fillColor('#34302F');

            doc.text(
                `Subtotal: Rs. ${order.subtotalAmount.toFixed(2)}`,
                340,
                currentY
            );

            currentY += 20;

            if (order.discountAmount > 0) {

                doc.text(
                    `Coupon Discount: - Rs. ${order.discountAmount.toFixed(2)}`,
                    340,
                    currentY
                );

                currentY += 20;

            }

            if (order.couponCode) {

                doc.text(
                    `Coupon Code: ${order.couponCode}`,
                    340,
                    currentY
                );

                currentY += 20;

            }

            doc
                .fontSize(14)
                .font('Helvetica-Bold')
                .fillColor('#B8757B')
                .text(
                    `Grand Total: Rs. ${order.totalAmount.toFixed(2)}`,
                    340,
                    currentY
                );


            // =============================================
            // FOOTER
            // =============================================

            doc
                .fontSize(10)
                .font('Helvetica')
                .fillColor('#817775')
                .text(
                    'Thank you for shopping with Beautiva!',
                    50,
                    760,
                    {
                        align: 'center',
                        width: 495
                    }
                );

            doc.end();

        } catch (error) {

            reject(error);

        }

    });

};

module.exports = generateInvoice;
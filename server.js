const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Biến lưu trữ đơn hàng tạm thời trên RAM (Khi tắt server sẽ mất)
// Sau này bạn có thể kết nối SQL Server để lưu vĩnh viễn
let orderDatabase = [];

// Cấu hình Mailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'dangkhanhtoan890@gmail.com',
        pass: 'gulxzzvqctuhakkg' 
    }
});

// 1. THÊM: Trang chủ để kiểm tra server
app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: Arial; text-align: center; margin-top: 50px;">
            <h1 style="color: #FE2C55;">🚀 KT-SHOP SERVER IS RUNNING</h1>
            <p>Server đang hoạt động tốt tại cổng 3000</p>
            <p>Sẵn sàng nhận đơn hàng và gửi Email.</p>
        </div>
    `);
});

// 2. THÊM: API lấy danh sách đơn hàng cho trang Admin
app.get('/get-orders', (req, res) => {
    res.status(200).json(orderDatabase);
});

// API gửi đơn hàng (Đã bổ sung phần lưu vào mảng tạm)
app.post('/send-order', async (req, res) => {
    const { orderId, time, total, items, customerEmail, customerName, customerPhone, customerAddress } = req.body;

    // Lưu đơn hàng vào "Database" tạm thời
    orderDatabase.unshift(req.body);

    const itemList = items.map(i => `
        <li style="padding: 10px 0; border-bottom: 1px dashed #eee;">
            <b>${i.name}</b> <br>
            <span style="color: #ee4d2d;">${i.price.toLocaleString()}đ</span>
        </li>
    `).join("");

    const mailOptions = {
        from: '"KT-SHOP 🛒" <dangkhanhtoan890@gmail.com>',
        to: `dangkhanhtoan890@gmail.com, ${customerEmail}`, 
        subject: `📦 ĐƠN HÀNG MỚI #${orderId} - ${customerName}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; border-radius: 10px;">
                <h2 style="color: #FE2C55; text-align: center;">THÔNG TIN ĐƠN HÀNG</h2>
                <p><b>Mã đơn:</b> ${orderId}</p>
                <p><b>Thời gian:</b> ${time}</p>
                <hr>
                <h4>Thông tin khách hàng:</h4>
                <p>👤 <b>Họ tên:</b> ${customerName}</p>
                <p>📞 <b>SĐT:</b> ${customerPhone}</p>
                <p>📍 <b>Địa chỉ:</b> ${customerAddress}</p>
                <hr>
                <h4>Danh sách sản phẩm:</h4>
                <ul style="list-style: none; padding: 0;">${itemList}</ul>
                <h3 style="color: #ee4d2d; text-align: right;">Tổng thanh toán: ${total}</h3>
                <div style="background: #f9f9f9; padding: 15px; text-align: center; border-radius: 5px; margin-top: 20px;">
                    <p style="margin: 0; font-size: 14px; color: #666;">KT-SHOP cảm ơn bạn đã tin tưởng!</p>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Đã gửi mail cho đơn hàng ${orderId}`);
        res.status(200).json({ success: true, message: "Order saved and Email sent" });
    } catch (error) {
        console.error("❌ Lỗi gửi mail:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(3000, () => console.log(`🚀 Server đang chạy tại: http://localhost:3000`));
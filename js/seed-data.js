// js/seed-data.js
// Bộ dữ liệu mẫu hoàn chỉnh gồm 6 thiết bị và 16 sản phẩm trải đều 5 danh mục.
// Đã nâng cấp thêm originalPrice, highlights, colors, warranty, sku và description
// để hiển thị đầy đủ giao diện giảm giá, chọn phiên bản và thông số chuẩn như anker.vn.

// ============================================================================
// 1. DANH SÁCH 6 THIẾT BỊ MẪU (DEVICES_SEED)
// ============================================================================
export const DEVICES_SEED = [
  {
    id: "iphone-15-pro",
    name: "iPhone 15 Pro",
    port: "USB-C",
    maxWattage: 27,
    magsafe: true,
    screenSizeInch: 6.1,
    deviceType: "phone"
  },
  {
    id: "iphone-14-promax",
    name: "iPhone 14 Pro Max",
    port: "Lightning",
    maxWattage: 27,
    magsafe: true,
    screenSizeInch: 6.7,
    deviceType: "phone"
  },
  {
    id: "galaxy-s24-ultra",
    name: "Samsung Galaxy S24 Ultra",
    port: "USB-C",
    maxWattage: 45,
    magsafe: false,
    screenSizeInch: 6.8,
    deviceType: "phone"
  },
  {
    id: "ipad-air-m2",
    name: "iPad Air M2 11 inch",
    port: "USB-C",
    maxWattage: 30,
    magsafe: false,
    screenSizeInch: 11.0,
    deviceType: "tablet"
  },
  {
    id: "macbook-air-m3",
    name: "MacBook Air M3 13 inch",
    port: "USB-C",
    maxWattage: 65,
    magsafe: false,
    screenSizeInch: 13.6,
    deviceType: "laptop"
  },
  {
    id: "asus-vivobook-15",
    name: "Laptop ASUS Vivobook 15",
    port: "USB-C",
    maxWattage: 65,
    magsafe: false,
    screenSizeInch: 15.6,
    deviceType: "laptop"
  }
];

// ============================================================================
// 2. DANH SÁCH 16 SẢN PHẨM MẪU (PRODUCTS_SEED)
// ============================================================================
export const PRODUCTS_SEED = [
  // --- DANH MỤC 1: PHỤ KIỆN ĐIỆN THOẠI (2 sản phẩm cùng subCategory: op-lung) ---
  {
    id: "spigen-ultra-hybrid-ip15pro",
    sku: "SPG-UH15P-MF",
    name: "Ốp lưng Spigen Ultra Hybrid MagFit iPhone 15 Pro",
    category: "phu-kien-dien-thoai",
    subCategory: "op-lung",
    brand: "Spigen",
    price: 590000,
    originalPrice: 750000,
    highlights: ["MagSafe", "Chống ố vàng", "Air Cushion"],
    colors: ["Trong suốt", "Đen nhám", "Titan tự nhiên"],
    warranty: "12 Tháng",
    description: "Thiết kế mặt lưng polycarbonate trong suốt giữ nguyên vẻ đẹp nguyên bản của iPhone 15 Pro, tích hợp vòng từ tính MagFit bám chắc phụ kiện sạc không dây và công nghệ đệm khí 4 góc Air Cushion chuẩn quân đội.",
    images: [
      "https://placehold.co/600x600/ffffff/00a7e1?text=Spigen+MagFit+15Pro%0A(Mat+Sau)",
      "https://placehold.co/600x600/f8fafc/00a7e1?text=Spigen+MagFit+15Pro%0A(Canh+Vien)",
      "https://placehold.co/600x600/f1f5f9/00a7e1?text=Spigen+MagFit+15Pro%0A(Vong+Tu+MagFit)"
    ],
    specs: {
      "Dòng máy tương thích": "iPhone 15 Pro",
      "Kích thước màn hình (inch)": "6.1 inch",
      "Chất liệu": "Nhựa PC cứng + Viền TPU dẻo",
      "Hỗ trợ MagSafe": "Có (Vòng từ MagFit)",
      "Trọng lượng (g)": "34 g",
      "Bảo hành (tháng)": "12 tháng"
    },
    ruleAttrs: {
      port: null,
      powerW: null,
      magsafe: true,
      screenSizeInch: 6.1,
      targetDeviceTypes: ["phone"]
    },
    compatibleDevices: ["iphone-15-pro"],
    tags: ["new", "bestseller"],
    stock: 20
  },
  {
    id: "ringke-onyx-ip15pro",
    sku: "RNK-ONX15P",
    name: "Ốp lưng chống sốc Ringke Onyx iPhone 15 Pro",
    category: "phu-kien-dien-thoai",
    subCategory: "op-lung",
    brand: "Ringke",
    price: 280000,
    originalPrice: 420000,
    highlights: ["Chống sốc", "Nhám mịn", "Siêu nhẹ"],
    colors: ["Đen", "Xanh Navy", "Xám Dark"],
    warranty: "12 Tháng",
    description: "Ốp lưng TPU dẻo cao cấp với bề mặt vân nhám chống trượt và hạn chế tối đa bám dấu vân tay. Viền camera nhô cao bảo vệ cụm ống kính khi đặt trên mặt phẳng.",
    images: [
      "https://placehold.co/600x600/ffffff/0f172a?text=Ringke+Onyx+15Pro%0A(Mat+Lung)",
      "https://placehold.co/600x600/f8fafc/0f172a?text=Ringke+Onyx+15Pro%0A(Goc+Chong+Soc)",
      "https://placehold.co/600x600/f1f5f9/0f172a?text=Ringke+Onyx+15Pro%0A(Cum+Camera)"
    ],
    specs: {
      "Dòng máy tương thích": "iPhone 15 Pro",
      "Kích thước màn hình (inch)": "6.1 inch",
      "Chất liệu": "Nhựa TPU nhám chống bám vân tay",
      "Hỗ trợ MagSafe": "Không",
      "Trọng lượng (g)": "38 g",
      "Bảo hành (tháng)": "12 tháng"
    },
    ruleAttrs: {
      port: null,
      powerW: null,
      magsafe: false,
      screenSizeInch: 6.1,
      targetDeviceTypes: ["phone"]
    },
    compatibleDevices: ["iphone-15-pro"],
    tags: ["sale"],
    stock: 35
  },

  // --- DANH MỤC 2: SẠC VÀ CÁP (4 củ sạc, 2 cáp sạc, 1 sạc không dây) ---
  {
    id: "anker-nano-30w",
    sku: "A2147-NANO3",
    name: "Củ sạc nhanh Anker Nano III 30W GaN - A2147",
    category: "sac-va-cap",
    subCategory: "cu-sac",
    brand: "Anker",
    price: 390000,
    originalPrice: 550000,
    highlights: ["GaN 30W", "PowerIQ 3.0", "ActiveShield 2.0"],
    colors: ["Trắng", "Đen", "Xanh dương"],
    warranty: "18 Tháng",
    description: "Nhỏ gọn hơn 70% so với củ sạc 30W truyền thống nhưng vẫn đạt công suất sạc nhanh chuẩn PD & PPS. Hệ thống ActiveShield 2.0 kiểm soát nhiệt độ 3 triệu lần mỗi ngày giúp bảo vệ pin thiết bị tối đa.",
    images: [
      "https://placehold.co/600x600/ffffff/00a7e1?text=Anker+Nano+III+30W%0A(Chinh+Dien)",
      "https://placehold.co/600x600/f8fafc/00a7e1?text=Anker+Nano+III+30W%0A(Cong+USB-C)",
      "https://placehold.co/600x600/f1f5f9/00a7e1?text=Anker+Nano+III+30W%0A(Chan+Gap+Gon)"
    ],
    specs: {
      "Công suất tối đa (W)": "30 W",
      "Số cổng sạc": "1 x USB-C",
      "Công nghệ sạc": "GaN, PowerIQ 3.0, PD, PPS",
      "Điện áp đầu vào (V)": "100 - 240 V",
      "Trọng lượng (g)": "40 g",
      "Bảo hành (tháng)": "18 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: 30,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet"]
    },
    compatibleDevices: ["iphone-15-pro", "iphone-14-promax", "ipad-air-m2"],
    tags: ["new", "bestseller", "sale"],
    stock: 25
  },
  {
    id: "samsung-ep-t4511-45w",
    sku: "SS-EPT4511",
    name: "Củ sạc nhanh Samsung 45W PD PPS EP-T4511",
    category: "sac-va-cap",
    subCategory: "cu-sac",
    brand: "Samsung",
    price: 690000,
    originalPrice: 990000,
    highlights: ["Super Fast 2.0", "PPS 45W", "Chính hãng"],
    colors: ["Đen"],
    warranty: "12 Tháng",
    description: "Hỗ trợ chuẩn Sạc Siêu Nhanh 2.0 công suất 45W chuyên dụng cho dòng Galaxy S Ultra, nạp đầy 50% pin chỉ trong khoảng 20 phút cùng cơ chế bảo vệ quá dòng và quá nhiệt nhiều lớp.",
    images: [
      "https://placehold.co/600x600/ffffff/1e293b?text=Samsung+45W+PPS%0A(Chinh+Dien)",
      "https://placehold.co/600x600/f8fafc/1e293b?text=Samsung+45W+PPS%0A(Cong+USB-C)",
      "https://placehold.co/600x600/f1f5f9/1e293b?text=Samsung+45W+PPS%0A(Hop+San+Pham)"
    ],
    specs: {
      "Công suất tối đa (W)": "45 W",
      "Số cổng sạc": "1 x USB-C",
      "Công nghệ sạc": "Super Fast Charging 2.0, PD 3.0, PPS",
      "Điện áp đầu vào (V)": "100 - 240 V",
      "Trọng lượng (g)": "92 g",
      "Bảo hành (tháng)": "12 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: 45,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet"]
    },
    compatibleDevices: ["galaxy-s24-ultra", "iphone-15-pro", "ipad-air-m2"],
    tags: ["bestseller"],
    stock: 15
  },
  {
    id: "ugreen-nexode-65w",
    sku: "UGR-NX65-3P",
    name: "Củ sạc nhanh Ugreen Nexode 65W GaN II 3 cổng",
    category: "sac-va-cap",
    subCategory: "cu-sac",
    brand: "Ugreen",
    price: 750000,
    originalPrice: 1290000,
    highlights: ["GaN II 65W", "For Laptop", "3 Cổng sạc"],
    colors: ["Xám không gian", "Đen"],
    warranty: "18 Tháng",
    description: "Một củ sạc duy nhất thay thế cho cả bộ sạc Laptop, máy tính bảng và điện thoại. Chip GaN II tối ưu hiệu suất chuyển đổi năng lượng và phân bổ nguồn thông minh khi cắm đồng thời 3 thiết bị.",
    images: [
      "https://placehold.co/600x600/ffffff/0f766e?text=Ugreen+Nexode+65W%0A(Chinh+Dien)",
      "https://placehold.co/600x600/f8fafc/0f766e?text=Ugreen+Nexode+65W%0A(3+Cong+Sac)",
      "https://placehold.co/600x600/f1f5f9/0f766e?text=Ugreen+Nexode+65W%0A(Sac+MacBook)"
    ],
    specs: {
      "Công suất tối đa (W)": "65 W",
      "Số cổng sạc": "2 x USB-C, 1 x USB-A",
      "Công nghệ sạc": "GaN II, PD 3.0, PPS, QC 4.0+",
      "Điện áp đầu vào (V)": "100 - 240 V",
      "Trọng lượng (g)": "130 g",
      "Bảo hành (tháng)": "18 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: 65,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet", "laptop"]
    },
    compatibleDevices: [
      "iphone-15-pro",
      "galaxy-s24-ultra",
      "ipad-air-m2",
      "macbook-air-m3",
      "asus-vivobook-15"
    ],
    tags: ["bestseller", "sale"],
    stock: 18
  },
  {
    // Sản phẩm đặt stock = 0 để kiểm thử bộ lọc "Chỉ hiện sản phẩm còn hàng" và trạng thái hết hàng
    id: "baseus-gan5-100w",
    sku: "BSS-G5P-100W",
    name: "Củ sạc nhanh Baseus GaN5 Pro 100W 4 cổng",
    category: "sac-va-cap",
    subCategory: "cu-sac",
    brand: "Baseus",
    price: 1090000,
    originalPrice: 1650000,
    highlights: ["GaN5 Pro", "100W Max", "For Laptop"],
    colors: ["Đen", "Trắng"],
    warranty: "12 Tháng",
    description: "Trạm sạc công suất lớn 100W với 4 cổng đầu ra (2 USB-C + 2 USB-A), đủ sức cấp nguồn đồng thời cho 2 máy tính xách tay hoặc toàn bộ thiết bị trên bàn làm việc.",
    images: [
      "https://placehold.co/600x600/ffffff/e11d48?text=Baseus+GaN5+100W%0A(Tam+Het+Hang)",
      "https://placehold.co/600x600/f8fafc/e11d48?text=Baseus+GaN5+100W%0A(4+Cong+Out)",
      "https://placehold.co/600x600/f1f5f9/e11d48?text=Baseus+GaN5+100W%0A(Cap+Di+Kem)"
    ],
    specs: {
      "Công suất tối đa (W)": "100 W",
      "Số cổng sạc": "2 x USB-C, 2 x USB-A",
      "Công nghệ sạc": "GaN5 Pro, PD 3.0, PPS, QC 4.0+",
      "Điện áp đầu vào (V)": "100 - 240 V",
      "Trọng lượng (g)": "229 g",
      "Bảo hành (tháng)": "12 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: 100,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet", "laptop"]
    },
    compatibleDevices: [
      "galaxy-s24-ultra",
      "ipad-air-m2",
      "macbook-air-m3",
      "asus-vivobook-15"
    ],
    tags: ["sale"],
    stock: 0
  },
  {
    id: "anker-flow-usbc-100w",
    sku: "A8553-FLOW100",
    name: "Cáp sạc Anker PowerLine III Flow USB-C to C 100W 1.8m",
    category: "sac-va-cap",
    subCategory: "cap-sac",
    brand: "Anker",
    price: 290000,
    originalPrice: 450000,
    highlights: ["PD 100W", "Silicone mềm", "Độ bền 25.000 lần"],
    colors: ["Xanh Mint", "Đen Midnight", "Trắng Cloud"],
    warranty: "18 Tháng",
    description: "Lớp vỏ silicone siêu mềm chống rối hoàn hảo ngay cả khi cuộn gọn trong túi. Tích hợp chip E-Marker truyền tải dòng điện ổn định tới 100W cho MacBook, iPad và smartphone USB-C.",
    images: [
      "https://placehold.co/600x600/ffffff/00a7e1?text=Anker+Flow+100W%0A(Cuon+Cap)",
      "https://placehold.co/600x600/f8fafc/00a7e1?text=Anker+Flow+100W%0A(Dau+Cap+USB-C)"
    ],
    specs: {
      "Chuẩn đầu kết nối": "USB-C to USB-C",
      "Công suất truyền tải (W)": "100 W",
      "Tốc độ truyền dữ liệu (Mbps)": "480 Mbps",
      "Chiều dài cáp (m)": "1.8 m",
      "Chất liệu vỏ bọc": "Silicone mềm chống rối",
      "Bảo hành (tháng)": "18 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: 100,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet", "laptop"]
    },
    compatibleDevices: [
      "iphone-15-pro",
      "galaxy-s24-ultra",
      "ipad-air-m2",
      "macbook-air-m3",
      "asus-vivobook-15"
    ],
    tags: ["bestseller", "sale"],
    stock: 40
  },
  {
    id: "belkin-boost-lightning-27w",
    sku: "BLK-LTN27-1M",
    name: "Cáp sạc dù Belkin BoostCharge USB-C to Lightning 27W 1m",
    category: "sac-va-cap",
    subCategory: "cap-sac",
    brand: "Belkin",
    price: 350000,
    originalPrice: 520000,
    highlights: ["Chứng nhận MFi", "Dây dù 2 lớp", "Sạc nhanh 27W"],
    colors: ["Trắng", "Đen"],
    warranty: "24 Tháng",
    description: "Đạt chuẩn chứng nhận Apple MFi giúp sạc nhanh an toàn và không báo lỗi phụ kiện trên các dòng iPhone cổng Lightning. Bọc sợi nylon bện đôi chống đứt gãy cổ cáp.",
    images: [
      "https://placehold.co/600x600/ffffff/0284c7?text=Belkin+Lightning%0A(Day+Du+MFi)",
      "https://placehold.co/600x600/f8fafc/0284c7?text=Belkin+Lightning%0A(Chuan+27W)"
    ],
    specs: {
      "Chuẩn đầu kết nối": "USB-C to Lightning (MFi)",
      "Công suất truyền tải (W)": "27 W",
      "Tốc độ truyền dữ liệu (Mbps)": "480 Mbps",
      "Chiều dài cáp (m)": "1.0 m",
      "Chất liệu vỏ bọc": "Sợi Nylon bện dù 2 lớp",
      "Bảo hành (tháng)": "24 tháng"
    },
    ruleAttrs: {
      port: "Lightning",
      powerW: 27,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone"]
    },
    compatibleDevices: ["iphone-14-promax"],
    tags: ["sale"],
    stock: 22
  },
  {
    id: "belkin-qi2-magsafe-15w",
    sku: "BLK-QI2-15W",
    name: "Đế sạc không dây từ tính Belkin BoostCharge Pro Qi2 MagSafe 15W",
    category: "sac-va-cap",
    subCategory: "sac-khong-day",
    brand: "Belkin",
    price: 1190000,
    originalPrice: 1490000,
    highlights: ["Qi2 15W", "MagSafe Từ Tính", "Chân gập StandBy"],
    colors: ["Đen", "Trắng"],
    warranty: "24 Tháng",
    description: "Chuẩn sạc không dây Qi2 thế hệ mới truyền tải công suất thực 15W kèm chân đế gập gọn hỗ trợ chế độ StandBy trên iPhone. Nam châm căn chỉnh chính xác ngay khi đặt máy.",
    images: [
      "https://placehold.co/600x600/ffffff/6366f1?text=Belkin+Qi2+15W%0A(De+Sac+Tu+Tinh)",
      "https://placehold.co/600x600/f8fafc/6366f1?text=Belkin+Qi2+15W%0A(Chan+Dung)",
      "https://placehold.co/600x600/f1f5f9/6366f1?text=Belkin+Qi2+15W%0A(Che+Do+StandBy)"
    ],
    specs: {
      "Công suất tối đa (W)": "15 W",
      "Chuẩn sạc không dây": "Qi2 / MagSafe từ tính",
      "Cổng cấp nguồn": "USB-C (yêu cầu củ sạc >= 20W)",
      "Chiều dài cáp đi kèm (m)": "1.5 m",
      "Trọng lượng (g)": "112 g",
      "Bảo hành (tháng)": "24 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: 15,
      magsafe: true,
      screenSizeInch: null,
      targetDeviceTypes: ["phone"]
    },
    compatibleDevices: ["iphone-15-pro", "iphone-14-promax"],
    tags: ["new"],
    stock: 12
  },

  // --- DANH MỤC 3: ÂM THANH (2 sản phẩm cùng subCategory: tai-nghe-bluetooth) ---
  {
    id: "sony-wf-c700n",
    sku: "SNY-WFC700N",
    name: "Tai nghe Bluetooth True Wireless Sony WF-C700N ANC",
    category: "am-thanh",
    subCategory: "tai-nghe-bluetooth",
    brand: "Sony",
    price: 1990000,
    originalPrice: 2490000,
    highlights: ["ANC Chống ồn", "DSEE", "Kết nối đa điểm"],
    colors: ["Đen", "Trắng", "Xanh Sage"],
    warranty: "12 Tháng",
    description: "Thiết kế công thái học siêu nhẹ chỉ 4.6g mỗi bên tai, trang bị chống ồn chủ động ANC, chế độ xuyên âm Ambient Sound và công nghệ tái tạo âm thanh DSEE độc quyền của Sony.",
    images: [
      "https://placehold.co/600x600/ffffff/00a7e1?text=Sony+WF-C700N%0A(Tai+Nghe+ANC)",
      "https://placehold.co/600x600/f8fafc/00a7e1?text=Sony+WF-C700N%0A(Hop+Sac+Nho+Gon)",
      "https://placehold.co/600x600/f1f5f9/00a7e1?text=Sony+WF-C700N%0A(Phu+Kien+Tip)"
    ],
    specs: {
      "Chuẩn Bluetooth": "Bluetooth 5.2",
      "Chống ồn chủ động (ANC)": "Có (ANC + Xuyên âm)",
      "Thời lượng pin tai nghe (giờ)": "7.5 giờ (bật ANC)",
      "Tổng thời lượng kèm hộp sạc (giờ)": "15 giờ",
      "Chuẩn kháng nước": "IPX4",
      "Trọng lượng mỗi bên (g)": "4.6 g",
      "Bảo hành (tháng)": "12 tháng"
    },
    ruleAttrs: {
      port: "Bluetooth",
      powerW: null,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet", "laptop"]
    },
    compatibleDevices: [
      "iphone-15-pro",
      "iphone-14-promax",
      "galaxy-s24-ultra",
      "ipad-air-m2",
      "macbook-air-m3",
      "asus-vivobook-15"
    ],
    tags: ["new", "bestseller"],
    stock: 14
  },
  {
    id: "jbl-tune-buds",
    sku: "JBL-TB-ANC",
    name: "Tai nghe Bluetooth True Wireless JBL Tune Buds ANC",
    category: "am-thanh",
    subCategory: "tai-nghe-bluetooth",
    brand: "JBL",
    price: 1450000,
    originalPrice: 2190000,
    highlights: ["Pure Bass", "Pin 40 giờ", "Kháng bụi IP54"],
    colors: ["Đen", "Trắng", "Xanh dương"],
    warranty: "12 Tháng",
    description: "Chất âm JBL Pure Bass mạnh mẽ với 4 micro đàm thoại rõ nét. Tổng thời lượng pin lên đến 40 giờ kèm chuẩn kháng nước & bụi IP54 phù hợp cho cả tập luyện và di chuyển.",
    images: [
      "https://placehold.co/600x600/ffffff/ea580c?text=JBL+Tune+Buds%0A(Pure+Bass+ANC)",
      "https://placehold.co/600x600/f8fafc/ea580c?text=JBL+Tune+Buds%0A(Hop+Sac+40h)",
      "https://placehold.co/600x600/f1f5f9/ea580c?text=JBL+Tune+Buds%0A(Khang+Nuoc+IP54)"
    ],
    specs: {
      "Chuẩn Bluetooth": "Bluetooth 5.3",
      "Chống ồn chủ động (ANC)": "Có (ANC + Xuyên âm)",
      "Thời lượng pin tai nghe (giờ)": "10 giờ (bật ANC)",
      "Tổng thời lượng kèm hộp sạc (giờ)": "40 giờ",
      "Chuẩn kháng nước": "IP54",
      "Trọng lượng mỗi bên (g)": "5.4 g",
      "Bảo hành (tháng)": "12 tháng"
    },
    ruleAttrs: {
      port: "Bluetooth",
      powerW: null,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet", "laptop"]
    },
    compatibleDevices: [
      "iphone-15-pro",
      "iphone-14-promax",
      "galaxy-s24-ultra",
      "ipad-air-m2",
      "macbook-air-m3",
      "asus-vivobook-15"
    ],
    tags: ["sale"],
    stock: 19
  },

  // --- DANH MỤC 4: PHỤ KIỆN MÁY TÍNH (2 chuột, 1 hub chuyển đổi) ---
  {
    id: "logitech-mx-anywhere-3s",
    sku: "LGT-MXA3S",
    name: "Chuột không dây Logitech MX Anywhere 3S Quiet Click",
    category: "phu-kien-may-tinh",
    subCategory: "chuot",
    brand: "Logitech",
    price: 1790000,
    originalPrice: 2090000,
    highlights: ["8000 DPI", "Quiet Click", "MagSpeed"],
    colors: ["Graphite", "Xám nhạt"],
    warranty: "12 Tháng",
    description: "Cảm biến Darkfield 8000 DPI di mượt trên mọi bề mặt kể cả mặt kính. Con lăn điện từ MagSpeed cuộn 1.000 dòng/giây và phím bấm giảm 90% tiếng ồn cho không gian làm việc yên tĩnh.",
    images: [
      "https://placehold.co/600x600/ffffff/1e293b?text=MX+Anywhere+3S%0A(Goc+Tren)",
      "https://placehold.co/600x600/f8fafc/1e293b?text=MX+Anywhere+3S%0A(Con+Lan+MagSpeed)",
      "https://placehold.co/600x600/f1f5f9/1e293b?text=MX+Anywhere+3S%0A(Sac+USB-C)"
    ],
    specs: {
      "Phương thức kết nối": "Bluetooth Low Energy (Tối đa 3 thiết bị)",
      "Độ phân giải tối đa (DPI)": "8000 DPI",
      "Số nút bấm": "6 nút",
      "Độ ồn phím bấm": "Quiet Click (Giảm 90% tiếng ồn)",
      "Trọng lượng (g)": "99 g",
      "Bảo hành (tháng)": "12 tháng"
    },
    ruleAttrs: {
      port: "Bluetooth",
      powerW: null,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["tablet", "laptop"]
    },
    compatibleDevices: ["ipad-air-m2", "macbook-air-m3", "asus-vivobook-15"],
    tags: ["new", "bestseller"],
    stock: 16
  },
  {
    id: "logitech-g102-lightsync",
    sku: "LGT-G102-RGB",
    name: "Chuột có dây Gaming Logitech G102 Lightsync RGB",
    category: "phu-kien-may-tinh",
    subCategory: "chuot",
    brand: "Logitech",
    price: 420000,
    originalPrice: 590000,
    highlights: ["LED RGB", "8000 DPI", "6 Nút lập trình"],
    colors: ["Đen", "Trắng"],
    warranty: "24 Tháng",
    description: "Chuột gaming quốc dân với hệ thống đèn Lightsync RGB 16,8 triệu màu, cảm biến cấp độ chơi game phản hồi 1000Hz và 6 nút tùy biến linh hoạt qua phần mềm G HUB.",
    images: [
      "https://placehold.co/600x600/ffffff/2563eb?text=Logitech+G102%0A(LED+RGB)",
      "https://placehold.co/600x600/f8fafc/2563eb?text=Logitech+G102%0A(6+Nut+Bam)"
    ],
    specs: {
      "Phương thức kết nối": "Dây cắm USB-A (Dài 2.1 m)",
      "Độ phân giải tối đa (DPI)": "8000 DPI",
      "Số nút bấm": "6 nút",
      "Độ ồn phím bấm": "Click cơ học tiêu chuẩn",
      "Trọng lượng (g)": "85 g",
      "Bảo hành (tháng)": "24 tháng"
    },
    ruleAttrs: {
      port: "USB-A",
      powerW: null,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["laptop"]
    },
    compatibleDevices: ["asus-vivobook-15"],
    tags: ["sale"],
    stock: 30
  },
  {
    id: "ugreen-revodok-6in1",
    sku: "UGR-RVD-6IN1",
    name: "Hub chuyển đổi Ugreen Revodok Pro 6-in-1 USB-C PD 100W HDMI 4K",
    category: "phu-kien-may-tinh",
    subCategory: "hub-chuyen-doi",
    brand: "Ugreen",
    price: 650000,
    originalPrice: 890000,
    highlights: ["HDMI 4K@60Hz", "PD 100W", "10 Gbps"],
    colors: ["Xám nhôm"],
    warranty: "18 Tháng",
    description: "Mở rộng 6 cổng thiết yếu từ một cổng USB-C duy nhất trên MacBook hoặc iPad: xuất màn hình 4K 60Hz sắc nét, truyền dữ liệu tốc độ 10Gbps và sạc ngược PD 100W.",
    images: [
      "https://placehold.co/600x600/ffffff/0f766e?text=Ugreen+Hub+6in1%0A(Tong+The)",
      "https://placehold.co/600x600/f8fafc/0f766e?text=Ugreen+Hub+6in1%0A(HDMI+4K+60Hz)",
      "https://placehold.co/600x600/f1f5f9/0f766e?text=Ugreen+Hub+6in1%0A(PD+100W)"
    ],
    specs: {
      "Cổng đầu vào": "USB-C",
      "Cổng mở rộng": "1x HDMI 4K@60Hz, 2x USB-C 10Gbps, 2x USB-A 10Gbps, 1x PD 100W",
      "Công suất sạc truyền qua (W)": "100 W",
      "Chất liệu vỏ": "Hợp kim nhôm tản nhiệt",
      "Trọng lượng (g)": "95 g",
      "Bảo hành (tháng)": "18 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: 100,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["tablet", "laptop"]
    },
    compatibleDevices: ["ipad-air-m2", "macbook-air-m3", "asus-vivobook-15"],
    tags: ["new"],
    stock: 21
  },

  // --- DANH MỤC 5: LƯU TRỮ (2 sản phẩm cùng subCategory: o-cung-di-dong) ---
  {
    id: "samsung-t7-shield-1tb",
    sku: "SS-T7SH-1TB",
    name: "Ổ cứng di động SSD Samsung T7 Shield 1TB USB 3.2",
    category: "luu-tru",
    subCategory: "o-cung-di-dong",
    brand: "Samsung",
    price: 2590000,
    originalPrice: 3190000,
    highlights: ["1050 MB/s", "Chống nước IP65", "Quay ProRes"],
    colors: ["Đen", "Xanh dương", "Be"],
    warranty: "36 Tháng",
    description: "Ổ cứng SSD di động bọc cao su đàn hồi chịu rơi ở độ cao 3m và kháng bụi nước IP65. Tốc độ truyền tải lên tới 1050MB/s hỗ trợ ghi trực tiếp video 4K ProRes từ iPhone 15 Pro.",
    images: [
      "https://placehold.co/600x600/ffffff/00a7e1?text=Samsung+T7+Shield%0A(SSD+1TB)",
      "https://placehold.co/600x600/f8fafc/00a7e1?text=Samsung+T7+Shield%0A(Vo+Cao+Su+IP65)",
      "https://placehold.co/600x600/f1f5f9/00a7e1?text=Samsung+T7+Shield%0A(2+Cap+Di+Kem)"
    ],
    specs: {
      "Dung lượng lưu trữ (TB)": "1 TB",
      "Chuẩn giao tiếp": "USB 3.2 Gen 2 (USB-C)",
      "Tốc độ đọc tối đa (MB/s)": "1050 MB/s",
      "Tốc độ ghi tối đa (MB/s)": "1000 MB/s",
      "Chuẩn kháng bụi / nước": "IP65 + Chống sốc rơi 3m",
      "Trọng lượng (g)": "98 g",
      "Bảo hành (tháng)": "36 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: null,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet", "laptop"]
    },
    compatibleDevices: [
      "iphone-15-pro",
      "galaxy-s24-ultra",
      "ipad-air-m2",
      "macbook-air-m3",
      "asus-vivobook-15"
    ],
    tags: ["bestseller"],
    stock: 11
  },
  {
    id: "sandisk-extreme-v2-1tb",
    sku: "SDK-EXV2-1TB",
    name: "Ổ cứng di động SSD SanDisk Extreme V2 1TB NVMe",
    category: "luu-tru",
    subCategory: "o-cung-di-dong",
    brand: "SanDisk",
    price: 2750000,
    originalPrice: 3450000,
    highlights: ["NVMe 1050MB/s", "Siêu nhẹ 52g", "BH 60 tháng"],
    colors: ["Đen Cam"],
    warranty: "60 Tháng",
    description: "Trọng lượng chỉ 52g đi kèm móc treo balo tiện lợi, mã hóa phần cứng AES 256-bit và thời gian bảo hành lên tới 5 năm chính hãng cho người làm sáng tạo nội dung di động.",
    images: [
      "https://placehold.co/600x600/ffffff/ea580c?text=SanDisk+Extreme+V2%0A(SSD+NVMe+1TB)",
      "https://placehold.co/600x600/f8fafc/ea580c?text=SanDisk+Extreme+V2%0A(Moc+Treo+Balo)",
      "https://placehold.co/600x600/f1f5f9/ea580c?text=SanDisk+Extreme+V2%0A(Cong+USB-C)"
    ],
    specs: {
      "Dung lượng lưu trữ (TB)": "1 TB",
      "Chuẩn giao tiếp": "USB 3.2 Gen 2 (USB-C)",
      "Tốc độ đọc tối đa (MB/s)": "1050 MB/s",
      "Tốc độ ghi tối đa (MB/s)": "1000 MB/s",
      "Chuẩn kháng bụi / nước": "IP65 + Chống sốc rơi 3m",
      "Trọng lượng (g)": "52 g",
      "Bảo hành (tháng)": "60 tháng"
    },
    ruleAttrs: {
      port: "USB-C",
      powerW: null,
      magsafe: false,
      screenSizeInch: null,
      targetDeviceTypes: ["phone", "tablet", "laptop"]
    },
    compatibleDevices: [
      "iphone-15-pro",
      "galaxy-s24-ultra",
      "ipad-air-m2",
      "macbook-air-m3",
      "asus-vivobook-15"
    ],
    tags: ["new", "sale"],
    stock: 9
  }
];

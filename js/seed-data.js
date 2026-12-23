export const CATEGORIES = {
  "Phụ kiện điện thoại": ["Ốp lưng", "Kính cường lực", "Giá đỡ"],
  "Sạc và cáp": ["Củ sạc", "Cáp sạc", "Pin dự phòng", "Sạc không dây"],
  "Âm thanh": ["Tai nghe có dây", "Tai nghe Bluetooth", "Loa mini"],
  "Phụ kiện máy tính": ["Chuột", "Bàn phím", "Lót chuột", "Hub chuyển đổi", "Webcam"],
  "Lưu trữ": ["USB", "Thẻ nhớ", "Ổ cứng di động"]
};

export const SEED_DEVICES = [
  {
    id: "dev-ip16pm",
    name: "iPhone 16 Pro Max",
    port: "USB-C",
    maxWatt: 30,
    magSafe: true,
    deviceType: "Điện thoại",
    screenInch: 6.9
  },
  {
    id: "dev-ip14",
    name: "iPhone 14",
    port: "Lightning",
    maxWatt: 20,
    magSafe: true,
    deviceType: "Điện thoại",
    screenInch: 6.1
  },
  {
    id: "dev-s24u",
    name: "Samsung Galaxy S24 Ultra",
    port: "USB-C",
    maxWatt: 45,
    magSafe: false,
    deviceType: "Điện thoại",
    screenInch: 6.8
  },
  {
    id: "dev-ipadair",
    name: "iPad Air M2 11 inch",
    port: "USB-C",
    maxWatt: 30,
    magSafe: false,
    deviceType: "Máy tính bảng",
    screenInch: 11.0
  },
  {
    id: "dev-mba13",
    name: "MacBook Air M3 13.6 inch",
    port: "USB-C",
    maxWatt: 67,
    magSafe: false,
    deviceType: "Laptop",
    screenInch: 13.6
  },
  {
    id: "dev-win14",
    name: "Laptop Windows Ultrabook 14 inch",
    port: "USB-C",
    maxWatt: 65,
    magSafe: false,
    deviceType: "Laptop",
    screenInch: 14.0
  }
];

const img = (label, bg = "0f172a", fg = "38bdf8") =>
  `https://placehold.co/600x450/${bg}/${fg}?text=${encodeURIComponent(label)}`;

export const SEED_PRODUCTS = [
  // --- SẠC VÀ CÁP: CỦ SẠC (3 sản phẩm cùng danh mục con để test So sánh) ---
  {
    id: "p-anker-30w",
    name: "Củ sạc Anker Zolo GaN 30W",
    category: "Sạc và cáp",
    subCategory: "Củ sạc",
    brand: "Anker",
    price: 390000,
    image: img("Anker GaN 30W"),
    port: "USB-C",
    powerW: 30,
    magSafe: false,
    specs: {
      "Công suất tối đa (W)": "30 W",
      "Số cổng sạc": "1 cổng USB-C",
      "Công nghệ": "GaN II / PD 3.0",
      "Khối lượng (g)": "49 g",
      "Chân cắm": "Chân gập"
    },
    compatibleDevices: ["iPhone 16 Pro Max", "iPhone 14", "iPad Air M2 11 inch"],
    labels: ["Bán chạy"],
    stock: 25
  },
  {
    id: "p-ugreen-65w",
    name: "Củ sạc Ugreen Nexode GaN 65W 3 Cổng",
    category: "Sạc và cáp",
    subCategory: "Củ sạc",
    brand: "Ugreen",
    price: 750000,
    image: img("Ugreen Nexode 65W", "1e293b", "60a5fa"),
    port: "USB-C",
    powerW: 65,
    magSafe: false,
    specs: {
      "Công suất tối đa (W)": "65 W",
      "Số cổng sạc": "2 USB-C + 1 USB-A",
      "Công nghệ": "GaNFast / PD 3.0 / PPS",
      "Khối lượng (g)": "130 g",
      "Chân cắm": "Chân gập"
    },
    compatibleDevices: [
      "iPhone 16 Pro Max",
      "Samsung Galaxy S24 Ultra",
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Bán chạy", "Khuyến mãi"],
    stock: 18
  },
  {
    id: "p-baseus-100w",
    name: "Củ sạc Baseus GaN5 Pro 100W",
    category: "Sạc và cáp",
    subCategory: "Củ sạc",
    brand: "Baseus",
    price: 1090000,
    image: img("Baseus GaN5 100W", "172554", "93c5fd"),
    port: "USB-C",
    powerW: 100,
    magSafe: false,
    specs: {
      "Công suất tối đa (W)": "100 W",
      "Số cổng sạc": "2 USB-C + 2 USB-A",
      "Công nghệ": "GaN5 Pro / PD 3.0 / QC 4+",
      "Khối lượng (g)": "229 g",
      "Chân cắm": "Chân cố định"
    },
    compatibleDevices: [
      "Samsung Galaxy S24 Ultra",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Sản phẩm mới"],
    stock: 10
  },
  // --- SẠC VÀ CÁP: CÁP SẠC, PIN DỰ PHÒNG, SẠC KHÔNG DÂY ---
  {
    id: "p-cable-ugreen-100w",
    name: "Cáp Ugreen USB-C to USB-C Bọc Dù 100W 1.5m",
    category: "Sạc và cáp",
    subCategory: "Cáp sạc",
    brand: "Ugreen",
    price: 190000,
    image: img("Cáp USB-C 100W"),
    port: "USB-C",
    powerW: 100,
    magSafe: false,
    specs: {
      "Công suất tối đa (W)": "100 W",
      "Cổng kết nối": "USB-C to USB-C",
      "Chiều dài (m)": "1.5 m",
      "Tốc độ truyền dữ liệu": "480 Mbps",
      "Chất liệu vỏ": "Nylon bện chống đứt"
    },
    compatibleDevices: [
      "iPhone 16 Pro Max",
      "Samsung Galaxy S24 Ultra",
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Bán chạy"],
    stock: 42
  },
  {
    id: "p-cable-anker-lightning",
    name: "Cáp Anker PowerLine III USB-C to Lightning MFi 1m",
    category: "Sạc và cáp",
    subCategory: "Cáp sạc",
    brand: "Anker",
    price: 290000,
    image: img("Cáp C-to-Lightning"),
    port: "Lightning",
    powerW: 27,
    magSafe: false,
    specs: {
      "Công suất tối đa (W)": "27 W",
      "Cổng kết nối": "USB-C to Lightning",
      "Chiều dài (m)": "1.0 m",
      "Tốc độ truyền dữ liệu": "480 Mbps",
      "Chất liệu vỏ": "TPE siêu bền MFi"
    },
    compatibleDevices: ["iPhone 14"],
    labels: ["Khuyến mãi"],
    stock: 15
  },
  {
    id: "p-anker-maggo-10k",
    name: "Pin dự phòng từ tính Anker MagGo 10.000mAh Qi2 15W",
    category: "Sạc và cáp",
    subCategory: "Pin dự phòng",
    brand: "Anker",
    price: 1350000,
    image: img("Anker MagGo 10K Qi2", "0f172a", "34d399"),
    port: "MagSafe",
    powerW: 27,
    magSafe: true,
    specs: {
      "Dung lượng (mAh)": "10000 mAh",
      "Công suất không dây (W)": "15 W (Qi2 / MagSafe)",
      "Công suất có dây (W)": "27 W (USB-C)",
      "Khối lượng (g)": "250 g",
      "Màn hình hiển thị": "LCD báo % pin"
    },
    compatibleDevices: ["iPhone 16 Pro Max", "iPhone 14"],
    labels: ["Sản phẩm mới", "Bán chạy"],
    stock: 12
  },
  {
    id: "p-magsafe-pad",
    name: "Đế sạc không dây Baseus Swan 2-in-1 MagSafe 15W",
    category: "Sạc và cáp",
    subCategory: "Sạc không dây",
    brand: "Baseus",
    price: 690000,
    image: img("Đế sạc MagSafe 15W"),
    port: "MagSafe",
    powerW: 15,
    magSafe: true,
    specs: {
      "Công suất tối đa (W)": "15 W",
      "Chuẩn sạc": "MagSafe / Qi",
      "Cổng cấp nguồn": "USB-C",
      "Khối lượng (g)": "265 g"
    },
    compatibleDevices: ["iPhone 16 Pro Max", "iPhone 14"],
    labels: ["Khuyến mãi"],
    stock: 9
  },
  // --- PHỤ KIỆN ĐIỆN THOẠI (2 Ốp lưng cùng danh mục con) ---
  {
    id: "p-case-spigen-16pm",
    name: "Ốp lưng Spigen Ultra Hybrid MagFit iPhone 16 Pro Max",
    category: "Phụ kiện điện thoại",
    subCategory: "Ốp lưng",
    brand: "Spigen",
    price: 590000,
    image: img("Spigen 16 Pro Max", "1e1b4b", "c4b5fd"),
    port: "MagSafe",
    powerW: 0,
    magSafe: true,
    targetScreenInch: 6.9,
    specs: {
      "Dòng máy vừa khít": "iPhone 16 Pro Max (6.9 inch)",
      "Vòng từ tính MagSafe": "Có",
      "Chất liệu": "PC cứng + Viền TPU chống ố",
      "Chuẩn chống sốc": "Air Cushion Military Grade",
      "Độ dày (mm)": "1.8 mm"
    },
    compatibleDevices: ["iPhone 16 Pro Max"],
    labels: ["Sản phẩm mới"],
    stock: 20
  },
  {
    id: "p-case-esr-16pm",
    name: "Ốp lưng ESR Classic Kickstand Halolock iPhone 16 Pro Max",
    category: "Phụ kiện điện thoại",
    subCategory: "Ốp lưng",
    brand: "ESR",
    price: 450000,
    image: img("ESR Kickstand 16PM", "312e81", "a5b4fc"),
    port: "MagSafe",
    powerW: 0,
    magSafe: true,
    targetScreenInch: 6.9,
    specs: {
      "Dòng máy vừa khít": "iPhone 16 Pro Max (6.9 inch)",
      "Vòng từ tính MagSafe": "Có (Chân đế gập quanh camera)",
      "Chất liệu": "Acrylic chống trầy + Viền TPU",
      "Chuẩn chống sốc": "Góc chống sốc Air-Guard",
      "Độ dày (mm)": "2.1 mm"
    },
    compatibleDevices: ["iPhone 16 Pro Max"],
    labels: ["Khuyến mãi"],
    stock: 14
  },
  // --- ÂM THANH (2 Tai nghe Bluetooth cùng danh mục con) ---
  {
    id: "p-earbuds-anker",
    name: "Tai nghe Bluetooth Anker Soundcore Liberty 4 NC",
    category: "Âm thanh",
    subCategory: "Tai nghe Bluetooth",
    brand: "Anker",
    price: 1890000,
    image: img("Soundcore Liberty 4 NC", "064e3b", "6ee7b7"),
    port: "Bluetooth",
    powerW: 0,
    magSafe: false,
    specs: {
      "Chuẩn kết nối": "Bluetooth 5.3 (LDAC)",
      "Chống ồn chủ động": "Adaptive ANC 2.0",
      "Thời lượng pin tai nghe (giờ)": "10 giờ",
      "Tổng pin kèm hộp (giờ)": "50 giờ",
      "Chuẩn kháng nước": "IPX4"
    },
    compatibleDevices: [
      "iPhone 16 Pro Max",
      "iPhone 14",
      "Samsung Galaxy S24 Ultra",
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Bán chạy"],
    stock: 16
  },
  {
    id: "p-earbuds-sony",
    name: "Tai nghe Bluetooth Sony WF-C700N",
    category: "Âm thanh",
    subCategory: "Tai nghe Bluetooth",
    brand: "Sony",
    price: 2190000,
    image: img("Sony WF-C700N", "022c22", "a7f3d0"),
    port: "Bluetooth",
    powerW: 0,
    magSafe: false,
    specs: {
      "Chuẩn kết nối": "Bluetooth 5.2 (AAC/SBC)",
      "Chống ồn chủ động": "Digital ANC",
      "Thời lượng pin tai nghe (giờ)": "7.5 giờ",
      "Tổng pin kèm hộp (giờ)": "15 giờ",
      "Chuẩn kháng nước": "IPX4"
    },
    compatibleDevices: [
      "iPhone 16 Pro Max",
      "iPhone 14",
      "Samsung Galaxy S24 Ultra",
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Khuyến mãi"],
    stock: 7
  },
  // --- PHỤ KIỆN MÁY TÍNH (2 Hub chuyển đổi cùng danh mục con + 1 Chuột) ---
  {
    id: "p-hub-ugreen-6in1",
    name: "Hub chuyển đổi Ugreen Revodok USB-C 6-in-1 HDMI 4K60Hz",
    category: "Phụ kiện máy tính",
    subCategory: "Hub chuyển đổi",
    brand: "Ugreen",
    price: 650000,
    image: img("Ugreen Hub 6-in-1", "334155", "f8fafc"),
    port: "USB-C",
    powerW: 100,
    magSafe: false,
    specs: {
      "Cổng đầu vào": "USB-C",
      "Xuất hình ảnh": "HDMI 4K@60Hz",
      "Sạc truyền qua PD (W)": "100 W",
      "Cổng USB dữ liệu": "2x USB-A 3.0 + 1x USB-C 3.0",
      "Khe đọc thẻ": "SD / MicroSD"
    },
    compatibleDevices: [
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Bán chạy"],
    stock: 22
  },
  {
    id: "p-hub-baseus-8in1",
    name: "Hub chuyển đổi Baseus Metal Gleam USB-C 8-in-1 LAN Gigabit",
    category: "Phụ kiện máy tính",
    subCategory: "Hub chuyển đổi",
    brand: "Baseus",
    price: 890000,
    image: img("Baseus Hub 8-in-1", "1e293b", "e2e8f0"),
    port: "USB-C",
    powerW: 100,
    magSafe: false,
    specs: {
      "Cổng đầu vào": "USB-C",
      "Xuất hình ảnh": "HDMI 4K@30Hz",
      "Sạc truyền qua PD (W)": "100 W",
      "Cổng USB dữ liệu": "3x USB-A 3.0 + RJ45 1Gbps",
      "Khe đọc thẻ": "SD / MicroSD"
    },
    compatibleDevices: [
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Sản phẩm mới"],
    stock: 11
  },
  {
    id: "p-mouse-logi",
    name: "Chuột không dây Logitech MX Anywhere 3S",
    category: "Phụ kiện máy tính",
    subCategory: "Chuột",
    brand: "Logitech",
    price: 1690000,
    image: img("Logitech MX Anywhere 3S"),
    port: "Bluetooth",
    powerW: 0,
    magSafe: false,
    specs: {
      "Cảm biến (DPI)": "8000 DPI Darkfield",
      "Chuẩn kết nối": "Bluetooth LE / Logi Bolt",
      "Cổng sạc pin": "USB-C",
      "Khối lượng (g)": "99 g"
    },
    compatibleDevices: [
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Bán chạy"],
    stock: 13
  },
  // --- LƯU TRỮ (1 SSD còn hàng + 1 USB hết hàng để kiểm thử bộ lọc Còn hàng) ---
  {
    id: "p-ssd-sandisk-1tb",
    name: "Ổ cứng di động SSD SanDisk Extreme Portable 1TB USB-C",
    category: "Lưu trữ",
    subCategory: "Ổ cứng di động",
    brand: "SanDisk",
    price: 2650000,
    image: img("SanDisk SSD 1TB", "451a03", "fdba74"),
    port: "USB-C",
    powerW: 0,
    magSafe: false,
    specs: {
      "Dung lượng": "1 TB",
      "Tốc độ đọc (MB/s)": "1050 MB/s",
      "Tốc độ ghi (MB/s)": "1000 MB/s",
      "Cổng kết nối": "USB-C 3.2 Gen 2",
      "Kháng bụi/nước": "IP65"
    },
    compatibleDevices: [
      "iPhone 16 Pro Max",
      "Samsung Galaxy S24 Ultra",
      "iPad Air M2 11 inch",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Sản phẩm mới", "Khuyến mãi"],
    stock: 8
  },
  {
    id: "p-usb-kingston-128",
    name: "USB Dual Kingston DataTraveler Duo 128GB (USB-A & USB-C)",
    category: "Lưu trữ",
    subCategory: "USB",
    brand: "Kingston",
    price: 260000,
    image: img("Kingston USB 128GB (Hết hàng)", "475569", "cbd5e1"),
    port: "USB-C",
    powerW: 0,
    magSafe: false,
    specs: {
      "Dung lượng": "128 GB",
      "Chuẩn giao tiếp": "USB 3.2 Gen 1 (USB-C + USB-A)",
      "Khối lượng (g)": "10 g"
    },
    compatibleDevices: [
      "iPhone 16 Pro Max",
      "Samsung Galaxy S24 Ultra",
      "MacBook Air M3 13.6 inch",
      "Laptop Windows Ultrabook 14 inch"
    ],
    labels: ["Bán chạy"],
    stock: 0
  }
];
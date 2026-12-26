export const CATEGORIES = [
  {
    slug: "phu-kien-dien-thoai",
    name: "Phụ kiện điện thoại",
    icon: "bi-phone",
    subs: [
      { slug: "op-lung", name: "Ốp lưng" },
      { slug: "kinh-cuong-luc", name: "Kính cường lực" },
      { slug: "gia-do", name: "Giá đỡ" }
    ]
  },
  {
    slug: "sac-va-cap",
    name: "Sạc và cáp",
    icon: "bi-lightning-charge",
    subs: [
      { slug: "cu-sac", name: "Củ sạc" },
      { slug: "cap-sac", name: "Cáp sạc" },
      { slug: "pin-du-phong", name: "Pin dự phòng" },
      { slug: "sac-khong-day", name: "Sạc không dây" }
    ]
  },
  {
    slug: "am-thanh",
    name: "Âm thanh",
    icon: "bi-earbuds",
    subs: [
      { slug: "tai-nghe-co-day", name: "Tai nghe có dây" },
      { slug: "tai-nghe-bluetooth", name: "Tai nghe Bluetooth" },
      { slug: "loa-mini", name: "Loa mini" }
    ]
  },
  {
    slug: "phu-kien-may-tinh",
    name: "Phụ kiện máy tính",
    icon: "bi-laptop",
    subs: [
      { slug: "chuot", name: "Chuột" },
      { slug: "ban-phim", name: "Bàn phím" },
      { slug: "lot-chuot", name: "Lót chuột" },
      { slug: "hub-chuyen-doi", name: "Hub chuyển đổi" },
      { slug: "webcam", name: "Webcam" }
    ]
  },
  {
    slug: "luu-tru",
    name: "Lưu trữ",
    icon: "bi-device-ssd",
    subs: [
      { slug: "usb", name: "USB" },
      { slug: "the-nho", name: "Thẻ nhớ" },
      { slug: "o-cung-di-dong", name: "Ổ cứng di động" }
    ]
  }
];

export const PRODUCT_TAGS = {
  new: { label: "Mới", badgeClass: "badge-new-pill" },
  bestseller: { label: "Đề cử", badgeClass: "badge-recommend" },
  sale: { label: "Flash Sale", badgeClass: "badge-discount" }
};

export const STORE_VOUCHERS = [
  { code: "TECHPAY10K", title: "Giảm 10.000₫", cond: "Áp dụng cho mọi đơn hàng 1 chạm", minOrder: 0 },
  { code: "FREESHIP500", title: "Giảm ship 15.000₫", cond: "Cho đơn từ 500.000₫", minOrder: 500000 },
  { code: "TECHPRO50K", title: "Giảm 50.000₫", cond: "Cho đơn từ 1.200.000₫", minOrder: 1200000 },
  { code: "GANPRIME100", title: "Giảm 100.000₫", cond: "Cho đơn từ 2.000.000₫", minOrder: 2000000 }
];

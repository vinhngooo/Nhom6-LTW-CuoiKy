// TV1 – Bảng toạ độ địa danh cho bản đồ "Bản đồ đã đi" trên trang cá nhân.
// Bài viết chỉ lưu địa điểm dạng chữ (VD "Phố cổ Hội An, Quảng Nam"), nên server tra tên trong bảng này
// để lấy toạ độ, không phải gọi dịch vụ bản đồ bên ngoài.
//
// Mỗi dòng: [tên hiển thị, vĩ độ, kinh độ, các cách viết khác (không dấu, chữ thường)].
// Ưu tiên địa danh cụ thể (SPOTS) hơn tên tỉnh (PROVINCES): "Sa Pa, Lào Cai" -> Sa Pa.
// Tỉnh ghi theo tên quen dùng khi đi du lịch (trước sáp nhập 2025), toạ độ là trung tâm tỉnh lỵ.

const SPOTS = [
  // Miền Bắc
  ['Sa Pa', 22.3364, 103.8438, ['sa pa', 'sapa']],
  ['Fansipan', 22.3033, 103.775, ['fansipan', 'phan xi pang']],
  ['Bắc Hà', 22.5367, 104.29, ['bac ha']],
  ['Đồng Văn', 23.2786, 105.3631, ['dong van']],
  ['Mèo Vạc', 23.1597, 105.4072, ['meo vac']],
  ['Mã Pí Lèng', 23.2296, 105.4097, ['ma pi leng']],
  ['Lũng Cú', 23.3636, 105.317, ['lung cu']],
  ['Hồ Ba Bể', 22.4167, 105.6167, ['ba be', 'ho ba be']],
  ['Thác Bản Giốc', 22.855, 106.724, ['ban gioc', 'thac ban gioc']],
  ['Mù Cang Chải', 21.85, 104.0833, ['mu cang chai']],
  ['Mộc Châu', 20.8406, 104.6292, ['moc chau']],
  ['Tà Xùa', 21.32, 104.48, ['ta xua']],
  ['Mai Châu', 20.66, 105.08, ['mai chau']],
  ['Tam Đảo', 21.458, 105.647, ['tam dao']],
  ['Hạ Long', 20.9101, 107.1839, ['ha long', 'halong', 'vinh ha long']],
  ['Cô Tô', 20.9833, 107.7667, ['co to']],
  ['Yên Tử', 21.155, 106.718, ['yen tu']],
  ['Móng Cái', 21.524, 107.966, ['mong cai']],
  ['Cát Bà', 20.727, 107.048, ['cat ba']],
  ['Tràng An', 20.2575, 105.8961, ['trang an']],
  ['Tam Cốc', 20.2153, 105.9372, ['tam coc']],
  ['Bái Đính', 20.2744, 105.865, ['bai dinh', 'chua bai dinh']],
  // Miền Trung
  ['Sầm Sơn', 19.74, 105.9, ['sam son']],
  ['Pù Luông', 20.46, 105.2, ['pu luong']],
  ['Cửa Lò', 18.8167, 105.7167, ['cua lo']],
  ['Phong Nha', 17.5917, 106.2833, ['phong nha', 'ke bang', 'phong nha ke bang']],
  ['Sơn Đoòng', 17.4567, 106.2878, ['son doong', 'hang son doong']],
  ['Huế', 16.4637, 107.5909, ['hue', 'co do hue', 'thua thien hue']],
  ['Bà Nà Hills', 15.9977, 107.988, ['ba na', 'ba na hills']],
  ['Hội An', 15.8801, 108.338, ['hoi an', 'pho co hoi an']],
  ['Mỹ Sơn', 15.764, 108.124, ['my son', 'thanh dia my son']],
  ['Cù Lao Chàm', 15.95, 108.5167, ['cu lao cham']],
  ['Lý Sơn', 15.38, 109.1167, ['ly son', 'dao ly son']],
  ['Quy Nhơn', 13.7765, 109.2237, ['quy nhon', 'ky co', 'eo gio']],
  ['Gành Đá Đĩa', 13.3561, 109.295, ['ganh da dia']],
  ['Nha Trang', 12.2388, 109.1967, ['nha trang']],
  ['Măng Đen', 14.61, 108.28, ['mang den']],
  ['Đà Lạt', 11.9404, 108.4583, ['da lat', 'dalat']],
  ['Bảo Lộc', 11.548, 107.8077, ['bao loc']],
  ['Mũi Né', 10.9333, 108.287, ['mui ne']],
  // Miền Nam
  ['Vũng Tàu', 10.346, 107.0843, ['vung tau', 'ba ria vung tau', 'brvt']],
  ['Côn Đảo', 8.6833, 106.6, ['con dao']],
  ['Núi Bà Đen', 11.3735, 106.1693, ['nui ba den']],
  ['Cần Giờ', 10.4111, 106.9536, ['can gio']],
  ['Phú Quốc', 10.2899, 103.984, ['phu quoc', 'dao phu quoc']],
  ['Hà Tiên', 10.3833, 104.4833, ['ha tien']],
  ['Đất Mũi', 8.6153, 104.7181, ['dat mui', 'mui ca mau']],
  // Nước ngoài hay gặp
  ['Bangkok', 13.7563, 100.5018, ['bangkok', 'bang coc']],
  ['Chiang Mai', 18.7883, 98.9853, ['chiang mai']],
  ['Phuket', 7.8804, 98.3923, ['phuket']],
  ['Pattaya', 12.9236, 100.8825, ['pattaya']],
  ['Singapore', 1.3521, 103.8198, ['singapore']],
  ['Kuala Lumpur', 3.139, 101.6869, ['kuala lumpur']],
  ['Bali', -8.4095, 115.1889, ['bali']],
  ['Siem Reap', 13.3633, 103.8564, ['siem reap', 'angkor', 'angkor wat']],
  ['Phnom Penh', 11.5564, 104.9282, ['phnom penh', 'nam vang']],
  ['Luang Prabang', 19.8856, 102.1347, ['luang prabang']],
  ['Viêng Chăn', 17.9757, 102.6331, ['vientiane', 'vieng chan']],
  ['Seoul', 37.5665, 126.978, ['seoul']],
  ['Busan', 35.1796, 129.0756, ['busan']],
  ['Jeju', 33.4996, 126.5312, ['jeju']],
  ['Tokyo', 35.6762, 139.6503, ['tokyo']],
  ['Osaka', 34.6937, 135.5023, ['osaka']],
  ['Kyoto', 35.0116, 135.7681, ['kyoto']],
  ['Đài Bắc', 25.033, 121.5654, ['taipei', 'dai bac']],
  ['Hồng Kông', 22.3193, 114.1694, ['hong kong', 'huong cang']],
  ['Thượng Hải', 31.2304, 121.4737, ['shanghai', 'thuong hai']],
  ['Bắc Kinh', 39.9042, 116.4074, ['beijing', 'bac kinh']],
  ['Manila', 14.5995, 120.9842, ['manila']],
  ['Dubai', 25.2048, 55.2708, ['dubai']],
  ['Paris', 48.8566, 2.3522, ['paris']],
  ['London', 51.5072, -0.1276, ['london', 'luan don']],
  ['Sydney', -33.8688, 151.2093, ['sydney']],
];

const PROVINCES = [
  ['Hà Nội', 21.0285, 105.8542, ['ha noi', 'hanoi', 'thu do ha noi']],
  ['TP. Hồ Chí Minh', 10.7769, 106.7009, ['ho chi minh', 'tp hcm', 'tphcm', 'hcm', 'sai gon', 'saigon']],
  ['Hải Phòng', 20.8449, 106.6881, ['hai phong']],
  ['Đà Nẵng', 16.0544, 108.2022, ['da nang', 'danang']],
  ['Cần Thơ', 10.0452, 105.7469, ['can tho']],
  ['An Giang', 10.3864, 105.4352, ['an giang', 'long xuyen', 'chau doc']],
  ['Bắc Giang', 21.2731, 106.1946, ['bac giang']],
  ['Bắc Kạn', 22.147, 105.8348, ['bac kan', 'bac can']],
  ['Bạc Liêu', 9.2941, 105.7278, ['bac lieu']],
  ['Bắc Ninh', 21.1861, 106.0763, ['bac ninh']],
  ['Bến Tre', 10.2434, 106.3756, ['ben tre']],
  ['Bình Định', 13.782, 109.2194, ['binh dinh']],
  ['Bình Dương', 10.9804, 106.6519, ['binh duong', 'thu dau mot']],
  ['Bình Phước', 11.5349, 106.8832, ['binh phuoc', 'dong xoai']],
  ['Bình Thuận', 10.9289, 108.1021, ['binh thuan', 'phan thiet']],
  ['Cà Mau', 9.1769, 105.1524, ['ca mau']],
  ['Cao Bằng', 22.6657, 106.257, ['cao bang']],
  ['Đắk Lắk', 12.6667, 108.05, ['dak lak', 'daklak', 'dac lac', 'buon ma thuot', 'buon me thuot']],
  ['Đắk Nông', 12.0045, 107.6907, ['dak nong', 'gia nghia']],
  ['Điện Biên', 21.386, 103.023, ['dien bien', 'dien bien phu']],
  ['Đồng Nai', 10.9574, 106.8427, ['dong nai', 'bien hoa']],
  ['Đồng Tháp', 10.46, 105.6329, ['dong thap', 'cao lanh', 'sa dec']],
  ['Gia Lai', 13.9833, 108.0, ['gia lai', 'pleiku']],
  ['Hà Giang', 22.8233, 104.9836, ['ha giang']],
  ['Hà Nam', 20.5411, 105.9139, ['ha nam', 'phu ly']],
  ['Hà Tĩnh', 18.3428, 105.9057, ['ha tinh']],
  ['Hải Dương', 20.9373, 106.3146, ['hai duong']],
  ['Hậu Giang', 9.7845, 105.4701, ['hau giang', 'vi thanh']],
  ['Hòa Bình', 20.8172, 105.3376, ['hoa binh']],
  ['Hưng Yên', 20.6464, 106.0511, ['hung yen']],
  ['Khánh Hòa', 12.2388, 109.1967, ['khanh hoa']],
  ['Kiên Giang', 10.0125, 105.0809, ['kien giang', 'rach gia']],
  ['Kon Tum', 14.3497, 108.0005, ['kon tum']],
  ['Lai Châu', 22.3964, 103.4582, ['lai chau']],
  ['Lâm Đồng', 11.9404, 108.4583, ['lam dong']],
  ['Lạng Sơn', 21.8537, 106.7615, ['lang son']],
  ['Lào Cai', 22.4856, 103.9707, ['lao cai']],
  ['Long An', 10.5359, 106.4137, ['long an', 'tan an']],
  ['Nam Định', 20.42, 106.1683, ['nam dinh']],
  ['Nghệ An', 18.6796, 105.6813, ['nghe an', 'tp vinh', 'thanh pho vinh']],
  ['Ninh Bình', 20.2506, 105.9745, ['ninh binh']],
  ['Ninh Thuận', 11.5643, 108.9886, ['ninh thuan', 'phan rang']],
  ['Phú Thọ', 21.3227, 105.4019, ['phu tho', 'viet tri']],
  ['Phú Yên', 13.0882, 109.3149, ['phu yen', 'tuy hoa']],
  ['Quảng Bình', 17.4687, 106.6227, ['quang binh', 'dong hoi']],
  ['Quảng Nam', 15.5736, 108.474, ['quang nam', 'tam ky']],
  ['Quảng Ngãi', 15.1214, 108.8044, ['quang ngai']],
  ['Quảng Ninh', 20.9101, 107.1839, ['quang ninh']],
  ['Quảng Trị', 16.8163, 107.1003, ['quang tri', 'dong ha']],
  ['Sóc Trăng', 9.6025, 105.9739, ['soc trang']],
  ['Sơn La', 21.3256, 103.9188, ['son la']],
  ['Tây Ninh', 11.31, 106.0983, ['tay ninh']],
  ['Thái Bình', 20.4463, 106.3366, ['thai binh']],
  ['Thái Nguyên', 21.5942, 105.8482, ['thai nguyen']],
  ['Thanh Hóa', 19.8067, 105.7852, ['thanh hoa']],
  ['Tiền Giang', 10.36, 106.36, ['tien giang', 'my tho']],
  ['Trà Vinh', 9.9347, 106.3453, ['tra vinh']],
  ['Tuyên Quang', 21.8236, 105.214, ['tuyen quang']],
  ['Vĩnh Long', 10.2538, 105.9722, ['vinh long']],
  ['Vĩnh Phúc', 21.3089, 105.6049, ['vinh phuc', 'vinh yen']],
  ['Yên Bái', 21.7229, 104.9113, ['yen bai']],
];

// "Phố cổ Hội An, Quảng Nam!" -> "pho co hoi an quang nam"
export const normalizePlace = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const toEntries = (rows) => rows.map(([name, lat, lng, aliases]) => ({ name, lat, lng, aliases }));
const TIERS = [toEntries(SPOTS), toEntries(PROVINCES)];

// So khớp nguyên từ: "an giang" không khớp nhầm vào giữa "tan giang"
const containsWords = (haystack, words) => ` ${haystack} `.includes(` ${words} `);

/**
 * Tìm toạ độ cho một chuỗi địa điểm người dùng tự gõ.
 * Trả về { name, lat, lng } hoặc null nếu không nhận ra địa danh nào.
 * Trong cùng một nhóm, cách viết dài hơn thắng ("ba ria vung tau" hơn "vung tau").
 */
export const findPlaceCoords = (location) => {
  const text = normalizePlace(location);
  if (!text) return null;

  for (const entries of TIERS) {
    let best = null;
    let bestLength = 0;
    entries.forEach((entry) => {
      entry.aliases.forEach((alias) => {
        if (alias.length > bestLength && containsWords(text, alias)) {
          best = entry;
          bestLength = alias.length;
        }
      });
    });
    if (best) return { name: best.name, lat: best.lat, lng: best.lng };
  }
  return null;
};

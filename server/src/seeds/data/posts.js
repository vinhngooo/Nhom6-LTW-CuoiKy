import Post from '../../models/Post.js';
import { randomInt } from '../random.js';

const POST_COUNT = 50;
const GAP_HOURS = 29;
const DAY_MS = 24 * 60 * 60 * 1000;
const KHOA_POSTS = new Set([11, 37]);

const PLACES = [
  { full: 'Phố cổ Hội An, Quảng Nam', short: 'Hội An', tag: 'hoian' },
  { full: 'Sa Pa, Lào Cai', short: 'Sa Pa', tag: 'sapa' },
  { full: 'Đà Lạt, Lâm Đồng', short: 'Đà Lạt', tag: 'dalat' },
  { full: 'Đảo Phú Quốc, Kiên Giang', short: 'Phú Quốc', tag: 'phuquoc' },
  { full: 'Vịnh Hạ Long, Quảng Ninh', short: 'Hạ Long', tag: 'halong' },
  { full: 'Đồng Văn, Hà Giang', short: 'Đồng Văn', tag: 'dongvan' },
  { full: 'Tràng An, Ninh Bình', short: 'Tràng An', tag: 'trangan' },
  { full: 'Cố đô Huế, Thừa Thiên Huế', short: 'Huế', tag: 'hue' },
  { full: 'Nha Trang, Khánh Hòa', short: 'Nha Trang', tag: 'nhatrang' },
  { full: 'Côn Đảo, Bà Rịa - Vũng Tàu', short: 'Côn Đảo', tag: 'condao' },
  { full: 'Mộc Châu, Sơn La', short: 'Mộc Châu', tag: 'mocchau' },
  { full: 'Đà Nẵng', short: 'Đà Nẵng', tag: 'danang' },
  { full: 'Quy Nhơn, Bình Định', short: 'Quy Nhơn', tag: 'quynhon' },
  { full: 'Mũi Né, Bình Thuận', short: 'Mũi Né', tag: 'muine' },
  { full: 'Đảo Cát Bà, Hải Phòng', short: 'Cát Bà', tag: 'catba' },
  { full: 'Phong Nha, Quảng Bình', short: 'Phong Nha', tag: 'phongnha' },
  { full: 'Hà Nội', short: 'Hà Nội', tag: 'hanoi' },
  { full: 'Bangkok, Thái Lan', short: 'Bangkok', tag: 'bangkok' },
  { full: 'Seoul, Hàn Quốc', short: 'Seoul', tag: 'seoul' },
  { full: 'Tokyo, Nhật Bản', short: 'Tokyo', tag: 'tokyo' },
];

const TEMPLATES = [
  {
    title: 'Cuối tuần chậm rãi ở {short}',
    paragraphs: [
      'Mình đến {place} vào một sáng thứ Sáu, khi mọi thứ còn đang thức dậy. Chuyến đi không có lịch trình dày đặc, chỉ có vài dự định nhỏ: đi bộ thật nhiều, ăn thật ngon và để máy ảnh quyết định nên dừng chân ở đâu.',
      'Buổi chiều mình ngồi lại ở một quán nhỏ ven đường, gọi ly nước rồi ngắm người ta đi qua. Chỉ cần ngồi yên như vậy cũng đủ thấy {short} có nhịp sống riêng, rất khác với sự vội vã mình quen mỗi ngày.',
      'Tối đến mình hỏi người bán hàng gần chỗ ở xem nên ăn gì, và đó hóa ra là bữa ăn nhớ nhất cả chuyến. Món không cầu kỳ nhưng ăn xong là muốn quay lại ngay hôm sau.',
      'Nếu bạn đang cần một chuyến đi để thở, hãy thử dành hai ngày cho {short}. Mang ít đồ thôi, phần còn lại cứ để chuyến đi lo.',
    ],
    tags: ['cuoituan', 'chamrai', 'nhatky'],
  },
  {
    title: '{short} 3 ngày 2 đêm: lịch trình mình đã đi',
    paragraphs: [
      'Đây là lịch trình 3 ngày 2 đêm ở {place} mà mình đã đi thử, ghi lại để bạn nào cần có thể tham khảo. Mình ưu tiên đi chậm, mỗi ngày chỉ chọn một hai điểm chính để không bị mệt.',
      'Ngày đầu mình đến nơi, nhận phòng rồi đi dạo quanh khu gần chỗ ở để làm quen đường. Buổi tối ăn nhẹ và đi ngủ sớm để hôm sau có sức.',
      'Ngày thứ hai là ngày dài nhất: dậy sớm, đi những điểm nổi tiếng khi còn ít người, trưa nghỉ lại một quán mát, chiều mới đi tiếp. Cách chia này giúp mình tránh được cảnh đông đúc.',
      'Ngày cuối mình chỉ đi chợ, mua quà rồi ra bến xe. Nhìn lại thì 3 ngày vừa đủ cho {short}, nhưng nếu có thêm một ngày mình vẫn sẽ không thấy thừa.',
    ],
    tags: ['lichtrinh', 'review', 'dulich'],
  },
  {
    title: 'Ăn gì ở {short}? Những món mình nhớ mãi',
    paragraphs: [
      'Với mình, đi đâu cũng phải ăn cho đã, và {place} là một chuyến ăn rất đáng nhớ. Mình không theo danh sách quán nổi tiếng mà hỏi người địa phương, kết quả thú vị hơn mong đợi.',
      'Bữa sáng là thứ mình thích nhất: quán nhỏ, bàn ghế thấp, người bán nhớ mặt khách sau lần ghé thứ hai. Giá hợp lý, phần ăn đầy đặn và nước chấm đúng kiểu nhà làm.',
      'Buổi tối mình thử vài món ăn vặt ở khu chợ đêm, vừa đi vừa ăn. Món nào cũng nhỏ nhưng ăn một vòng là no, lại còn được nghe chủ quán kể chuyện.',
      'Lời khuyên của mình: đừng ăn quá no ở bữa đầu tiên, vì ở {short} còn rất nhiều thứ để thử. Ghi lại tên quán ngay khi ăn xong, để sau này còn biết đường quay lại.',
    ],
    tags: ['amthuc', 'anngon', 'review'],
  },
  {
    title: 'Dậy sớm đón bình minh ở {short}',
    paragraphs: [
      'Mình đặt báo thức lúc 5 giờ sáng ở {place} chỉ để xem bình minh, và không hối hận chút nào. Trời còn lạnh, đường còn vắng, nghe được cả tiếng bước chân của chính mình.',
      'Ánh sáng đầu ngày làm mọi thứ dịu lại, từ mái nhà đến những con đường quen thuộc. Mình đứng lâu hơn dự định, chụp vài tấm rồi cất máy để chỉ nhìn bằng mắt.',
      'Trên đường về mình ghé một quán mở cửa sớm, gọi đồ nóng và ngồi nhìn thành phố từ từ sáng lên. Đó là khoảng lặng mình thích nhất trong cả chuyến.',
      'Nếu bạn ở {short} vài ngày, hãy dành một buổi sáng cho việc này. Chỉ mất vài giờ ngủ, nhưng đổi lại là một ngày bắt đầu rất khác.',
    ],
    tags: ['binhminh', 'sangsom', 'chupanh'],
  },
  {
    title: 'Đi {short} với ngân sách gọn nhẹ',
    paragraphs: [
      'Chuyến đi {place} lần này mình đặt mục tiêu chi tiêu thật gọn mà vẫn vui. Sau khi tính lại thì phần lớn tiền nằm ở đi lại và chỗ ở, còn ăn uống ở đây khá dễ chịu.',
      'Mình đặt chỗ ở sớm để có giá tốt, chọn nơi cách trung tâm một đoạn ngắn nhưng đi lại thuận tiện. Việc này tiết kiệm được kha khá mà không phải hy sinh sự thoải mái.',
      'Với ăn uống, mình xen kẽ giữa quán bình dân và một bữa ngon trong ngày. Còn tham quan thì chọn những chỗ miễn phí hoặc vé rẻ, vì đi bộ ngắm phố cũng đã thú vị rồi.',
      'Tổng kết lại, một chuyến đi {short} không nhất thiết phải tốn kém. Quan trọng là biết mình muốn gì và đừng ngại hỏi giá trước khi dùng dịch vụ.',
    ],
    tags: ['tietkiem', 'budget', 'kinhnghiem'],
  },
  {
    title: 'Chuyện nhỏ trong chuyến đi {short}',
    paragraphs: [
      'Chuyến đi {place} của mình bắt đầu bằng một sự cố nhỏ: lỡ chuyến xe đầu tiên và phải đợi gần hai tiếng. Lúc đó mình khá bực, nhưng giờ nhớ lại thì đó lại là phần thú vị nhất.',
      'Trong lúc chờ mình bắt chuyện với một bác ngồi cạnh, bác kể về nơi này, về những mùa mà bác thích và quán mà bác hay ghé. Từ đó mình có một danh sách địa điểm không có trên mạng.',
      'Những điều bất ngờ như vậy khiến chuyến đi có hồn hơn bất kỳ lịch trình nào. Mình học được cách để trống một khoảng trong kế hoạch cho những chuyện không định trước.',
      'Cảm ơn {short} vì đã cho mình một câu chuyện để kể lại. Lần sau mình sẽ vẫn đi chậm như vậy.',
    ],
    tags: ['chuyennho', 'nhatky', 'kyniem'],
  },
  {
    title: 'Đi một mình ở {short}: nên hay không?',
    paragraphs: [
      'Đây là lần đầu mình đi {place} một mình, và câu trả lời của mình là nên thử ít nhất một lần. Mình lo nhất là cảm giác cô đơn, nhưng thực tế lại thấy tự do nhiều hơn.',
      'Đi một mình nghĩa là mình được chọn mọi thứ: giờ dậy, quán ăn, quãng đường, chỗ ngồi lâu hay mau. Không phải thỏa hiệp với ai, cũng không phải giải thích vì sao muốn dừng lại ngắm một góc phố.',
      'Mình giữ vài thói quen an toàn: báo lịch trình cho người nhà, chọn chỗ ở có đánh giá tốt, tránh về khuya ở nơi vắng. Những điều này không tốn công nhưng giúp mình yên tâm hơn.',
      'Nếu bạn đang phân vân, {short} là nơi khá dễ để bắt đầu. Cứ đi, rồi bạn sẽ biết mình thích đi một mình hay muốn rủ thêm bạn đồng hành.',
    ],
    tags: ['dimotminh', 'solo', 'kinhnghiem'],
  },
  {
    title: 'Cà phê và những góc yên tĩnh ở {short}',
    paragraphs: [
      'Mỗi lần đến một nơi mới mình đều tìm quán cà phê để ngồi, và ở {place} mình tìm được vài chỗ rất dễ chịu. Không cần quá nổi tiếng, chỉ cần có chỗ ngồi thoải mái và không gian đủ yên.',
      'Quán mình thích nhất nằm trong một con hẻm nhỏ, ghế gỗ, ánh sáng tự nhiên và nhạc nhẹ. Mình ngồi đó cả buổi sáng, đọc được mấy chục trang sách và viết xong nhật ký của hôm trước.',
      'Ngoài quán, mình còn thích những góc công cộng như ghế đá dưới tán cây hay bậc thềm nhìn ra đường. Ngồi ở đó một lúc, bạn sẽ thấy {short} chậm lại theo cách rất riêng.',
      'Gợi ý của mình: mang theo một cuốn sách hoặc cuốn sổ, đừng lên lịch quá chặt trong ngày. Một buổi chiều rảnh đôi khi đáng giá hơn năm điểm tham quan.',
    ],
    tags: ['caphe', 'yentinh', 'chill'],
  },
  {
    title: '{short} mùa này có gì?',
    paragraphs: [
      'Mình đến {place} đúng vào dịp mà nhiều người bảo là không phải mùa đẹp nhất, và thật ra vẫn có rất nhiều thứ để thích. Ít đông đúc hơn, giá dễ chịu hơn và mình chủ động được lịch đi.',
      'Thời tiết là thứ cần để ý nhất: mình mang theo áo mưa mỏng, giày dễ khô và một túi chống nước cho đồ điện tử. Chuẩn bị xong rồi thì trời thế nào cũng không làm mình mất hứng.',
      'Mỗi mùa ở {short} cho một vẻ riêng: màu của bầu trời, mùi của không khí, món ăn bán nhiều ở chợ. Đi vào mùa không quen khiến mình nhìn thấy những điều khách du lịch thường bỏ lỡ.',
      'Vậy nên đừng chờ đến mùa hoàn hảo mới đi. Có khi chuyến đi đẹp nhất lại đến từ ngày bạn không kỳ vọng nhiều.',
    ],
    tags: ['thoitiet', 'muadep', 'kinhnghiem'],
  },
  {
    title: 'Hành trang cho chuyến đi {short}',
    paragraphs: [
      'Sau vài lần đóng gói quá nhiều, chuyến đi {place} này mình quyết tâm mang thật gọn. Một ba lô vừa, ba bộ đồ dễ phối và vài thứ thật sự cần thiết là đủ.',
      'Những món mình luôn mang: sạc dự phòng, một chai nước, áo khoác mỏng, thuốc cá nhân và bản sao giấy tờ. Mấy thứ nhỏ này hay bị quên nhưng lại cứu mình nhiều lần.',
      'Mình để thêm một khoảng trống trong ba lô cho quà và đồ mua dọc đường. Giày thì chọn đôi đã đi quen, vì ở {short} mình đi bộ rất nhiều và không muốn phồng chân.',
      'Đồ mang theo ít thì lúc di chuyển nhẹ, lúc nhận phòng nhanh và lúc về cũng đỡ mệt. Bạn thử một lần sẽ thấy khác ngay.',
    ],
    tags: ['hanhtrang', 'chuanbi', 'meovat'],
  },
  {
    title: 'Nhật ký ảnh: {short} qua ống kính điện thoại',
    paragraphs: [
      'Mình không có máy ảnh xịn, chuyến đi {place} này hoàn toàn chụp bằng điện thoại. Và mình nhận ra ảnh đẹp không nằm ở máy, mà ở lúc mình chịu dừng lại nhìn.',
      'Mình hay chụp lúc ánh sáng mềm, đầu giờ sáng hoặc cuối chiều, vì khi đó màu sắc ở {short} đẹp nhất. Giữa trưa mình cất máy đi ăn và nghỉ.',
      'Ngoài cảnh, mình thích chụp những chi tiết nhỏ: bàn tay người bán hàng, tấm biển cũ, bóng người trên tường. Những tấm ảnh đó kể chuyện tốt hơn mọi tấm toàn cảnh.',
      'Về nhà mình chọn ra vài tấm đáng nhớ nhất, in một tấm treo trên bàn làm việc. Mỗi lần nhìn lại là nhớ chuyến đi ở {short}.',
    ],
    tags: ['chupanh', 'nhatkyanh', 'dienthoai'],
  },
  {
    title: 'Quay lại {short} lần thứ hai và thấy khác',
    paragraphs: [
      'Mình quay lại {place} sau gần một năm, tưởng sẽ thấy mọi thứ quen thuộc nhưng hóa ra có nhiều thay đổi. Vài quán cũ đã đóng cửa, vài quán mới mở, và chính mình cũng đi theo kiểu khác.',
      'Lần đầu mình đi theo danh sách, lần này mình đi theo cảm giác. Mình ghé lại chỗ cũ để xem còn nhớ được gì, rồi tình cờ tìm thấy những góc mà lần trước đã đi ngang mà không để ý.',
      'Điều mình thích khi quay lại một nơi là cảm giác được đón như người quen. Người bán hàng nhận ra mình, chỉ đường tận tình và còn hỏi lần này ở mấy ngày.',
      'Có lẽ đi nhiều lần mới hiểu một nơi, và {short} là chỗ mình sẵn sàng quay lại thêm nữa.',
    ],
    tags: ['quaylai', 'kyniem', 'nhatky'],
  },
];

const fill = (text, place) => text.replaceAll('{place}', place.full).replaceAll('{short}', place.short);

const pickAuthors = (users) => {
  const members = users.filter((user) => user.role === 'member' && user.email !== 'khoa@noma.vn');
  const khoa = users.find((user) => user.email === 'khoa@noma.vn');
  let cursor = 0;

  return Array.from({ length: POST_COUNT }, (_, index) => {
    if (khoa && KHOA_POSTS.has(index)) return khoa;
    const author = members[cursor % members.length];
    cursor += 1;
    return author;
  });
};

const buildDoc = (index, author) => {
  const place = PLACES[index % PLACES.length];
  const template = TEMPLATES[index % TEMPLATES.length];
  const paragraphCount = 2 + (index % 3);
  const imageCount = index % 7 === 3 ? 0 : 1 + (Math.floor(index / 3) % 3);

  return {
    title: fill(template.title, place),
    content: template.paragraphs
      .slice(0, paragraphCount)
      .map((paragraph) => fill(paragraph, place))
      .join('\n\n'),
    images: Array.from(
      { length: imageCount },
      (_, photo) => `https://picsum.photos/seed/noma-${index + 1}-${photo + 1}/1200/800`,
    ),
    location: place.full,
    travelDate: new Date(Date.UTC(2025, 0, 1) + randomInt(0, 600) * DAY_MS),
    cost: randomInt(6, 300) * 50000,
    visibility: index % 5 === 2 ? 'followers' : 'public',
    hashtags: [place.tag, ...template.tags.slice(0, 1 + (index % 3))],
    author: author._id,
  };
};

export const seedPosts = async (users) => {
  const authors = pickAuthors(users);
  const docs = authors.map((author, index) => buildDoc(index, author));
  const posts = await Post.insertMany(docs);

  const now = Date.now();
  await Post.collection.bulkWrite(
    posts.map((post, index) => {
      const at = new Date(now - (posts.length - index) * GAP_HOURS * 60 * 60 * 1000);
      return { updateOne: { filter: { _id: post._id }, update: { $set: { createdAt: at, updatedAt: at } } } };
    }),
  );

  return Post.find({ _id: { $in: posts.map((post) => post._id) } }).sort({ createdAt: 1 });
};
/* Nội dung hiển thị chung cho tổng quan, chi tiết và tour. Dữ liệu gốc phục vụ đối chiếu vẫn giữ nguyên. */
(function () {
  'use strict';
  var leads = {
    xuanhuong:'Mặt hồ hình lưỡi liềm nối những hàng cây, lối đi bộ và phố trung tâm Đà Lạt.',
    lamvien:'Hai công trình kính lấy hình dáng hoa dã quỳ và nụ atisô nổi bật bên hồ Xuân Hương.',
    langbiang:'Hai đỉnh K’Lang và H’Biang gắn với truyền thuyết địa phương, nhìn ra vùng cao nguyên từ Lạc Dương.',
    caudat:'Những luống chè nối nhau trên triền đồi phía đông nam Đà Lạt, mở ra một cảnh quan nông nghiệp rộng lớn.',
    ga:'Ba mái chóp, đầu máy và toa tàu cũ kể câu chuyện về đường sắt lên cao nguyên.',
    dinh:'Từ phòng tiếp khách đến khu sinh hoạt gia đình, Dinh III lưu dấu đời sống của vua Bảo Đại.',
    datanla:'Dòng nước đổ qua ghềnh đá trên đèo Prenn, với lối đi giữa rừng và các hoạt động ngoài trời.',
    thunglungtinhyeu:'Từ sườn đồi thông, mặt hồ Đa Thiện và những lối dạo mở ra thành nhiều lớp cảnh quan.',
    truclam:'Mái ngói và sân vườn thiền viện nằm trên núi Phụng Hoàng, cạnh hồ Tuyền Lâm.',
    tuyenlam:'Những nhánh hồ uốn giữa rừng thông, triền đồi và đảo nhỏ ở phía nam Đà Lạt.',
    vuonhoa:'Những luống hoa được phối màu dọc lối dạo, gần hồ Xuân Hương.',
    nhathotho:'Hình con gà trên đỉnh tháp chuông tạo nên tên gọi quen thuộc của nhà thờ Chính tòa.',
    linhphuoc:'Mảnh sành, sứ và thủy tinh ghép thành cột rồng, phù điêu và hoa văn ở Trại Mát.',
    domainemarie:'Mặt đứng màu hồng, cửa sổ hoa hồng và mái ngói dốc nổi bật trên đồi Mai Anh.',
    chodem:'Hàng ăn nóng, quầy hàng địa phương và dòng người qua lại quanh chợ trung tâm khi phố lên đèn.'
  };
  var practical = {"xuanhuong": "Dạo ven hồ không thu vé vào cửa theo cổng du lịch Đà Lạt. Thuê xe đạp, pedalo hoặc sử dụng dịch vụ quanh hồ tính riêng.", "lamvien": "Quảng trường được giới thiệu là không thu vé vào cửa; cổng du lịch ghi giờ 07:00–22:00. Các khu dịch vụ có giờ và chi phí riêng. Chưa xác nhận lại giờ hiện hành.", "langbiang": "Cổng du lịch Đà Lạt ghi giờ 07:00–17:00 và vé 30.000đ; chưa có ngày cập nhật rõ. Hỏi đơn vị quản lý về vé, xe và tuyến được phép đi trước chuyến đi.", "caudat": "Khu vực Xuân Trường, cách trung tâm khoảng 20 km theo bài VinWonders ngày 08/06/2025. Nguồn này ghi 07:00–17:00 và miễn phí vào đồi chè; cần hỏi về quyền vào khu canh tác, gửi xe và dịch vụ.", "ga": "Đường Quang Trung, Đà Lạt. Vé vào ga và vé tàu đi Trại Mát là hai khoản riêng. Bài VnExpress ngày 29/06/2024 ghi 07:00–17:00; chưa xác nhận giờ, lịch tàu và giá hiện hành.", "dinh": "Số 1 Triệu Việt Vương, khu đồi Ái Ân. Hỏi đơn vị quản lý trước chuyến đi về giờ mở cửa, vé và chi phí dịch vụ chụp ảnh nếu có.", "datanla": "Dalattourist niêm yết 07:30–16:30; vé Thác 1 là 80.000đ/người lớn và 50.000đ/trẻ em theo nguồn đã lưu. Xe trượt, zipline và các tuyến khác có giá riêng. Các nguồn khác nhau về giờ và giá; hãy xem bảng giá hiện hành tại đơn vị quản lý.", "thunglungtinhyeu": "Khu vực Mai Anh Đào. TTC Hospitality ghi 03–05–07 Mai Anh Đào. Cổng du lịch Đà Lạt ghi 07:00–17:00 và 250.000đ theo thông tin đã lưu; chưa xác nhận mức hiện hành.", "truclam": "Cổng du lịch Đà Lạt ghi 07:00–17:00, tham quan miễn phí và thời lượng tham khảo 90 phút. Cáp treo từ đồi Robin là dịch vụ riêng, cần kiểm tra lịch và vé với Dalattourist.", "tuyenlam": "Hồ rộng, các bến và dịch vụ phân tán. Chọn trước điểm dừng và gửi xe; tránh mép nước nguy hiểm, đập tràn và lối rừng đóng.", "vuonhoa": "Số 2 Trần Nhân Tông, gần hồ Xuân Hương. Hỏi giờ và giá vé hiện hành tại đơn vị quản lý, đặc biệt dịp lễ hội hoa.", "nhathotho": "Đây là nơi thờ tự đang hoạt động. Xem thông báo lịch lễ của Giáo phận, giữ yên lặng và ưu tiên người dự lễ.", "linhphuoc": "Khu vực Trại Mát. Có thể đi đường bộ hoặc kết hợp tàu Đà Lạt–Trại Mát nếu có chuyến. Tuân theo hướng dẫn tại chùa về khu vực vào tham quan.", "domainemarie": "Khu vực đồi Mai Anh. Xem mặt đứng, sân vườn ở lối mở cho khách; tránh khu nội bộ và hỏi trước khi chụp ảnh nghi lễ.", "chodem": "Khu vực chợ trung tâm và Hòa Bình. Giờ hoạt động thay đổi theo ngày; hỏi giá trước khi gọi món và lưu ý giao thông quanh chợ."};
  function valid(c) {return c && c.author && c.sourceUrl && c.license && c.licenseUrl && !/chưa|pending|unverified/i.test(c.author+' '+c.license);}
  function clear(p,suffix) { ['secondaryImage','secondaryImageWidth','secondaryImageHeight','secondaryImageAlt','secondaryImageCaption','secondaryImageCredit'].forEach(function(k){delete p[k+suffix];}); }
  (window.DA_LAT_DETAILS || []).forEach(function(p){
    p.lead = leads[p.id] || p.lead;
    if(p.id==='thunglungtinhyeu'){
      p.image='images/love-valley-sourced.webp';p.imageWidth=1400;p.imageHeight=1050;
      p.imageAlt='Hồ Đa Thiện và rừng thông nhìn từ trên cao';p.imageCaption='Ảnh tư liệu năm 2009.';
      p.imageCredit={author:'Banhtrung1',workTitle:'Thung lũng tình yêu.JPG',sourceLabel:'Wikimedia Commons',sourceUrl:'https://commons.wikimedia.org/wiki/File:Thung_l%C5%A9ng_t%C3%ACnh_y%C3%AAu.JPG',license:'Public Domain',licenseUrl:'https://commons.wikimedia.org/wiki/Template:PD-self',modification:'Đổi kích thước và chuyển WebP.'};
      clear(p,'');
    } else if(!valid(p.imageCredit)){
      var suffix=valid(p.secondaryImageCredit2) && ['ga','lamvien'].includes(p.id)?'2':'';
      if(valid(p['secondaryImageCredit'+suffix])){
        ['Image','ImageWidth','ImageHeight','ImageAlt','ImageCaption','ImageCredit'].forEach(function(k){p[k.charAt(0).toLowerCase()+k.slice(1)]=p['secondary'+k+suffix];});
        clear(p,suffix);
      }
    }
    // Ảnh có cùng trang nguồn là cùng một ảnh, không dùng như một góc chụp khác.
    ['','2'].forEach(function(suffix){
      var c=p['secondaryImageCredit'+suffix];
      if(!valid(c)|| (p.imageCredit && c.sourceUrl===p.imageCredit.sourceUrl) || (p.id==='datanla' && suffix==='2')) clear(p,suffix);
    });
    if(!p.secondaryImage && p.secondaryImage2){
      ['secondaryImage','secondaryImageWidth','secondaryImageHeight','secondaryImageAlt','secondaryImageCaption','secondaryImageCredit'].forEach(function(k){p[k]=p[k+'2'];});clear(p,'2');
    }
    if(p.id==='domainemarie')p.imageCaption='Mặt đứng nhà thờ Domaine de Marie.';
    p.sections=p.sections.filter(function(s){return s.kind!=='feedback';});
    p.sections.forEach(function(s){if(s.id==='thuc-te' && practical[p.id])s.text=practical[p.id];});
    p.facts=(p.facts||[]).filter(function(f){return !/00:00|23:59|giờ|giá|vé|kiểm tra|xác nhận/i.test(f);});
  });
}());

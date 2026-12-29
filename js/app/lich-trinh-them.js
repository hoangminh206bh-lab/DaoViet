// Dạo Việt — Thêm lịch trình: nhiều kiểu đi trong một vùng (KIEU_DI) và cung nối nhiều vùng (CUNG).
// Cách viết giống lich-trinh.js. Bữa ăn có thể gọi lại món đã ghi ở đó:
//   at @3       bữa thứ tư (đếm từ 0) trong lịch đầy đủ của chính vùng này
//   at @hue.2   bữa thứ ba trong lịch đầy đủ của Huế;  xs @ly-son.0 thì gọi lại lời gợi ý
// Chặng tự do không đi đâu thì thay cách đi bằng dấu -
const TRONG_NGAY = "Đi trong ngày | In one day | 一日游 | 하루 코스 | 日帰り";
const THONG_THA = "Hai ngày thong thả | Two slow days | 悠闲两天 | 느긋한 이틀 | のんびり2日";
const CUOI_TUAN = "Cuối tuần 2 ngày | A two-day weekend | 周末两天 | 주말 이틀 | 週末の2日";
const CA_NHA = "Cả nhà cùng đi | With the kids along | 带孩子一起玩 | 아이와 함께 | 子ども連れで";

export const KIEU_DI = {
"ha-noi": [
[TRONG_NGAY, `
as @2
s van-mieu-quoc-tu-giam m12
s hoang-thanh-thang-long m8
at @0
c nha-tu-hoa-lo m10
c pho-co-ha-noi m8
o ho-hoan-kiem w10
ao @4`],
[THONG_THA, `
as @2
s ho-hoan-kiem w10
s nha-tho-lon-ha-noi w7
at @3
c cau-long-bien m10
c cho-dong-xuan w15
ao @4
-
s lang-gom-bat-trang c40
at @5
c chua-tran-quoc m40
ao @1`],
["Nghe chuyện cũ Hà Nội | Old stories of Hanoi | 听听老河内的故事 | 옛 하노이 이야기 | 昔のハノイをたどる", `
s lang-bac
s chua-mot-cot w5
s van-mieu-quoc-tu-giam m10
at @0
c nha-tu-hoa-lo m8
o nha-hat-lon-ha-noi w15
ao @3`]],
"ha-giang": [
[CUOI_TUAN, `
n dong-van
s doc-bac-sum m60
s nui-doi-quan-ba m30
at @0
c doc-tham-ma m105
c dinh-vua-meo m25
ao @1
-
n ha-giang
as @2
s deo-ma-pi-leng m35
at @5
xc c270 Chạy thẳng về thành phố Hà Giang. Đường đèo dài, nên rời Mèo Vạc trước 14 giờ. | Drive straight back to Ha Giang city. The mountain road is long, so leave Meo Vac before 2 pm. | 直接开回河江市。山路很长，最好下午两点前离开苗旺。 | 하장 시내로 바로 돌아갑니다. 산길이 길어 오후 2시 전에 메오박을 떠나는 게 좋아요. | ハザン市内へ直行。山道が長いので、14時前にメオヴァックを出発。
ao @7`],
["Canh đúng phiên chợ Chủ nhật | Timed for the Sunday market | 赶上周日大集 | 일요 시장에 맞춰서 | 日曜市に合わせて", `
n dong-van
xs - Khởi hành thứ Bảy, để sáng Chủ nhật có mặt ở chợ Mèo Vạc. | Set off on a Saturday so you are at Meo Vac market on Sunday morning. | 周六出发，周日上午正好赶上苗旺集市。 | 토요일에 출발하면 일요일 아침 메오박 시장에 닿아요. | 土曜に出発すると、日曜の朝にメオヴァックの市に間に合う。
s nui-doi-quan-ba c90
at @0
c dinh-vua-meo m130
c cao-nguyen-sa-phin w20
ao @4
-
n meo-vac
s cho-phien-meo-vac m50
at @5
c thung-lung-pa-vi m15
c deo-ma-pi-leng m15
ao Gà đen, rau cải, mèn mén ở làng Pả Vi, trong mấy căn nhà trình tường dưới chân Mã Pí Lèng. | Black chicken, greens and steamed corn in Pa Vi village, in rammed-earth houses below Ma Pi Leng. | 在马皮冷脚下 Pả Vi 村的夯土屋里吃乌鸡、青菜和玉米饭。 | 마피렝 아래 파비 마을 흙벽집에서 오골계, 나물, 멘멘. | マーピーレンのふもと、パーヴィ村の土壁の家で烏骨鶏と青菜、メンメン。
-
n ha-giang
g 6:30
s song-nho-que p60
xc c300 Về lại thành phố Hà Giang, ngồi xe gần trọn buổi chiều. | Back to Ha Giang city; the drive takes most of the afternoon. | 返回河江市，差不多整个下午都在路上。 | 하장 시내로 복귀. 오후 대부분을 차에서 보내요. | ハザン市内へ戻る。午後はほとんど車の中。
ao @7`],
["Ruộng bậc thang Hoàng Su Phì | The rice terraces of Hoang Su Phi | 黄树肥梯田 | 호앙수피 계단식 논 | ホアンスーフィーの棚田", `
n hoang-su-phi
g 6:30
xs - Mùa nước đổ khoảng tháng 5 tới tháng 6, lúa chín khoảng giữa tháng 9 tới đầu tháng 10. | The terraces are flooded around May and June, and golden from about mid-September to early October. | 灌水期大约在五六月，稻熟大约在九月中到十月初。 | 물 대는 철은 5~6월쯤, 벼가 익는 때는 9월 중순~10월 초쯤이에요. | 水を張るのは5〜6月ごろ、稲が実るのは9月半ば〜10月初めごろ。
s hoang-su-phi c180
ao Cá chép ruộng nướng và xôi nếp ở homestay trong bản. | Grilled rice-field carp and sticky rice at a village homestay. | 在村里民宿吃烤稻田鲤鱼和糯米饭。 | 마을 홈스테이에서 논 잉어구이와 찹쌀밥. | 村のホームステイで田んぼの鯉の炭火焼きとおこわ。
-
n ha-giang
s cau-treo-ban-nhung m25
xc c180 Đi ngược về thành phố Hà Giang theo đường núi. | Take the mountain road back to Ha Giang city. | 沿山路返回河江市。 | 산길을 따라 하장 시내로 돌아갑니다. | 山道を通ってハザン市内へ戻る。
ao @7`]],
"sa-pa": [
["Một ngày lên đỉnh Fansipan | One day, up to Fansipan | 一天登上番西邦峰 | 하루, 판시판 정상까지 | 1日でファンシーパン山頂へ", `
s fansipan k40
at @2
c ban-cat-cat m20
o nha-tho-da-sa-pa m10
ao @1`],
["Đi bộ qua bản | Walking between villages | 徒步串村寨 | 마을에서 마을로 걷기 | 村から村へ歩く", `
s thung-lung-muong-hoa m25
at @3
ao @1
-
s ban-cat-cat w30
at @0
c nha-tho-da-sa-pa m10`]],
"ninh-binh": [
[TRONG_NGAY, `
s trang-an m15
at @0
c hang-mua m20
ao @1`],
["Rừng già và đầm nước | Old forest and wetlands | 老林与湿地 | 오래된 숲과 습지 | 古い森と湿地", `
s van-long-ninh-binh m35
at @0
c co-do-hoa-lu c35
ao @1
-
s vuon-quoc-gia-cuc-phuong c70`]],
"ha-long": [
[TRONG_NGAY, `
s hang-dau-go p40
s vinh-ha-long p20 180
at @0
c dao-ti-top p30
ao @1`],
["Ngủ một đêm trên vịnh | A night on the bay | 在海湾上住一晚 | 만 위에서 하룻밤 | 湾の上で一泊", `
b ben-ha-long
n du-thuyen
g 11:00
at p30 @0
c vinh-ha-long p10 120
c hang-sung-sot p30
ao Ăn tối trên du thuyền; khuya, nhiều tàu cho khách thả mồi câu mực bên mạn. | Dinner on board; late at night many boats let guests fish for squid over the side. | 在游船上吃晚饭；夜里很多船让客人在船边钓鱿鱼。 | 크루즈에서 저녁 식사. 밤에는 뱃전에서 오징어 낚시를 하게 해 주는 배가 많아요. | 船で夕食。夜は船べりでイカ釣りをさせてくれる船も多い。
-
n ben-ha-long
s dao-ti-top p20
s lang-chai-cua-van p45
at Ăn bữa trưa sớm trên tàu trong lúc quay về cảng. | An early lunch on board while the boat heads back to port. | 回港途中在船上吃一顿早午饭。 | 항구로 돌아오는 배에서 이른 점심. | 港へ戻る船の上で早めの昼食。`]],
"cao-bang": [
["Một ngày ra thác Bản Giốc | One day to Ban Gioc Falls | 一天去板约瀑布 | 하루, 반족 폭포까지 | 1日でバンゾック滝へ", `
as @1
v c130
s thac-ban-gioc c130
at @2
c dong-nguom-ngao m10
ao @0`],
[CUOI_TUAN, `
n ban-gioc
as @1
s ho-thang-hen c60
c dong-nguom-ngao c90
ao @3
-
s thac-ban-gioc m10
at @2
xc c130 Quay về thành phố Cao Bằng. | Head back to Cao Bang city. | 返回高平市。 | 까오방 시내로 돌아갑니다. | カオバン市内へ戻る。
ao @0`]],
"moc-chau": [
[TRONG_NGAY, `
s doi-che-moc-chau m10
at @0
c thac-dai-yem m30
c rung-thong-ban-ang m20
ao @1`]],
"mai-chau": [
["Ngủ lại Pù Luông | Overnight in Pu Luong | 在普龙过夜 | 푸르엉에서 하룻밤 | プールオンで一泊", `
n pu-luong
g 7:30
s deo-thung-khe m25
as @0
s pu-luong c115 240
ao @2
-
s ban-lac c90
s ban-pom-coong w10
at @1`]],
"cat-ba": [
["Một ngày ra vịnh Lan Hạ | One day on Lan Ha Bay | 一天游兰下湾 | 하루, 란하만 | 1日でランハ湾へ", `
s vinh-lan-ha p20
at @0
c bai-cat-co m15
ao @1`],
["Leo rừng rồi tắm biển | Hike first, then swim | 先爬山，再下海 | 산에 오르고 바다로 | 山を歩いて海で泳ぐ", `
as @2
s vuon-quoc-gia-cat-ba m30
c phao-dai-than-cong m35
c bai-cat-co m10
ao @1`]],
"hue": [
[TRONG_NGAY, `
as @0
s dai-noi-hue m10
at @1
c chua-thien-mu m20
c lang-khai-dinh m30
o cau-truong-tien w10
ao @2`],
[THONG_THA, `
as @0
s cho-dong-ba m10
s cau-truong-tien w5
at @1
c dai-noi-hue m12
ao @2
-
s cau-ngoi-thanh-toan b35
at @3
c lang-tu-duc m30
c chua-thien-mu m15
ao @4`]],
"da-nang": [
[TRONG_NGAY, `
s ban-dao-son-tra m30
at @0
c ngu-hanh-son m30
c bien-my-khe m15 60
ao @1
o cau-rong m10`],
["Hai ngày ven biển | Two days by the sea | 海边两天 | 바닷가 이틀 | 海辺で2日", `
s ban-dao-son-tra m30
at @4
c bien-my-khe m25
ao @1
-
s deo-hai-van m45
t nha-tho-con-ga m50
at @0
c bao-tang-cham w15
ao @3`],
[CA_NHA, `
s ba-na-hills c45
at @2
o cau-rong m10
ao @3
-
s bien-my-khe m15
at @0
c ngu-hanh-son m25
ao @1`]],
"hoi-an": [
[TRONG_NGAY, `
s pho-co-hoi-an
s chua-cau-hoi-an w5
at @1
c rung-dua-bay-mau m20
ao @3`],
["Hai ngày đạp xe | Two days on a bicycle | 骑车两天 | 자전거로 이틀 | 自転車で2日", `
s lang-rau-tra-que b15
at @0
c bien-an-bang b10
ao @3
-
g 7:30
s lang-gom-thanh-ha b20
at @1
c rung-dua-bay-mau b35
o pho-co-hoi-an b15`]],
"phong-nha": [
[TRONG_NGAY, `
s dong-phong-nha p30
at @0
c dong-thien-duong c60
ao @1`],
["Ngủ một đêm trong hang Én | A night inside Hang En | 在燕子洞里过一夜 | 엔 동굴에서 하룻밤 | エン洞窟の中で一泊", `
n hang-en
xs - Chỉ đi được theo tour có phép và phải đặt trước. Mùa mưa, khoảng tháng 9 tới tháng 11, tour thường nghỉ. | Only possible on a licensed tour booked ahead. Tours usually stop in the rainy season, around September to November. | 只能跟有资质的团，须提前预订。雨季（约九月到十一月）通常停团。 | 허가받은 투어로만 갈 수 있고 예약이 필요해요. 우기(9~11월쯤)에는 보통 쉽니다. | 許可を持つツアーのみ、要予約。雨季（9〜11月ごろ）は休みになることが多い。
s hang-en h270
ao Đoàn tour nấu bữa tối; lều dựng trên bãi cát ngay trong hang. | The tour crew cooks dinner; tents stand on the sand inside the cave. | 晚饭由领队团队做，帐篷就搭在洞内的沙滩上。 | 저녁은 투어 팀이 준비하고, 텐트는 동굴 안 모래밭에 칩니다. | 夕食はツアーのスタッフが用意。テントは洞窟の中の砂浜に張る。
-
n phong-nha
xs h300 Đi bộ ngược qua bản Đoòng, lội suối vài lần rồi ra lại đường Hồ Chí Minh. | Hike back through Doong village, wading a few streams, to the Ho Chi Minh Road. | 原路徒步经 Đoòng 村返回，蹚过几条溪流，回到胡志明公路。 | 도옹 마을을 지나 개울을 몇 번 건너 호찌민 도로로 걸어 나옵니다. | ドーン村を通り、沢を何度か渡ってホーチミン道路まで歩いて戻る。
ao @1`]],
"quy-nhon": [
[TRONG_NGAY, `
s ky-co m50
at @0
c eo-gio f15
c ghenh-rang-tien-sa m45
ao @1`],
["Tháp Chăm và phố ăn vặt | Cham towers and street food | 占婆塔与小吃街 | 참탑과 먹자골목 | チャム塔と屋台通り", `
as @2
s thap-doi-quy-nhon m10
s thap-banh-it m30
at @1
c ghenh-rang-tien-sa m50
ao @4`]],
"phu-yen": [
[TRONG_NGAY, `
s ganh-da-dia m60
at @0
c bai-xep m45
c thap-nhan m25
ao @1`],
["Đón bình minh Mũi Điện | Sunrise at Mui Dien | 在奠角看日出 | 무이디엔 곶의 일출 | ムイディエン岬の日の出", `
g 14:00
c bai-xep m25
c thap-nhan m25
ao @1
-
g 4:00
xs - Rời Tuy Hòa lúc trời còn tối, khoảng 4 giờ, để kịp lên tới ngọn hải đăng. | Leave Tuy Hoa in the dark, around 4 am, to reach the lighthouse in time. | 凌晨四点左右天还黑就从绥和出发，才赶得上登到灯塔。 | 새벽 4시쯤 어두울 때 뚜이호아를 떠나야 등대까지 제때 올라요. | まだ暗い4時ごろトゥイホアを出ると、灯台に間に合う。
s mui-dien m50
at @2`]],
"nha-trang": [
[TRONG_NGAY, `
as @0
s thap-ba-ponagar m10
s nha-tho-nui-nha-trang m12
at @1
c chua-long-son m5
c bai-bien-nha-trang m10
ao @2`],
["Hai ngày ngoài biển | Two days on the water | 海上两天 | 바다에서 이틀 | 海で2日", `
s hon-mun f30
at @3
c bai-bien-nha-trang f45 60
ao @4
-
s vien-hai-duong-hoc m15
at @1
c hon-chong m25
ao @2`],
[CA_NHA, `
s vien-hai-duong-hoc m15
at @1
c thap-ba-ponagar m25
c hon-chong m7
ao @2
-
s vinwonders-nha-trang k15
ao @4`]],
"da-lat": [
[TRONG_NGAY, `
s xuanhuong
s ga m8
at @2
c dinh m15
c nhathotho m8
o chodem m8
ao @1`],
["Săn mây, uống cà phê | Clouds and coffee | 追云海，喝咖啡 | 구름 구경과 커피 | 雲海とコーヒー", `
g 4:15
xs - Dậy từ 4 giờ sáng ra Cầu Đất, mây thường tan khi nắng lên. Mang theo áo ấm. | Get up at 4 am for Cau Dat; the clouds usually lift once the sun is up. Bring a warm jacket. | 凌晨四点起床去 Cầu Đất，太阳出来后云海通常就散了。记得带厚外套。 | 새벽 4시에 일어나 꺼우덧으로. 해가 뜨면 구름이 걷히곤 해요. 따뜻한 옷을 챙기세요. | 朝4時に起きてカウダットへ。日が昇ると雲は消えがち。暖かい上着を。
s caudat c50
s linhphuoc m35
at @2
c ca-phe-tung m20
c lamvien m8
ao @3
-
s truclam m20
s tuyenlam w10
at @4
c nhathotho m20
o chodem m8
ao @1`],
["Thác, hồ và rừng thông | Waterfalls, lakes and pines | 瀑布、湖泊与松林 | 폭포와 호수, 소나무 숲 | 滝と湖と松林", `
s thac-prenn m20
at @4
c datanla m12
c tuyenlam m12
ao @3
-
s langbiang m30
at @0
c thung-lung-vang m35
ao @1
-
s ho-than-tho m20
s thunglungtinhyeu m15
at @2`],
[CA_NHA, `
s vuonhoa
s thunglungtinhyeu m10
at @2
c xuanhuong m12
o chodem m8
ao @1
-
s cap-treo-da-lat m15
s truclam k15
at @4
c datanla m10
ao @3`],
["Gặp ngày mưa | When it rains | 遇上下雨天 | 비 오는 날 | 雨の日なら", `
s bao-tang-lam-dong
s dinh m12
at @0
c domainemarie m12
c ca-phe-tung m12
ao @3`]],
"buon-ma-thuot": [
[TRONG_NGAY, `
s bao-tang-the-gioi-ca-phe
at @0
c thac-dray-nur m45
ao @1`],
["Hai ngày ở buôn | Two days in the villages | 村寨里的两天 | 마을에서 이틀 | 村で過ごす2日", `
s buon-don c60
at @4
c nha-day-buon-ma-thuot c65
ao @1
-
s ho-lak c80
at @3`]],
"phan-thiet": [
[TRONG_NGAY, `
s thap-po-sah-inu m15
s bai-da-ong-dia m10
at @0
c dinh-van-thuy-tu m20
c truong-duc-thanh w10
ao @1`],
["Hai ngày ven biển | Two days by the sea | 海边两天 | 바닷가 이틀 | 海辺で2日", `
s bai-da-ong-dia m20
at @0
c thap-po-sah-inu m10
o toan-canh-phan-thiet m20 60
ao @3
-
s hai-dang-ke-ga c50
at @2`]],
"mui-ne": [
[TRONG_NGAY, `
s doi-cat-bay m25
at @0
c suoi-tien-mui-ne m12
c lang-chai-mui-ne m10
ao @1`]],
"tp-ho-chi-minh": [
[TRONG_NGAY, `
s dinh-doc-lap
s nha-tho-duc-ba w8
s buu-dien-trung-tam-sai-gon w2
at @0
c nha-tho-tan-dinh m12
c landmark-81 m20
o pho-di-bo-nguyen-hue w12
ao @1`],
["Nghe chuyện chiến tranh | Stories of the war | 听战争年代的故事 | 전쟁 이야기를 따라 | 戦争の記憶をたどる", `
s dia-dao-cu-chi c90
at @4
c bao-tang-chung-tich-chien-tranh c90
ao @0`],
["Một ngày ra Cần Giờ | One day in Can Gio | 一天去芹蒢 | 하루, 껀저 | 1日でカンザーへ", `
g 6:30
s rung-ngap-man-can-gio c100
at Hải sản tươi ở chợ Hàng Dương, sát biển Cần Giờ. | Fresh seafood at Hang Duong market, right by Can Gio beach. | 芹蒢海边 Hàng Dương 市场的新鲜海鲜。 | 껀저 바닷가 항즈엉 시장의 싱싱한 해산물. | カンザーの海のそば、ハンズオン市場の新鮮な海の幸。
xc c100 Quay về thành phố. Cuối tuần phà Bình Khánh hay đông, nên về trước 16 giờ. | Head back to the city. Binh Khanh ferry is often busy at weekends, so leave before 4 pm. | 返回市区。周末 Bình Khánh 渡口常排队，最好下午四点前动身。 | 시내로 복귀. 주말엔 빈카인 페리가 붐비니 오후 4시 전에 출발하세요. | 市内へ戻る。週末はビンカインのフェリーが混むので16時前に出発を。
ao @1`]],
"vung-tau": [
[TRONG_NGAY, `
s tuong-chua-kito-vua
s mui-nghinh-phong m5
at @0
c hai-dang-vung-tau m12
c bai-sau m12
ao @1`],
["Không xuống biển | Without the beach | 不下海的一天 | 바다에 안 들어가는 날 | 海に入らない1日", `
s thich-ca-phat-dai
s dinh-than-thang-tam m12
at @0
c bach-dinh m10
c bao-tang-ba-ria-vung-tau w5
ao @1`],
[CA_NHA, `
s aqua-adventure m20
at @2
c bai-sau m10
ao @1
-
s ho-may-park m12
at @0
c bai-truoc m10`]],
"can-tho": [
[TRONG_NGAY, `
g 5:00
s cho-noi-cai-rang p40
as @2
at @0
c nha-co-binh-thuy m30
c ben-ninh-kieu m15
ao @1`],
["Hai ngày về vườn | Two days in the orchards | 果园两日 | 과수원에서 이틀 | 果樹園で2日", `
g 4:45
s cho-noi-phong-dien m30
at @3
c thien-vien-truc-lam-phuong-nam m15
o ben-ninh-kieu w10
ao @1
-
s nha-co-binh-thuy m15
at @0
c vuon-co-bang-lang c50`]],
"ben-tre": [
[TRONG_NGAY, `
g 6:30
xs m25 Ra bến thuyền gần cầu Rạch Miễu. | Ride to the boat landing near Rach Mieu Bridge. | 前往沥妙大桥附近的码头。 | 락미에우 다리 근처 선착장으로 가요. | ラックミエウ橋近くの船着き場へ。
s con-phung p15
at @0
c san-chim-vam-ho c80
ao @1`],
["Ngủ một đêm trên cồn | A night on the river island | 在江心洲住一晚 | 강 섬에서 하룻밤 | 中州で一泊", `
n con-tan-phong
xs c75 Chạy lên bến thuyền sang cồn Tân Phong, khoảng 50 km. | Drive to the landing for Tan Phong Islet, about 50 km. | 前往新丰洲的码头，约50公里。 | 떤퐁섬으로 건너가는 선착장까지 약 50km. | タンフォン中州へ渡る船着き場まで約50km。
s con-tan-phong p20
at @2
xo - Ngủ lại nhà vườn trên cồn. Hỏi trước chủ nhà về bữa tối, tiện thì mượn xe đạp chạy một vòng. | Stay at an orchard house on the island. Ask your host about dinner, and borrow a bicycle for a loop. | 住在江心洲的果园人家。提前和主人说好晚饭，还可以借辆自行车转一圈。 | 섬의 과수원 집에서 묵어요. 저녁은 미리 주인에게 묻고, 자전거를 빌려 한 바퀴. | 中州の果樹園の家に泊まる。夕食は前もって相談を。自転車を借りて一回りするのもいい。
-
s con-phung c50
s lang-nghe-keo-dua p15
at @0
c bao-tang-ben-tre c35`]],
"chau-doc": [
[TRONG_NGAY, `
s rung-tram-tra-su c40
at @2
c ba-chua-xu-nui-sam c35
c nui-sam m10
ao @1`],
["Bảy Núi và làng Chăm | The Seven Mountains and a Cham village | 七山与占族村 | 바이누이와 참족 마을 | 七山とチャム族の村", `
s doi-tuc-dup c60
at @2
c lang-cham-chau-phong c75
ao @3`]],
"sa-dec": [
["Mùa nước nổi | In the flood season | 涨水季 | 물이 차오르는 철 | 水の季節", `
xs - Nước lên khoảng tháng 8 tới tháng 11. Lúc đó đồng ngập bông súng, bông điên điển, đi xuồng là đẹp nhất. | The water rises from about August to November, when lilies and yellow sesbania fill the fields; it is the best time for a boat. | 大约八月到十一月涨水，田里开满睡莲和黄色的田菁花，坐小船最美。 | 8~11월쯤 물이 차올라 들판에 수련과 노란 디엔디엔 꽃이 가득해요. 쪽배 타기 가장 좋은 때예요. | 8〜11月ごろに水が上がり、田はスイレンと黄色いディエンディエンの花でいっぱい。小舟に乗るならこの時期。
g 6:30
s tram-chim c120
at @2
ao @1
-
s lang-hoa-sa-dec m12
at @0
c nha-co-huynh-thuy-le m12`]],
"ca-mau": [
["Một ngày ra Đất Mũi | One day to the Cape | 一天去金瓯角 | 하루, 까마우곶 | 1日でカマウ岬へ", `
n ca-mau
g 6:00
s mui-ca-mau c150
at @0
xc c150 Quay về thành phố Cà Mau, tới nơi vừa kịp bữa tối. | Drive back to Ca Mau city, in time for dinner. | 返回金瓯市，正好赶上晚饭。 | 까마우 시내로 돌아오면 저녁 먹을 시간이에요. | カマウ市内へ戻ると、ちょうど夕食の時間。`]],
"ha-tien": [
["Ngủ một đêm ở Ba Lụa | A night in the Ba Lua Islands | 在 Ba Lụa 群岛住一晚 | 바루아 군도에서 하룻밤 | バールア諸島で一泊", `
n ba-lua
s quan-dao-ba-lua c40
at @3
xo - Ngủ lại nhà dân trên đảo, nên đặt chỗ từ trước. Tối ít đèn, ra bãi nhìn sao rất rõ. | Stay with a local family on the island; book ahead. There are few lights at night, so the stars are clear from the beach. | 住在岛上居民家，最好提前订。夜里灯少，在沙滩上看星星很清楚。 | 섬 주민 집에서 묵어요. 미리 예약하세요. 밤엔 불빛이 적어 해변에서 별이 잘 보여요. | 島の民家に泊まる。予約は早めに。夜は明かりが少なく、浜から星がよく見える。
-
s mui-nai c60
at @1
c thach-dong m25
ao @2`]],
"soc-trang-bac-lieu": [
[TRONG_NGAY, `
n bac-lieu
as @0
s chua-doi m12
at @1
c dien-gio-bac-lieu c75
c nha-cong-tu-bac-lieu m30
ao @2`]],
"phu-quoc": [
["Hai ngày phía nam đảo | Two days in the south of the island | 岛南两日 | 섬 남쪽에서 이틀 | 島の南で2日", `
s nha-tu-phu-quoc m40
s bai-khem m8 60
at @0
c bai-sao m12
ao @1
-
g 8:00
s cap-treo-hon-thom m45
at @2
c chua-ho-quoc m30
ao @3`],
["Ba ngày nằm biển | Three days of beach | 三天躺海滩 | 사흘 내내 해변 | ビーチで3日", `
g 15:30
c dinh-cau-cho-dem w10
av @1
-
s bai-sao m45
at @0
c bai-khem m12
ao @3
-
s lang-chai-ham-ninh m35
at @4
c suoi-tranh m15`]],
"con-dao": [
["Hai ngày gọn | Two quick days | 两天速游 | 알찬 이틀 | 2日でめぐる", `
s nha-tu-con-dao
at @0
c bai-dam-trau m30
o nghia-trang-hang-duong m10
ao @1
-
s hon-bay-canh f30
at @2`],
["Lên rừng xuống biển | Forest, then sea | 上山下海 | 숲으로, 바다로 | 森から海へ", `
s vuon-quoc-gia-con-dao m10
at @0
c bai-dam-trau m30
ao @1
-
s hon-bay-canh f30
at @2
c mieu-ba-phi-yen f40`]],
"tay-ninh": [
[TRONG_NGAY, `
s toa-thanh-cao-dai
at @0
c nui-ba-den m25
ao @1`],
["Vào rừng Lò Gò – Xa Mát | Into Lo Go – Xa Mat forest | 走进洛戈－萨马特森林 | 로고-사맛 숲으로 | ローゴー・サーマットの森へ", `
s lo-go-xa-mat c60
c chua-go-ken c40
ao @1`]],
"dong-nai": [
["Hai ngày trong rừng | Two days in the forest | 森林两日 | 숲에서 이틀 | 森で2日", `
n nam-cat-tien
g 6:00
s vuon-quoc-gia-cat-tien c150 360
ao @3
-
n dong-nai
v c75
s ho-tri-an c100
at @2`],
["Leo núi Chứa Chan | Up Chua Chan Mountain | 登贮珍山 | 쭈어짠산 오르기 | チュアチャン山に登る", `
s nui-chua-chan c100
at Chôm chôm, sầu riêng, măng cụt ở vùng Long Khánh, bán dọc đường về; ngon nhất khoảng tháng 5 tới tháng 7. | Rambutan, durian and mangosteen sold along the road in Long Khanh, best from about May to July. | 回程路边 Long Khánh 一带的红毛丹、榴莲、山竹，约五月到七月最好吃。 | 돌아오는 길 롱카인에서 람부탄, 두리안, 망고스틴. 5~7월쯤이 가장 맛있어요. | 帰り道のロンカインでランブータン、ドリアン、マンゴスチン。5〜7月ごろがいちばん。`]],
"mu-cang-chai": [
["Một ngày qua đèo Khau Phạ | One day over Khau Pha Pass | 一天翻越考帕山口 | 하루, 카우파 고개 넘기 | 1日でカウファ峠を越える", `
as @0
s deo-khau-pha m30
at @1
c ruong-bac-thang-mu-cang-chai m55
ao @2`]],
};

/** [mã, tên, một câu giới thiệu, lịch] */
export const CUNG = [
["xuyen-viet",
"Xuyên Việt hai tuần | Vietnam in two weeks | 两周走遍越南 | 2주 베트남 종단 | 2週間でベトナム縦断",
"Từ Hà Nội xuống tới chợ nổi Cần Thơ. Hai lần bay, còn lại đi đường bộ, mỗi nơi ở đủ lâu để kịp nhớ một con phố. | From Hanoi down to the floating market in Can Tho. Two flights, the rest by road, with enough time in each place to remember a street or two. | 从河内一路到芹苴水上市场。飞两段，其余走陆路，每个地方都住得够久，记得住一条街。 | 하노이에서 껀터 수상시장까지. 비행기는 두 번, 나머지는 육로로, 거리 하나쯤은 기억할 만큼 머물러요. | ハノイからカントーの水上市場まで。飛行機は2回、あとは陸路。どの町でも通りをひとつ覚えられるくらい滞在する。",
`
as @ha-noi.2
s ho-hoan-kiem w10
s nha-tho-lon-ha-noi w7
s pho-co-ha-noi w7
at @ha-noi.3
c cau-long-bien m10
c cho-dong-xuan w15
ao @ha-noi.4
-
s lang-bac
s chua-mot-cot w5
at @ha-noi.0
c van-mieu-quoc-tu-giam m12
c nha-tu-hoa-lo m8
ao @ha-noi.1
-
s trang-an c120
at @ninh-binh.0
c hang-mua m20
ao @ninh-binh.1
-
s tam-coc-bich-dong m20
at @ninh-binh.2
xc c210 Sang Hạ Long, nhận phòng rồi ra bờ biển Bãi Cháy đi dạo. | On to Ha Long; check in, then stroll the Bai Chay seafront. | 前往下龙，办好入住后到拜斋（Bãi Cháy）海边走走。 | 하롱으로 이동해 체크인하고 바이짜이 해변을 산책해요. | ハロンへ移動。宿に荷物を置いてバイチャイの海辺を散歩。
ao @ha-long.1
-
s vinh-ha-long p45 180
at @ha-long.0
c hang-sung-sot p40
c dao-ti-top p20
-
as @ha-long.2
xs c150 Về sân bay Nội Bài. | Back to Noi Bai Airport. | 返回内排机场。 | 노이바이 공항으로 돌아갑니다. | ノイバイ空港へ戻る。
xc y80 Bay vào Huế, chiều tối ra bờ sông Hương. | Fly to Hue and spend the evening by the Perfume River. | 飞往顺化，傍晚到香江边走走。 | 후에로 날아가 저녁엔 흐엉강가로. | フエへ飛び、夕方はフオン川のほとりへ。
o cau-truong-tien w10
ao @hue.2
-
as @hue.0
s dai-noi-hue m10
at @hue.1
c chua-thien-mu m20
c lang-tu-duc m20
ao @hue.4
-
s lang-khai-dinh m30
at @hue.3
c deo-hai-van c105
c bien-my-khe c50
ao @da-nang.1
o cau-rong m10
-
s ngu-hanh-son m25
at @da-nang.0
c pho-co-hoi-an c45
c chua-cau-hoi-an w5
ao @hoi-an.1
-
s my-son c60
at @hoi-an.2
c bien-an-bang c65
ao @hoi-an.3
-
s lang-rau-tra-que b15
at @hoi-an.0
xc c50 Ra sân bay Đà Nẵng. | Transfer to Da Nang Airport. | 前往岘港机场。 | 다낭 공항으로 이동. | ダナン空港へ。
xc y85 Bay vào TP.HCM. | Fly to Ho Chi Minh City. | 飞往胡志明市。 | 호찌민시로 비행. | ホーチミン市へ飛ぶ。
ao @tp-ho-chi-minh.1
-
s dinh-doc-lap
s nha-tho-duc-ba w8
s buu-dien-trung-tam-sai-gon w2
at @tp-ho-chi-minh.0
c bao-tang-chung-tich-chien-tranh w15
c cho-ben-thanh w18
o pho-di-bo-nguyen-hue w12
-
g 6:30
s dia-dao-cu-chi c90
at @tp-ho-chi-minh.4
xc c270 Đi thẳng xuống Cần Thơ, tối ra bến Ninh Kiều. | Drive straight down to Can Tho and end the day at Ninh Kieu Wharf. | 直接南下芹苴，晚上到宁桥码头。 | 껀터로 바로 내려가 저녁엔 닌끼에우 부두로. | カントーへ直行し、夜はニンキエウ埠頭へ。
ao @can-tho.1
-
g 5:00
s cho-noi-cai-rang p40
as @can-tho.2
at @can-tho.0
c nha-co-binh-thuy m30
c ben-ninh-kieu m15`],
["ba-mien",
"Ba miền trong 8 ngày | Three regions in eight days | 八天走三地 | 8일에 북·중·남부 | 8日で北・中・南",
"Dành cho người chỉ xin nghỉ được một tuần: Hà Nội, vịnh Hạ Long, Hội An, Sài Gòn và một ngày sông nước. | For anyone with only a week off: Hanoi, Ha Long Bay, Hoi An, Saigon and a day on the river. | 只请得到一周假的人：河内、下龙湾、会安、西贡，再加一天水乡。 | 휴가가 일주일뿐이라면: 하노이, 하롱베이, 호이안, 사이공, 그리고 강에서의 하루. | 休みが1週間しかない人へ。ハノイ、ハロン湾、ホイアン、サイゴン、そして川の1日。",
`
as @ha-noi.2
s van-mieu-quoc-tu-giam m12
s hoang-thanh-thang-long m8
at @ha-noi.0
c pho-co-ha-noi m12
o ho-hoan-kiem w10
ao @ha-noi.4
-
n ha-noi
g 6:30
s vinh-ha-long c150
at @ha-long.0
xc c150 Về lại Hà Nội ngủ. | Back to Hanoi for the night. | 返回河内过夜。 | 하노이로 돌아와 숙박. | ハノイに戻って一泊。
-
g 6:00
xs y85 Bay vào Đà Nẵng, nên chọn chuyến sớm. | Fly to Da Nang; pick an early flight. | 飞往岘港，最好选早班机。 | 다낭으로 비행. 이른 편이 좋아요. | ダナンへ。早い便がおすすめ。
at @da-nang.0
c ngu-hanh-son m25
c bien-my-khe m15 60
ao @da-nang.1
o cau-rong m10
-
s ba-na-hills c45
at @da-nang.2
xc c75 Từ Bà Nà chạy thẳng vào Hội An. | Drive from Ba Na straight to Hoi An. | 从巴拿山直接去会安。 | 바나힐에서 호이안으로 바로 이동. | バーナーからホイアンへ直行。
ao @hoi-an.3
-
s lang-rau-tra-que b15
at @hoi-an.0
c pho-co-hoi-an b20
c chua-cau-hoi-an w5
ao @hoi-an.1
-
s bien-an-bang m15
xc c50 Ra sân bay Đà Nẵng. | Transfer to Da Nang Airport. | 前往岘港机场。 | 다낭 공항으로 이동. | ダナン空港へ。
xc y85 Bay vào TP.HCM. | Fly to Ho Chi Minh City. | 飞往胡志明市。 | 호찌민시로 비행. | ホーチミン市へ飛ぶ。
o pho-di-bo-nguyen-hue w12
ao @tp-ho-chi-minh.1
-
s dinh-doc-lap
s nha-tho-duc-ba w8
s buu-dien-trung-tam-sai-gon w2
at @tp-ho-chi-minh.0
c bao-tang-chung-tich-chien-tranh w15
c cho-ben-thanh w18
ao @tp-ho-chi-minh.3
-
n tp-ho-chi-minh
v c110
g 6:15
s con-phung c110
s lang-nghe-keo-dua p15
at @ben-tre.0`],
["ha-noi-ninh-binh-ha-long",
"Hà Nội – Ninh Bình – Hạ Long | Hanoi – Ninh Binh – Ha Long | 河内－宁平－下龙湾 | 하노이 – 닌빈 – 하롱베이 | ハノイ・ニンビン・ハロン湾",
"Ba nơi ai ra Bắc lần đầu cũng muốn tới, xếp thành một vòng để khỏi chạy tới chạy lui. | The three places everyone wants on a first trip north, laid out as a loop so you never double back. | 第一次去北部都想去的三个地方，连成一圈，不走回头路。 | 북부에 처음 가면 누구나 가고 싶은 세 곳을 한 바퀴로 이었어요. | 初めての北部なら誰もが行きたい3か所を、行ったり来たりしないようひと回りに。",
`
as @ha-noi.2
s ho-hoan-kiem w10
s pho-co-ha-noi w7
at @ha-noi.0
c van-mieu-quoc-tu-giam m12
c hoang-thanh-thang-long m8
ao @ha-noi.4
-
s trang-an c120
at @ninh-binh.0
c hang-mua m20
ao @ninh-binh.1
-
s tam-coc-bich-dong m20
at @ninh-binh.2
xc c210 Sang Hạ Long, nhận phòng rồi ra bờ biển Bãi Cháy đi dạo. | On to Ha Long; check in, then stroll the Bai Chay seafront. | 前往下龙，办好入住后到拜斋（Bãi Cháy）海边走走。 | 하롱으로 이동해 체크인하고 바이짜이 해변을 산책해요. | ハロンへ移動。宿に荷物を置いてバイチャイの海辺を散歩。
ao @ha-long.1
-
s vinh-ha-long p45 180
at @ha-long.0
c hang-sung-sot p40
c dao-ti-top p20
-
n ha-noi
as @ha-long.2
s yen-tu c60 300
at @ha-long.3
xc c140 Từ Yên Tử về lại Hà Nội. | From Yen Tu back to Hanoi. | 从安子山返回河内。 | 옌뜨산에서 하노이로 돌아갑니다. | イエンツーからハノイへ戻る。`],
["ha-long-cat-ba",
"Hạ Long – Cát Bà | Ha Long – Cat Ba | 下龙湾－吉婆岛 | 하롱베이 – 깟바 | ハロン湾・カットバー",
"Hai vịnh nằm sát nhau. Ngắm Hạ Long trước, rồi qua phà sang Cát Bà, nơi vịnh vắng hơn và có rừng để leo. | Two bays side by side. See Ha Long first, then take the ferry to Cat Ba, where the bay is quieter and there is a forest to climb. | 两个相邻的海湾。先看下龙湾，再坐渡轮去吉婆岛，那边更安静，还有山林可爬。 | 나란히 붙은 두 만. 하롱베이를 먼저 보고 페리로 깟바로 건너가면 더 한적하고 오를 숲도 있어요. | 隣り合う2つの湾。まずハロン湾、それからフェリーでカットバーへ。湾は静かで、登れる森もある。",
`
s hang-dau-go p40
s vinh-ha-long p20 180
at @ha-long.0
c dao-ti-top p30
ao @ha-long.1
-
as @ha-long.2
xs p50 Phà Tuần Châu – Gia Luận sang đảo Cát Bà. Mỗi ngày chỉ vài chuyến và giờ chạy đổi theo mùa, nên hỏi trước. | The Tuan Chau – Gia Luan ferry to Cat Ba Island. There are only a few sailings a day and times change with the season, so check first. | 乘 Tuần Châu – Gia Luận 渡轮去吉婆岛。每天只有几班，时间随季节变动，最好先问清楚。 | 뚜언쩌우 – 자루언 페리로 깟바섬으로. 하루 몇 편뿐이고 계절마다 시간이 바뀌니 미리 확인하세요. | トゥアンチャウ〜ザールアンのフェリーでカットバー島へ。1日数便だけで、時刻は季節で変わるので事前に確認を。
c bai-cat-co m45
ao @cat-ba.1
-
s vinh-lan-ha p20
at @cat-ba.0
c lang-chai-cai-beo p20
c phao-dai-than-cong m15
-
as @cat-ba.2
s vuon-quoc-gia-cat-ba m30`],
["dong-bac",
"Vòng Hà Giang – Cao Bằng | The Ha Giang – Cao Bang loop | 河江－高平环线 | 하장 – 까오방 일주 | ハザン〜カオバン周遊",
"Qua Mã Pí Lèng rồi rẽ sang Cao Bằng, kết thúc ở thác Bản Giốc. Gần như ngày nào cũng chạy đường đèo, nên đi chậm. | Over Ma Pi Leng, then east to Cao Bang, ending at Ban Gioc Falls. There are mountain roads almost every day, so take it slowly. | 翻过马皮冷，再转向高平，终点是板约瀑布。几乎天天走山路，慢慢开。 | 마피렝을 넘어 까오방으로 꺾어 반족 폭포에서 끝나요. 거의 매일 산길이니 천천히. | マーピーレンを越えてカオバンへ、最後はバンゾック滝。ほぼ毎日が峠道なので、ゆっくりと。",
`
n dong-van
s cot-moc-km0-ha-giang
s doc-bac-sum m60
s nui-doi-quan-ba m30
at @ha-giang.0
c doc-tham-ma m105
c dinh-vua-meo m25
ao @ha-giang.1
-
n dong-van
as @ha-giang.2
s cot-co-lung-cu m60
at m60 @ha-giang.3
c pho-co-dong-van w10
ao @ha-giang.4
-
n bao-lac
g 6:30
s deo-ma-pi-leng m35
s song-nho-que p60
at @ha-giang.5
xc c150 Chạy tiếp sang Bảo Lạc và ngủ lại đó, để hôm sau đỡ dài. Đường nhỏ, nhiều khúc cua. | Continue to Bao Lac and sleep there, so the next day is shorter. The road is narrow with many bends. | 继续开到 Bảo Lạc 过夜，第二天就不用赶长路。路窄弯多。 | 바오락까지 가서 묵으면 다음 날이 덜 길어요. 길이 좁고 굽이가 많습니다. | バオラックまで進んで一泊すると翌日が楽。道は細くカーブが多い。
-
n cao-bang
xs c240 Từ Bảo Lạc về thành phố Cao Bằng, đường núi, mất gần trọn buổi sáng. | From Bao Lac to Cao Bang city on mountain roads, most of the morning. | 从 Bảo Lạc 到高平市，山路，差不多要一上午。 | 바오락에서 까오방 시내까지 산길로 거의 오전 내내. | バオラックからカオバン市内へ。山道で午前中いっぱいかかる。
ao @cao-bang.0
-
n ban-gioc
as @cao-bang.1
s ho-thang-hen c60
c dong-nguom-ngao c90
ao @cao-bang.3
-
n ban-gioc
s thac-ban-gioc m10
at @cao-bang.2`],
["mu-cang-chai-sa-pa",
"Mù Cang Chải – Sa Pa | Mu Cang Chai – Sa Pa | 木江界－沙坝 | 무캉차이 – 사파 | ムーカンチャイ・サパ",
"Hợp nhất lúc lúa chín, khoảng cuối tháng 9: qua đèo Khau Phạ, vượt Ô Quy Hồ rồi xuống thung lũng Mường Hoa. | Best when the rice turns gold, around late September: over Khau Pha Pass, across O Quy Ho and down into Muong Hoa Valley. | 最适合九月下旬稻子黄熟时走：翻考帕山口，过乌归湖，再下到芒花谷。 | 벼가 익는 9월 말쯤이 가장 좋아요. 카우파 고개와 오꾸이호를 넘어 므엉호아 계곡으로. | 稲が実る9月末ごろがいちばん。カウファ峠とオークイホー峠を越え、ムオンホア渓谷へ下る。",
`
as @mu-cang-chai.0
s deo-khau-pha m30
at @mu-cang-chai.1
c la-pan-tan m45
ao @mu-cang-chai.2
-
g 6:30
s ruong-bac-thang-mu-cang-chai m30 180
c deo-o-quy-ho c200
ao @sa-pa.1
-
s fansipan k40
at @sa-pa.2
c ban-cat-cat m20
ao @sa-pa.0
-
s thung-lung-muong-hoa m25
at @sa-pa.3`],
["mai-chau-moc-chau",
"Mai Châu – Mộc Châu | Mai Chau – Moc Chau | 梅州－木州 | 마이쩌우 – 목쩌우 | マイチャウ・モクチャウ",
"Ngủ nhà sàn một đêm trong thung lũng lúa, hôm sau lên cao nguyên chè. Vừa cho một dịp nghỉ ba ngày. | One night in a stilt house among the rice fields, then up to the tea plateau. Just right for a three-day break. | 先在稻田谷地的高脚屋住一晚，第二天上茶叶高原。正好三天小长假。 | 논이 펼쳐진 골짜기 고상가옥에서 하룻밤, 다음 날은 차밭 고원으로. 사흘 연휴에 딱 맞아요. | 田んぼの谷の高床の家で一泊、翌日は茶畑の高原へ。3連休にちょうどいい。",
`
b ha-noi
xs c180 Rời Hà Nội lên hướng Hòa Bình, dừng ở đỉnh đèo Thung Khe. | Leave Hanoi through Hoa Binh and stop at the top of Thung Khe Pass. | 从河内出发，经和平省，在石溪山口停车。 | 하노이에서 호아빈 쪽으로 올라가 퉁케 고개 정상에서 쉬어 가요. | ハノイからホアビン方面へ。トゥンケー峠の頂上でひと休み。
s deo-thung-khe
at @mai-chau.0
c ban-lac c25
c ban-pom-coong w10
ao @mai-chau.1
-
s thac-dai-yem c90
s cau-kinh-bach-long m12
at @moc-chau.0
c doi-che-moc-chau m25
ao @moc-chau.1
-
s rung-thong-ban-ang m8
at @moc-chau.2`],
["hue-da-nang-hoi-an",
"Huế – Đà Nẵng – Hội An | Hue – Da Nang – Hoi An | 顺化－岘港－会安 | 후에 – 다낭 – 호이안 | フエ・ダナン・ホイアン",
"Kinh thành cũ, đèo Hải Vân, bãi biển rồi phố cổ. Mỗi chặng chưa tới hai giờ xe. | The old citadel, Hai Van Pass, the beach and then the old town. No leg takes more than two hours by car. | 古都、海云岭、海滩，再到古镇。每段车程都不到两小时。 | 옛 황성, 하이반 고개, 해변, 그리고 옛 거리. 어느 구간도 차로 두 시간이 안 걸려요. | 古い王宮、ハイヴァン峠、浜辺、そして旧市街。どの区間も車で2時間かからない。",
`
as @hue.0
s dai-noi-hue m10
at @hue.1
c chua-thien-mu m20
o cau-truong-tien w10
ao @hue.2
-
n lang-co
s lang-tu-duc m20
s lang-khai-dinh m20
at @hue.3
c lang-co c75
ao @hue.5
-
s deo-hai-van c25
at c50 @da-nang.0
c ngu-hanh-son m25
c bien-my-khe m15
ao @da-nang.1
o cau-rong m10
-
s lang-rau-tra-que c45
at @hoi-an.0
c pho-co-hoi-an b20
c chua-cau-hoi-an w5
ao @hoi-an.1
-
s my-son c60
at @hoi-an.2
c bien-an-bang c65
ao @hoi-an.3`],
["phong-nha-hue",
"Phong Nha – Huế | Phong Nha – Hue | 峰牙－顺化 | 퐁냐 – 후에 | フォンニャ・フエ",
"Hai ngày chui hang, hai ngày ở cố đô. Giữa đường đi ngang cầu Hiền Lương và sông Bến Hải. | Two days in caves, two days in the old capital, passing Hien Luong Bridge and the Ben Hai River on the way. | 两天钻山洞，两天逛古都，途中经过贤良桥和边海河。 | 이틀은 동굴, 이틀은 옛 수도. 가는 길에 히엔르엉 다리와 벤하이강을 지나요. | 洞窟で2日、古都で2日。途中でヒエンルオン橋とベンハイ川を通る。",
`
s hang-toi m25
at @phong-nha.0
c dong-phong-nha p30
ao @phong-nha.1
-
as @phong-nha.2
s dong-thien-duong m35
at @phong-nha.3
c suoi-nuoc-mooc m15
-
xs c240 Chạy vào Huế, hơn 200 km. Dừng chân ở cầu Hiền Lương, bên bờ sông Bến Hải. | Drive to Hue, just over 200 km. Stop at Hien Luong Bridge on the Ben Hai River. | 开往顺化，两百多公里。途中在边海河上的贤良桥停一停。 | 후에까지 200km 남짓. 벤하이강 히엔르엉 다리에서 쉬어 가세요. | フエまで200km余り。ベンハイ川のヒエンルオン橋でひと休み。
c chua-thien-mu
o cau-truong-tien w10
ao @hue.2
-
as @hue.0
s dai-noi-hue m10
at @hue.1
c lang-khai-dinh m35
ao @hue.4`],
["hoi-an-ly-son",
"Hội An – Lý Sơn | Hoi An – Ly Son | 会安－李山岛 | 호이안 – 리선섬 | ホイアン・リーソン島",
"Phố cổ một ngày, rồi ra hòn đảo trồng tỏi giữa biển. Nên đi mùa biển êm, khoảng tháng 4 tới tháng 8. | A day in the old town, then out to the garlic island. Go when the sea is calm, about April to August. | 古镇一天，再去种大蒜的海岛。最好选海面平静的四月到八月。 | 옛 거리에서 하루, 그다음 마늘 섬으로. 바다가 잔잔한 4~8월쯤이 좋아요. | 旧市街で1日、それからニンニクの島へ。海が穏やかな4〜8月ごろがいい。",
`
s pho-co-hoi-an
s chua-cau-hoi-an w5
at @hoi-an.1
c rung-dua-bay-mau m20
ao @hoi-an.3
-
xs c150 Vào cảng Sa Kỳ (Quảng Ngãi), khoảng 120 km. Gọi hỏi giờ tàu từ hôm trước và tới sớm 45 phút. | Drive to Sa Ky Port in Quang Ngai, about 120 km. Call the day before for boat times and arrive 45 minutes early. | 开往广义的 Sa Kỳ 港，约120公里。提前一天打电话问船班，并提早45分钟到。 | 꽝응아이 사끼 항구까지 약 120km. 전날 배 시간을 전화로 확인하고 45분 일찍 도착하세요. | クアンガイのサーキー港まで約120km。前日に船の時刻を電話で確認し、45分前には到着を。
at @ly-son.0
c cong-to-vo f45
ao @ly-son.1
-
s dao-ly-son b10 300
-
n ly-son
xs @ly-son.0
xc f35 Tàu về lại Sa Kỳ, rồi thêm khoảng một giờ ô tô ra sân bay Chu Lai, hoặc ngược lên Đà Nẵng. | Boat back to Sa Ky, then about an hour by car to Chu Lai Airport, or up to Da Nang. | 乘船回 Sa Kỳ，再坐约一小时车到 Chu Lai 机场，或北上岘港。 | 배로 사끼로 돌아와 차로 약 한 시간 쭈라이 공항, 또는 다낭으로. | 船でサーキーへ戻り、車で約1時間のチューライ空港か、ダナンへ。`],
["quy-nhon-phu-yen-nha-trang",
"Quy Nhơn – Phú Yên – Nha Trang | Quy Nhon – Phu Yen – Nha Trang | 归仁－富安－芽庄 | 꾸이년 – 푸옌 – 나트랑 | クイニョン・フーイエン・ニャチャン",
"Chạy dọc biển xuống phía nam, từ cát trắng Kỳ Co tới Gành Đá Đĩa, qua đèo Cả rồi vào Nha Trang. | South along the sea, from the white sand of Ky Co to the basalt columns of Ganh Da Dia, over Ca Pass and into Nha Trang. | 沿海一路向南，从奇科的白沙到石碟滩，翻过 Cả 山口进芽庄。 | 바다를 따라 남쪽으로. 끼꼬의 흰 모래에서 간다디아 주상절리, 까 고개를 넘어 나트랑까지. | 海沿いを南へ。キーコーの白い砂からガインダーディアの柱状節理、カー峠を越えてニャチャンへ。",
`
s ky-co m50
at @quy-nhon.0
c eo-gio f15
c ghenh-rang-tien-sa m45
ao @quy-nhon.1
-
as @quy-nhon.2
s ganh-da-dia c100
at @phu-yen.0
c bai-xep m45
c thap-nhan m25
ao @phu-yen.1
-
s mui-dien m50
at @phu-yen.2
xc c120 Qua đèo Cả vào Nha Trang. | Over Ca Pass and into Nha Trang. | 翻过 Cả 山口到芽庄。 | 까 고개를 넘어 나트랑으로. | カー峠を越えてニャチャンへ。
ao @nha-trang.2
-
s hon-mun f30
at @nha-trang.3
c bai-bien-nha-trang f45 60
ao @nha-trang.4
-
as @nha-trang.0
s thap-ba-ponagar m10
at @nha-trang.1
c hon-chong m7
c nha-tho-nui-nha-trang m15`],
["da-lat-nha-trang",
"Đà Lạt – Nha Trang | Da Lat – Nha Trang | 大叻－芽庄 | 달랏 – 나트랑 | ダラット・ニャチャン",
"Ở trên núi mấy hôm cho mát rồi mới xuống biển. Hai nơi cách nhau một con đèo, khoảng ba giờ rưỡi xe. | A few cool days in the hills before the sea. One mountain pass lies between them, about three and a half hours by car. | 先在山上凉快几天，再下海边。两地隔着一道山口，车程约三个半小时。 | 산에서 며칠 시원하게 지내고 바다로. 두 도시는 고개 하나 사이, 차로 세 시간 반쯤. | まず山で涼んでから海へ。2つの町は峠ひとつ、車で約3時間半。",
`
s lamvien
s xuanhuong w10
at @da-lat.0
c dinh m12
c nhathotho m8
o chodem m8
ao @da-lat.1
-
s caudat c50
s linhphuoc m35
at @da-lat.2
c langbiang m50
ao @da-lat.3
-
s datanla m15
at @da-lat.4
xc c210 Xuống Nha Trang qua đèo Khánh Lê, khoảng 135 km. Đèo hay có sương mù, nên chạy ban ngày. | Down to Nha Trang over Khanh Le Pass, about 135 km. Fog is common, so drive in daylight. | 经 Khánh Lê 山口下到芽庄，约 135 公里。山口常有雾，最好白天走。 | 카인레 고개를 넘어 나트랑으로 약 135km. 안개가 잦으니 낮에 이동하세요. | カインレー峠を越えてニャチャンへ約135km。霧が出やすいので昼間に。
ao @nha-trang.2
-
s hon-mun f30
at @nha-trang.3
c bai-bien-nha-trang f45 60
ao @nha-trang.4
-
as @nha-trang.0
s thap-ba-ponagar m10
s hon-chong m7
at @nha-trang.1`],
["mui-ne-da-lat",
"Mũi Né – Đà Lạt | Mui Ne – Da Lat | 美奈－大叻 | 무이네 – 달랏 | ムイネー・ダラット",
"Sáng còn đi chân trần trên đồi cát, tối đã phải mặc áo khoác. Hai nơi cách nhau khoảng 160 km. | Barefoot on the dunes in the morning, in a jacket by night. The two are about 160 km apart. | 早上还光脚走在沙丘上，晚上就得穿外套。两地相距约 160 公里。 | 아침엔 맨발로 모래언덕을, 밤엔 겉옷을 입어요. 두 곳은 160km쯤 떨어져 있어요. | 朝は砂丘を裸足で、夜は上着が要る。2つの町は約160km。",
`
g 14:00
c suoi-tien-mui-ne m15
c lang-chai-mui-ne m10
ao @mui-ne.1
-
g 5:30
s bau-trang j45
s doi-cat-bay j35
at @mui-ne.0
xc c240 Lên Đà Lạt, đoạn cuối là đường đèo. | Up to Da Lat; the last stretch is a mountain pass. | 上大叻，最后一段是盘山路。 | 달랏으로 올라가요. 마지막 구간은 고갯길. | ダラットへ。最後は峠道。
ao @da-lat.3
-
s lamvien
s xuanhuong w10
at @da-lat.0
c dinh m12
c domainemarie m12
o chodem m10
ao @da-lat.1
-
s caudat c50
s linhphuoc m35
at @da-lat.2
c thunglungtinhyeu m25
-
s truclam m20
s datanla m10
at @da-lat.4`],
["buon-ma-thuot-da-lat",
"Buôn Ma Thuột – Đà Lạt | Buon Ma Thuot – Da Lat | 邦美蜀－大叻 | 부온마투옷 – 달랏 | バンメトート・ダラット",
"Đi hết một dải cao nguyên: thác Dray Nur, buôn làng bên hồ Lắk, rồi theo quốc lộ 27 lên xứ thông. | Across the highlands: Dray Nur Falls, the villages by Lak Lake, then Highway 27 up to the pines. | 穿过整片高原：德雷努瀑布、勒湖边的村寨，再沿 27 号国道上到松林之城。 | 고원을 가로질러: 드라이누르 폭포, 락 호숫가 마을, 그리고 27번 국도로 소나무의 도시까지. | 高原を横切る。ドライヌール滝、ラック湖の村、そして国道27号で松の町へ。",
`
s bao-tang-the-gioi-ca-phe
at @buon-ma-thuot.0
c thac-dray-nur m45
ao @buon-ma-thuot.1
-
s buon-don c60
at @buon-ma-thuot.4
c nha-day-buon-ma-thuot c65
-
s ho-lak c80
at @buon-ma-thuot.3
xc c225 Từ hồ Lắk theo quốc lộ 27 lên Đà Lạt, khoảng 150 km đường núi. | From Lak Lake up Highway 27 to Da Lat, about 150 km of hill road. | 从勒湖沿 27 号国道上大叻，约 150 公里山路。 | 락 호수에서 27번 국도로 달랏까지 산길 150km쯤. | ラック湖から国道27号でダラットへ、山道を約150km。
ao @da-lat.3
-
s lamvien
s xuanhuong w10
at @da-lat.0
c dinh m12
c nhathotho m8
o chodem m8
ao @da-lat.1`],
["sai-gon-vung-tau-mui-ne",
"Sài Gòn – Vũng Tàu – Mũi Né | Saigon – Vung Tau – Mui Ne | 西贡－头顿－美奈 | 사이공 – 붕따우 – 무이네 | サイゴン・ブンタウ・ムイネー",
"Không đi cao tốc mà đi đường ven biển, qua Hồ Tràm, La Gi, tới ngọn hải đăng Kê Gà rồi lên đồi cát. | Skip the expressway and follow the coast through Ho Tram and La Gi to Ke Ga lighthouse, then on to the dunes. | 不走高速，沿海边公路经 Hồ Tràm、La Gi 到鸡牙灯塔，再上沙丘。 | 고속도로 대신 해안길로. 호짬, 라지를 지나 께가 등대, 그리고 모래언덕까지. | 高速ではなく海沿いの道で。ホーチャム、ラジーを通ってケーガー灯台、そして砂丘へ。",
`
s dinh-doc-lap
s nha-tho-duc-ba w8
s buu-dien-trung-tam-sai-gon w2
at @tp-ho-chi-minh.0
c bao-tang-chung-tich-chien-tranh w15
c cho-ben-thanh w18
o pho-di-bo-nguyen-hue w12
ao @tp-ho-chi-minh.1
-
s bach-dinh c140
at @vung-tau.0
c mui-nghinh-phong m10
c hai-dang-vung-tau m12
ao @vung-tau.1
-
n phan-thiet
xs c180 Chạy dọc biển qua Hồ Tràm, Bình Châu, La Gi. | Follow the coast through Ho Tram, Binh Chau and La Gi. | 沿海边经 Hồ Tràm、Bình Châu、La Gi。 | 호짬, 빈쩌우, 라지를 지나 해안을 따라 달립니다. | ホーチャム、ビンチャウ、ラジーと海沿いを走る。
at @phan-thiet.2
c hai-dang-ke-ga m10
ao @phan-thiet.3
-
s doi-cat-bay m45
at @mui-ne.0
c suoi-tien-mui-ne m12
c lang-chai-mui-ne m10
ao @mui-ne.1`],
["cu-chi-tay-ninh",
"Củ Chi – Tây Ninh | Cu Chi – Tay Ninh | 古芝－西宁 | 구찌 – 떠이닌 | クチ・タイニン",
"Hai ngày rời Sài Gòn: hôm đầu chui địa đạo, hôm sau đi cáp treo lên đỉnh núi Bà Đen. | Two days out of Saigon: crawl through the tunnels on day one, ride the cable car up Ba Den Mountain on day two. | 离开西贡两天：头一天钻地道，第二天坐缆车上黑婆山。 | 사이공을 떠나 이틀: 첫날은 땅굴, 다음 날은 케이블카로 바덴산 정상에. | サイゴンを離れて2日。初日は地下トンネル、翌日はロープウェイでバーデン山へ。",
`
s dia-dao-cu-chi c90
at @tp-ho-chi-minh.4
c toa-thanh-cao-dai c90
ao @tay-ninh.1
-
s nui-ba-den m25
at @tay-ninh.0
c chua-go-ken m25`],
["vong-mien-tay",
"Một vòng miền Tây | Around the Mekong Delta | 湄公河三角洲一圈 | 메콩 델타 한 바퀴 | メコンデルタひと回り",
"Bến Tre, Cần Thơ, Châu Đốc, Sa Đéc rồi về: chợ nổi, rừng tràm, làng hoa, bữa nào cũng có cá. | Ben Tre, Can Tho, Chau Doc, Sa Dec and home: floating markets, a cajuput forest, a flower village, and fish at every meal. | 槟椥、芹苴、朱笃、沙沥再回来：水上市场、白千层林、花村，顿顿有鱼。 | 벤째, 껀터, 쩌우독, 사덱을 돌아 집으로: 수상시장, 멜라루카 숲, 꽃 마을, 끼니마다 생선. | ベンチェ、カントー、チャウドック、サデックを回って戻る。水上市場、メラルーカの森、花の村、毎食の魚。",
`
xs m25 Ra bến thuyền gần cầu Rạch Miễu. | Ride to the boat landing near Rach Mieu Bridge. | 前往沥妙大桥附近的码头。 | 락미에우 다리 근처 선착장으로 가요. | ラックミエウ橋近くの船着き場へ。
s con-phung p15
s lang-nghe-keo-dua p15
at @ben-tre.0
xc c135 Sang Cần Thơ, khoảng 110 km. | On to Can Tho, about 110 km. | 前往芹苴，约 110 公里。 | 껀터로 이동, 약 110km. | カントーへ、約110km。
o ben-ninh-kieu w10
ao @can-tho.1
-
g 5:00
s cho-noi-cai-rang p40
as @can-tho.2
s nha-co-binh-thuy m30
at @can-tho.0
xc c165 Đi tiếp lên Châu Đốc, khoảng 120 km. | Continue up to Chau Doc, about 120 km. | 继续前往朱笃，约 120 公里。 | 쩌우독까지 약 120km 더 갑니다. | さらにチャウドックへ、約120km。
ao @chau-doc.1
-
s rung-tram-tra-su c40
at @chau-doc.2
c ba-chua-xu-nui-sam c35
c nui-sam m10
ao @chau-doc.3
-
s lang-cham-chau-phong m25
at @chau-doc.0
c nha-co-huynh-thuy-le c140
ao @sa-dec.1
-
s lang-hoa-sa-dec m12
at @sa-dec.0`],
["can-tho-ca-mau",
"Cần Thơ xuống Đất Mũi | Can Tho down to the Cape | 从芹苴到金瓯角 | 껀터에서 까마우곶까지 | カントーからカマウ岬へ",
"Đi về phía nam cho tới khi hết đường: chùa Dơi, nhà Công tử Bạc Liêu, rồi cột mốc cuối cùng ở Đất Mũi. | South until the road runs out: the Bat Pagoda, the Bac Lieu Prince's house, then the last marker at the Cape. | 一路向南，直到路的尽头：蝙蝠寺、薄辽公子的宅子，最后是金瓯角的界标。 | 길이 끝날 때까지 남쪽으로: 박쥐 사원, 박리에우 공자의 집, 그리고 까마우곶의 마지막 표지석. | 道が尽きるまで南へ。コウモリ寺、バクリエウの若旦那の家、そして最南端の標柱。",
`
g 5:00
s cho-noi-cai-rang p40
as @can-tho.2
at @can-tho.0
c nha-co-binh-thuy m30
o ben-ninh-kieu w10
ao @can-tho.1
-
n bac-lieu
s chua-doi c75
at @soc-trang-bac-lieu.1
c dien-gio-bac-lieu c75
c nha-cong-tu-bac-lieu m30
ao @soc-trang-bac-lieu.2
-
n nam-can
g 6:30
v c60
at c225 @ca-mau.0
c mui-ca-mau w10
ao @ca-mau.1
-
g 6:30
s hon-da-bac c130
at c50 @ca-mau.2
c rung-u-minh-ha m8 180`],
["chau-doc-ha-tien-phu-quoc",
"Châu Đốc – Hà Tiên – Phú Quốc | Chau Doc – Ha Tien – Phu Quoc | 朱笃－河仙－富国岛 | 쩌우독 – 하띠엔 – 푸꾸옥 | チャウドック・ハティエン・フーコック",
"Từ rừng tràm ra tới biển mà không cần máy bay: đi dọc biên giới tới Hà Tiên rồi lên tàu ra đảo. | From cajuput forest to the sea without flying: along the border to Ha Tien, then by boat to the island. | 从白千层林一直到海边，不用坐飞机：沿边境到河仙，再乘船上岛。 | 비행기 없이 숲에서 바다까지: 국경을 따라 하띠엔으로, 그다음 배로 섬에. | 飛行機なしで森から海へ。国境沿いにハティエンへ、そこから船で島へ。",
`
s rung-tram-tra-su c40
at @chau-doc.2
c ba-chua-xu-nui-sam c35
c nui-sam m10
ao @chau-doc.1
-
s thach-dong c150
at @ha-tien.1
c mui-nai m25
ao @ha-tien.2
-
xs f80 Tàu cao tốc Hà Tiên – Phú Quốc, khoảng 1–2 giờ tùy hãng. Biển động thì chuyến có thể bị hoãn. | Fast boat from Ha Tien to Phu Quoc, 1 to 2 hours depending on the operator. Rough seas can delay sailings. | 河仙到富国岛的高速船，视公司约 1–2 小时。风浪大时可能停航或延误。 | 하띠엔 – 푸꾸옥 쾌속선, 회사에 따라 1~2시간. 파도가 높으면 지연될 수 있어요. | ハティエン〜フーコックの高速船は会社により1〜2時間。海が荒れると遅れることも。
c suoi-tranh m20
o dinh-cau-cho-dem w10
ao @phu-quoc.1
-
s nha-tu-phu-quoc m40
s bai-khem m8 60
at @phu-quoc.0
c bai-sao m12
-
g 8:00
s cap-treo-hon-thom m45
at @phu-quoc.2
c chua-ho-quoc m30
ao @phu-quoc.3
-
s lang-chai-ham-ninh m35
at @phu-quoc.4`],
["vung-tau-con-dao",
"Vũng Tàu – Côn Đảo | Vung Tau – Con Dao | 头顿－昆岛 | 붕따우 – 꼰다오 | ブンタウ・コンダオ",
"Một ngày ở Vũng Tàu rồi lên tàu ra Côn Đảo. Hợp từ khoảng tháng 3 tới tháng 9, lúc biển êm. | A day in Vung Tau, then the boat to Con Dao. Best from about March to September, when the sea is calm. | 头顿玩一天，再坐船去昆岛。约三月到九月海面平静，最合适。 | 붕따우에서 하루, 그다음 배로 꼰다오로. 바다가 잔잔한 3~9월쯤이 좋아요. | ブンタウで1日、それから船でコンダオへ。海が穏やかな3〜9月ごろがいい。",
`
s tuong-chua-kito-vua
s mui-nghinh-phong m5
at @vung-tau.0
c hai-dang-vung-tau m12
c bai-sau m12
ao @vung-tau.1
-
xs f225 Tàu cao tốc ra Côn Đảo. Tàu chỉ chạy vài ngày trong tuần, mùa biển động có thể nghỉ; khi đó bay từ TP.HCM. | Fast boat to Con Dao. It sails only a few days a week and may stop in the rough season; then fly from Ho Chi Minh City. | 高速船去昆岛。每周只开几天，风浪季可能停航，那时可从胡志明市飞。 | 꼰다오행 쾌속선. 일주일에 며칠만 다니고 파도철엔 쉬기도 해요. 그럴 땐 호찌민시에서 비행기로. | コンダオ行きの高速船。週に数日だけで、海が荒れる時期は休むことも。その時はホーチミン市から飛行機で。
c nha-tu-con-dao m20
o nghia-trang-hang-duong m10
ao @con-dao.1
-
s hon-bay-canh f30
at @con-dao.2
c mieu-ba-phi-yen f40
-
s bai-dam-trau m30
at @con-dao.0`],
];

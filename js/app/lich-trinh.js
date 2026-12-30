// Dạo Việt — Lịch trình gợi ý cho từng vùng: đi đâu, ăn gì ở chỗ nào, đi bằng gì.
import { CUNG, KIEU_DI } from "./lich-trinh-them.js";

// Mỗi dòng là một chặng, dấu - là sang ngày mới.
//   s / t / c / o   = sáng, trưa, chiều, tối; theo sau là mã địa danh rồi cách đi và số phút ước chừng
//   as / at / ac / ao = bữa ăn; năm thứ tiếng cách nhau bằng dấu |  (Việt | Anh | Trung | Hàn | Nhật)
//   xs / xt / xc / xo = chặng chưa có trang riêng: cách đi, rồi lời gợi ý bằng năm thứ tiếng
//   n / v / g / b   = nơi ngủ đêm đó (mã trong gio-di.js), đường về cuối ngày, giờ bắt đầu ngày, nơi xuất phát ngày đầu; chỉ ghi khi khác thường
// Giờ giấc từng ngày do gio-di.js xếp: ăn sáng, đi đường, nghỉ trưa, về chỗ ở, ăn tối.
// Cách đi: w đi bộ, b xe đạp, m xe máy hoặc taxi, c ô tô, p thuyền, f ca nô hoặc tàu cao tốc, k cáp treo, j xe jeep, r tàu hỏa, h đi bộ đường rừng, y máy bay
const RAW = {
"ha-noi": `
g 6:30
s lang-bac
s chua-mot-cot w5
s van-mieu-quoc-tu-giam m10
at Bún chả ở phố Hàng Quạt hoặc phố Lê Văn Hưu. | Bun cha, grilled pork with noodles, on Hang Quat or Le Van Huu street. | 在 Hàng Quạt 街或 Lê Văn Hưu 街吃烤肉米粉（bún chả）。 | 항꽛 거리나 레반흐우 거리에서 분짜. | ハンクアット通りかレーヴァンフウ通りでブンチャー。
c chua-tran-quoc m15
c hoang-thanh-thang-long m12
ao Phở cuốn, phở chiên phồng ở phố Ngũ Xã, sát hồ Trúc Bạch. | Fresh pho rolls and puffed fried pho on Ngu Xa street, right by Truc Bach Lake. | 竹帛湖边 Ngũ Xã 街的河粉卷和炸河粉。 | 쭉박 호숫가 응우싸 거리에서 퍼꾸온과 튀긴 퍼. | チュックバック湖そばのグーサー通りで、生春巻き風フォークオンと揚げフォー。
-
as Phở bò ở phố Bát Đàn hoặc Lý Quốc Sư. | Beef pho on Bat Dan or Ly Quoc Su street. | 在 Bát Đàn 街或 Lý Quốc Sư 街吃牛肉河粉。 | 밧단 거리나 리꾸옥쓰 거리에서 소고기 쌀국수. | バットダン通りかリークオックスー通りで牛肉のフォー。
s ho-hoan-kiem w10
s nha-tho-lon-ha-noi w7
s pho-co-ha-noi w7
at Bún ốc, bánh tôm trong ngõ chợ Đồng Xuân, bán tới khoảng 5 giờ chiều. | Snail noodles and shrimp cakes in Dong Xuan market alley, which closes around 5 pm. | 同春市场小巷里的螺蛳米粉和虾饼，大约下午5点收摊。 | 동쑤언 시장 골목의 우렁이 국수와 새우전. 오후 5시쯤 문을 닫아요. | ドンスアン市場の路地でタニシの麺とエビの揚げ物。夕方5時ごろまで。
c cho-dong-xuan w12
c nha-tu-hoa-lo m12
ao Chả cá Lã Vọng ở phố Chả Cá; sau đó uống cà phê trứng ở phố Nguyễn Hữu Huân. | Turmeric fish with dill on Cha Ca street, then egg coffee on Nguyen Huu Huan street. | Chả Cá 街的姜黄莳萝煎鱼，之后去 Nguyễn Hữu Huân 街喝蛋咖啡。 | 짜까 거리의 강황 생선구이, 그다음 응우옌흐우후언 거리에서 에그커피. | チャーカー通りの魚のターメリック焼き、そのあとグエンフウフアン通りでエッグコーヒー。
-
s lang-gom-bat-trang c40
at Canh măng mực trong mâm cỗ Bát Tràng, nên gọi đặt trước ở quán trong làng. | Bamboo shoot and squid soup from the Bat Trang feast; call ahead to a village restaurant. | 钵场宴席上的笋丝鱿鱼汤，最好提前向村里的餐馆预订。 | 밧짱 잔칫상의 죽순 오징어국. 마을 식당에 미리 예약하세요. | バッチャンの宴席料理、タケノコとイカのスープ。村の食堂に予約を。
c cau-long-bien m40`,
"ha-giang": `
n dong-van
s cot-moc-km0-ha-giang
s doc-bac-sum m60
s nui-doi-quan-ba m30
at Phở Tráng Kìm chan nước gà đồi, ở xã Đông Hà trên đường từ Quản Bạ đi Yên Minh. | Trang Kim pho, hand-rolled noodles in hill chicken broth, in Dong Ha on the road from Quan Ba to Yen Minh. | 管簿到安明路上 Đông Hà 乡的 Tráng Kìm 手工河粉，配走地鸡汤。 | 꽌바에서 옌민으로 가는 길, 동하 마을의 짱낌 쌀국수(토종닭 육수). | クアンバからイエンミンへ向かう道沿い、ドンハー村のチャンキム・フォー（地鶏スープ）。
c ruong-bac-thang-yen-minh m60
c doc-tham-ma m50
ao Lẩu gà đen, thịt trâu gác bếp ở phố cổ Đồng Văn. | Black chicken hotpot and smoked buffalo in Dong Van Old Quarter. | 同文古街的乌鸡火锅和烟熏水牛肉。 | 동반 옛 거리에서 오골계 전골과 훈제 물소고기. | ドンヴァン旧市街で烏骨鶏の鍋と燻製水牛肉。
-
n dong-van
as Bánh cuốn trứng chấm nước xương ở phố cổ Đồng Văn. | Egg rice rolls dipped in bone broth in Dong Van Old Quarter. | 同文古街的鸡蛋肠粉，蘸骨头汤吃。 | 동반 옛 거리에서 사골국에 찍어 먹는 달걀 반꾸온. | ドンヴァン旧市街で、骨のスープにつけて食べる卵入りバインクオン。
s dinh-vua-meo m35
s cot-co-lung-cu m60
at m50 Thắng cố, mèn mén ở chợ Đồng Văn, đông nhất sáng Chủ nhật. | Thang co stew and steamed corn at Dong Van market, busiest on Sunday morning. | 同文集市的 thắng cố 杂锅和玉米饭，周日上午最热闹。 | 동반 시장에서 탕꼬와 멘멘. 일요일 아침이 가장 붐벼요. | ドンヴァン市場でタンコーとメンメン。日曜の朝がいちばんにぎやか。
c bai-da-mat-trang m10
c pho-co-dong-van m10
ao Phố cổ Đồng Văn buổi tối: đồ nướng, xôi ngũ sắc. | An evening in Dong Van old quarter: grilled skewers and five-colour sticky rice. | 晚上逛同文老街：烧烤和五色糯米饭。 | 저녁엔 동반 옛 거리에서 숯불구이와 오색 찹쌀밥. | 夜はドンヴァン旧市街で串焼きと五色おこわ。
-
n du-gia
g 6:30
s deo-ma-pi-leng m35
s song-nho-que p60
at Thịt lợn đen ở trung tâm Mèo Vạc, thêm đĩa rau theo mùa. | Black pork in the centre of Meo Vac, with a plate of seasonal greens. | 苗旺中心的黑猪肉，再来一盘时令青菜。 | 메오박 중심가에서 흑돼지에 제철 나물 한 접시. | メオヴァック中心部で黒豚と季節の青菜。
xc m150 Chạy sang Du Già, đường núi vắng, tới nơi thì trời vừa tối. | Ride on to Du Gia on a quiet mountain road, arriving around dusk. | 前往游家，山路安静，到时天刚黑。 | 한적한 산길로 주지아까지. 도착하면 해 질 무렵이에요. | 静かな山道をズーザーへ。着くころには日暮れ。
ao Ăn cơm homestay ở Du Già; hỏi chủ nhà xem hôm đó có gà bản hay cá suối. | Homestay dinner in Du Gia; ask your host if there is village chicken or stream fish that day. | 在游家民宿吃晚饭，可以问主人当天有没有土鸡或溪鱼。 | 주지아 홈스테이에서 저녁. 그날 토종닭이나 민물고기가 있는지 주인에게 물어보세요. | ズーザーのホームステイで夕食。その日に地鶏か川魚があるか、宿の人に聞いてみて。
-
n ha-giang
s thung-lung-du-gia
xc m130 Chạy về thành phố Hà Giang, khoảng 70 km đường núi. | Ride back to Ha Giang city, about 70 km of mountain road. | 骑车返回河江市，约70公里山路。 | 하장 시내로 돌아가요. 산길로 70km쯤이에요. | ハザン市へ戻る。山道を約70km。
ao Về thành phố Hà Giang, quán cháo ấu tẩu mở từ chiều. Chọn quán lâu năm, vì củ ấu tẩu nấu chưa kỹ có độc. | Back in Ha Giang city, au tau porridge stalls open from late afternoon. Pick a long-running one: the root is poisonous if undercooked. | 回到河江市，ấu tẩu 粥店从傍晚开始营业。请选老店，这种块根没煮透会有毒。 | 하장 시내로 돌아오면 오후 늦게 어우떠우 죽집이 문을 열어요. 덜 익히면 독이 있는 뿌리라 오래된 가게를 고르세요. | ハザン市内へ戻ると、夕方からアウタウ粥の店が開く。火の通りが足りないと毒のある根なので、長く続く店を選んで。`,
"sa-pa": `
s ban-cat-cat m15
at Cá hồi, cá tầm Sa Pa làm gỏi hoặc lẩu, có nhiều ở trung tâm thị xã. | Sa Pa salmon and sturgeon, raw or in hotpot, easy to find in the town centre. | 沙坝三文鱼和鲟鱼，可生拌或涮锅，镇中心很多。 | 사파 연어와 철갑상어를 회나 전골로, 시내에 많아요. | サパのサーモンやチョウザメを刺身か鍋で。町の中心に店が多い。
c thac-bac-sa-pa m30
c deo-o-quy-ho m10
ao Thịt nướng cuốn cải mèo, trứng nướng, cơm lam quanh Nhà thờ đá. | Grilled pork wrapped in greens, grilled eggs and bamboo rice around the Stone Church. | 石头教堂周围的烤肉卷芥菜、烤蛋和竹筒饭。 | 돌 성당 주변에서 갓에 싼 꼬치구이, 구운 달걀, 대나무통밥. | 石造り教会のまわりで、からし菜巻きの串焼き、焼き卵、竹筒ご飯。
-
s fansipan k40
at Lợn cắp nách quay, rau su su luộc ở các quán trong thị xã. | Roast local pig and boiled chayote greens at restaurants in town. | 镇上餐馆的烤小黑猪和水煮佛手瓜苗。 | 시내 식당에서 토종 새끼돼지 구이와 데친 차요테 순. | 町の食堂で小豚のローストとハヤトウリの若菜。
c nha-tho-da-sa-pa m10
-
s thung-lung-muong-hoa m30
at Gà đồi nướng, cơm lam ở homestay bản Tả Van. | Grilled hill chicken and bamboo rice at a homestay in Ta Van village. | 塔万村民宿的烤走地鸡和竹筒饭。 | 따반 마을 홈스테이에서 토종닭 구이와 대나무통밥. | タヴァン村のホームステイで地鶏の炭火焼きと竹筒ご飯。`,
"ninh-binh": `
s trang-an m15
at Thịt dê núi và cơm cháy ở khu Tràng An, Trường Yên. | Mountain goat and crispy rice around Trang An and Truong Yen. | 长安、长安乡一带的山羊肉和锅巴。 | 짱안·쯔엉옌 일대에서 염소고기와 누룽지. | チャンアン周辺でヤギ肉とおこげご飯。
c co-do-hoa-lu m20
c chua-bai-dinh m25
ao Miến lươn trộn hoặc miến lươn nước ở trung tâm Ninh Bình. | Eel glass noodles, dry or in soup, in central Ninh Binh. | 宁平市中心的鳝鱼粉丝，干拌或带汤。 | 닌빈 시내에서 장어 당면(비빔 또는 국물). | ニンビン中心部でウナギの春雨（和え麺かスープ）。
-
s hang-mua
s tam-coc-bich-dong b15
at Dê tái chanh ở Tam Cốc; mùa hè có thêm ốc núi. | Goat with lime in Tam Coc; mountain snails too in summer. | 三谷的柠檬山羊肉，夏天还有山螺。 | 땀꼭에서 라임 염소고기, 여름엔 산우렁이도. | タムコックでヤギのライム和え。夏は山カタツムリも。
c nha-tho-da-phat-diem c50
av Gỏi cá nhệch ở Kim Sơn, gần nhà thờ Phát Diệm. | Rice-paddy eel salad in Kim Son, near Phat Diem Cathedral. | 金山的生拌鳗鱼片，就在发艳教堂附近。 | 팟지엠 성당 근처 낌선에서 넥 생선회 무침. | ファットジエム教会近く、キムソンでニェック（ウナギに似た魚）の刺身。`,
"ha-long": `
s vinh-ha-long p45 180
at Ăn trưa hải sản ngay trên tàu, thường có sẵn trong vé tour. | Seafood lunch on the boat, usually included in the tour. | 在船上吃海鲜午餐，一般包含在行程里。 | 배 위에서 해산물 점심, 보통 투어에 포함돼 있어요. | 船の上で海鮮ランチ。たいていツアー代に含まれる。
c hang-sung-sot p40
c dao-ti-top p20
ao Chả mực giã tay ở khu Hòn Gai, quanh chợ Hạ Long 1. | Hand-pounded squid cakes in Hon Gai, around Ha Long 1 market. | 鸿基区下龙一市场周边的手打鱿鱼饼。 | 혼가이 지역 하롱1 시장 주변의 손으로 다진 오징어 어묵. | ホンガイ地区、ハロン第1市場周辺の手つきイカのさつま揚げ。
-
as Bánh cuốn hoặc xôi trắng ăn với chả mực ở khu Hòn Gai. | Rice rolls or sticky rice with squid cake in Hon Gai. | 鸿基一带的肠粉或糯米饭配鱿鱼饼。 | 혼가이에서 반꾸온이나 흰 찹쌀밥에 오징어 어묵. | ホンガイ地区でバインクオンか白いおこわにイカのさつま揚げ。
s yen-tu c70
at Măng trúc Yên Tử và cơm rau rừng ở chân núi. | Yen Tu bamboo shoots and wild greens at the foot of the mountain. | 山脚下的安子竹笋和野菜饭。 | 산 아래에서 옌뜨 죽순과 산나물 밥. | ふもとでイェントゥの竹の子と山菜ご飯。`,
"cao-bang": `
s pac-bo c75
c ho-thang-hen c70
ao Vịt quay 7 vị trên phố Kim Đồng, thành phố Cao Bằng; trời lạnh thì tìm thêm bánh áp chao nóng. | Seven-spice roast duck on Kim Dong street, Cao Bang city; on cold nights look for hot fried duck cakes too. | 高平市金童街的七味烤鸭，天冷时再找热乎的鸭肉炸糕。 | 까오방 시내 낌동 거리에서 일곱 가지 향신료 오리구이. 추운 날엔 뜨거운 압차오도 찾아보세요. | カオバン市キムドン通りで七味アヒルのロースト。寒い日は熱々の揚げ餅も。
-
as Bánh cuốn canh, chan nước xương nóng, ở trung tâm thành phố. | Rice rolls served in hot bone broth, in the city centre. | 市中心的肠粉配热骨汤。 | 시내에서 뜨거운 사골국에 담가 먹는 반꾸온. | 市内中心部で、熱い骨スープに浸すバインクオン。
v c130
s thac-ban-gioc c130
at Ăn trưa ở khu Bản Giốc; mùa thu nhớ hỏi hạt dẻ Trùng Khánh. | Lunch near Ban Gioc; in autumn, ask for Trung Khanh chestnuts. | 在板约瀑布一带吃午饭，秋天记得找重庆县的栗子。 | 반족 폭포 근처에서 점심, 가을엔 쭝카인 밤을 찾아보세요. | バンゾック周辺で昼食。秋ならチュンカイン栗を探してみて。
c dong-nguom-ngao m10
ao Cơm nhà sàn đá ở bản Khuổi Ky, cách thác vài phút. | Dinner in a stone stilt house in Khuoi Ky village, minutes from the falls. | 离瀑布几分钟的 Khuổi Ky 石头村，在石头吊脚楼吃晚饭。 | 폭포에서 몇 분 거리, 쿠오이끼 돌집 마을에서 저녁. | 滝から数分のクオイキー村、石の高床式の家で夕食。
-
g 6:30
s phja-oac c150 240
at Ăn trưa ở Nguyên Bình, mua thêm miến dong Phja Đén về làm quà. | Lunch in Nguyen Binh, and pick up some Phja Den canna noodles to take home. | 在元平吃午饭，顺便买些 Phja Đén 蕉芋粉丝带回家。 | 응우옌빈에서 점심, 피아덴 당면은 선물로 사 가세요. | グエンビンで昼食。ピアデン春雨をお土産に。`,
"moc-chau": `
s thac-dai-yem m15
s cau-kinh-bach-long m12
at Bê chao và cá suối ở trung tâm Mộc Châu. | Flash-fried veal and stream fish in central Moc Chau. | 木州中心的炸小牛肉和溪鱼。 | 목쩌우 시내에서 송아지 튀김(베짜오)과 민물고기. | モクチャウ中心部で子牛の素揚げと川魚。
c doi-che-moc-chau m25
ao Xôi, cá nướng, rau cải mèo trong nhà sàn bản Áng. | Sticky rice, grilled fish and mountain greens in a stilt house in Ang village. | 在 Áng 村的吊脚楼吃糯米饭、烤鱼和高山芥菜。 | 앙 마을 고상가옥에서 찹쌀밥, 생선구이, 산갓나물. | アーン村の高床式の家でおこわ、焼き魚、からし菜。
-
s rung-thong-ban-ang m8
at Sữa tươi, sữa chua, bánh sữa ở các cửa hàng nông trường dọc quốc lộ 6. | Fresh milk, yoghurt and milk cakes at farm shops along Highway 6. | 6号国道沿线农场店的鲜奶、酸奶和奶糕。 | 6번 국도변 목장 가게에서 우유, 요구르트, 우유과자. | 国道6号沿いの牧場直営店で牛乳、ヨーグルト、ミルク菓子。`,
"mai-chau": `
s deo-thung-khe m25
at Cơm lam và đồ nướng ở dãy quán trên đỉnh đèo. | Bamboo rice and grilled bites at the stalls on top of the pass. | 山口顶上小摊的竹筒饭和烧烤。 | 고갯마루 노점에서 대나무통밥과 구이. | 峠の頂上の屋台で竹筒ご飯と焼き物。
c ban-lac c25
c ban-pom-coong w10
ao Mâm cơm Thái ở nhà sàn: cá suối nướng, gà đồi, xôi ngũ sắc. | A Thai family tray in a stilt house: grilled stream fish, hill chicken, five-colour sticky rice. | 吊脚楼里的泰族家常饭：烤溪鱼、走地鸡、五色糯米饭。 | 고상가옥에서 타이족 밥상: 민물고기 구이, 토종닭, 오색 찹쌀밥. | 高床式の家でターイ族の食卓。川魚の炭火焼き、地鶏、五色おこわ。
-
s pu-luong c90
at Vịt Cổ Lũng nướng hoặc luộc ở các bản trong Pù Luông. | Co Lung duck, grilled or boiled, in the villages of Pu Luong. | 普龙各村的 Cổ Lũng 鸭，可烤可白切。 | 뿌루옹 마을에서 꼬룽 오리 구이나 수육. | プールオンの村でコールン鴨を焼きか茹でで。`,
"cat-ba": `
s vinh-lan-ha p20
at Hải sản trên tàu hoặc trên bè cá trong vịnh. | Seafood on the boat or on a floating fish farm in the bay. | 在船上或海湾里的渔排上吃海鲜。 | 배 위나 만 안의 수상 양식장에서 해산물. | 船の上か、湾に浮かぶいけすで海鮮。
c bai-cat-co m15
ao Các quán hải sản dọc đường Một Tháng Tư, sát bến tàu. | Seafood restaurants along Mot Thang Tu street by the pier. | 码头边 Một Tháng Tư 街上的海鲜店。 | 선착장 옆 못탕뜨 거리의 해산물 식당. | 船着き場そば、モッタントゥー通りの海鮮食堂。
-
as Bún tôm hoặc bánh đa cua ở trung tâm Cát Bà. | Shrimp vermicelli or crab noodle soup in the centre of Cat Ba. | 吉婆镇中心的虾米粉或蟹汤面。 | 깟바 중심가에서 새우 분이나 게살 국수. | カットバー中心部でエビのブンか蟹の麺。
s vuon-quoc-gia-cat-ba m30
c phao-dai-than-cong m30
c lang-chai-cai-beo m12`,
"hue": `
as Bún bò Huế ở đường Nguyễn Công Trứ hoặc Nguyễn Du. | Bun bo Hue, spicy beef noodles, on Nguyen Cong Tru or Nguyen Du street. | Nguyễn Công Trứ 街或 Nguyễn Du 街的顺化牛肉米粉。 | 응우옌꽁쯔 거리나 응우옌주 거리에서 분보후에. | グエンコンチュー通りかグエンズー通りでブンボーフエ。
s dai-noi-hue m10
at Cơm hến, bún hến ở Cồn Hến. | Baby clam rice or noodles on Hen Islet. | 贝洲（Cồn Hến）的蚬子饭和蚬子米粉。 | 꼰헨 섬에서 재첩 비빔밥과 재첩 국수. | ヘン島（コンヘン）でシジミご飯とシジミの和え麺。
c chua-thien-mu m20
c cho-dong-ba m20
o cau-truong-tien w10
ao Bánh bèo, nậm, lọc ở đường Nguyễn Bỉnh Khiêm; chè hẻm đường Hùng Vương. | Steamed rice cakes on Nguyen Binh Khiem street, then sweet soups in the alley off Hung Vuong. | Nguyễn Bỉnh Khiêm 街的浮萍糕、米粉糕、木薯虾饺，再去 Hùng Vương 街小巷吃甜品。 | 응우옌빈키엠 거리에서 반베오·반남·반록, 그다음 훙브엉 골목에서 쩨. | グエンビンキエム通りでバインベオなどの蒸し餅、フンヴオン通りの路地でチェー。
-
s lang-tu-duc m20
s lang-khai-dinh m20
at Bún thịt nướng ở Kim Long. | Grilled pork noodles in Kim Long. | 金龙一带的烤肉米粉。 | 낌롱에서 분팃느엉. | キムロン地区でブンティットヌオン。
c lang-minh-mang m25
c cau-ngoi-thanh-toan m35
ao Bánh khoái, nem lụi ở đường Đinh Tiên Hoàng. | Crispy banh khoai pancakes and lemongrass skewers on Dinh Tien Hoang street. | Đinh Tiên Hoàng 街的脆煎饼和香茅烤肉串。 | 딘띠엔호앙 거리에서 반코아이와 넴루이. | ディンティエンホアン通りでバインコアイとネムルイ。
-
g 6:15
v c75
s vuon-quoc-gia-bach-ma c70 240
at c50 Hàu và hải sản ở đầm Lập An, ngay cạnh Lăng Cô. | Oysters and seafood by Lap An lagoon, next to Lang Co. | 陵姑旁立安潟湖边的牡蛎和海鲜。 | 랑꼬 바로 옆 랍안 석호에서 굴과 해산물. | ランコーのすぐ隣、ラップアン潟で牡蠣と海鮮。
c lang-co m8 120`,
"da-nang": `
s nha-tho-con-ga
s bao-tang-cham w15
at Mì Quảng hoặc bánh tráng cuốn thịt heo ở trung tâm. | Mi Quang noodles or pork rolled in rice paper in the city centre. | 市中心的广南面或米纸卷猪肉。 | 시내에서 미꽝이나 돼지고기 라이스페이퍼 쌈. | 市内中心部でミークアンか、豚肉のライスペーパー巻き。
c ngu-hanh-son m25
c bien-my-khe m15
ao Hải sản dọc đường biển Võ Nguyên Giáp. | Seafood along the beach road, Vo Nguyen Giap. | 海滨路 Võ Nguyên Giáp 沿线的海鲜。 | 해변도로 보응우옌잡 거리의 해산물. | 海沿いのヴォーグエンザップ通りで海鮮。
o cau-rong m10
-
s ba-na-hills c45
at Ăn trưa ở các nhà hàng trong khu Bà Nà, đi trước 11 giờ 30 cho đỡ chen. | Lunch at the restaurants inside Ba Na; go before 11:30 to skip the crowd. | 在巴拿山景区内的餐厅吃午饭，11点半前去人少些。 | 바나힐 안 식당에서 점심. 11시 30분 전에 가면 덜 붐벼요. | バーナー内のレストランで昼食。11時半前なら混雑を避けやすい。
ao Ốc hút và đồ ăn vặt ở chợ Cồn. | Stir-fried snails and street snacks at Con market. | Cồn 市场的炒螺和小吃。 | 꼰 시장에서 우렁이 볶음과 길거리 간식. | コン市場で巻き貝の炒め物と屋台の軽食。
-
s ban-dao-son-tra m30
at Bánh xèo, nem lụi ở đường Hoàng Diệu. | Sizzling pancakes and pork skewers on Hoang Dieu street. | Hoàng Diệu 街的越式煎饼和烤肉串。 | 호앙지에우 거리에서 반쎄오와 넴루이. | ホアンジエウ通りでバインセオとネムルイ。
c deo-hai-van m45`,
"hoi-an": `
s lang-rau-tra-que b15
s bien-an-bang b10 60
at Tam hữu và bánh xèo cuốn rau vừa hái, ăn ngay trong làng rau. | Shrimp and pork wrapped in herbs, and pancakes with just-picked greens, right in the village. | 就在菜村里吃：虾肉香菜卷，和现摘青菜配煎饼。 | 채소 마을 안에서 갓 딴 채소로 싸 먹는 땀흐우와 반쎄오. | 摘みたての野菜で包むタムフウとバインセオを、村の中で。
c pho-co-hoi-an b20
c chua-cau-hoi-an w5
ao Cao lầu, hoành thánh trong phố cổ; bánh mì ở đường Phan Châu Trinh. | Cao lau noodles and wontons in the Old Town; banh mi on Phan Chau Trinh street. | 古城里的高楼面和云吞，Phan Châu Trinh 街的越式法棍。 | 올드타운에서 까오러우와 호안탄, 판쩌우찐 거리에서 반미. | 旧市街でカオラウとワンタン、ファンチャウチン通りでバインミー。
-
s my-son c60
at Bê thui Cầu Mống ở Điện Bàn, nằm trên đường về. | Roast veal at Cau Mong in Dien Ban, on the way back. | 回程路上奠盘 Cầu Mống 的烤小牛肉。 | 돌아오는 길, 디엔반 꺼우몽의 송아지 구이. | 帰り道、ディエンバンのカウモンで子牛の丸焼き。
c rung-dua-bay-mau c60
ao Cơm gà xé trộn hành tây, rau răm trong phố cổ. | Shredded chicken rice with onion and herbs in the Old Town. | 古城里的手撕鸡饭，拌洋葱和香菜。 | 올드타운에서 양파와 향채를 버무린 닭고기밥. | 旧市街で、玉ねぎと香草を和えたほぐし鶏のせご飯。
-
s cu-lao-cham f45
at Hải sản và rau rừng ở Bãi Ông hoặc Bãi Làng. | Seafood and wild greens at Ong Beach or Lang Beach. | Ông 滩或 Làng 滩的海鲜和野菜。 | 옹 해변이나 랑 해변에서 해산물과 산나물. | オン浜かラン浜で海鮮と山菜。
c lang-gom-thanh-ha f45`,
"phong-nha": `
s hang-toi m25
at Cá trắm sông Son ở các quán ven sông gần bến thuyền. | River carp from the Son River at riverside places near the boat pier. | 船码头附近河边餐馆的 Son 河草鱼。 | 선착장 근처 강변 식당에서 선강 초어 요리. | 船着き場近くの川沿いの店でソン川の草魚。
c dong-phong-nha p30
ao Gà nướng chấm muối cheo ở các quán trong thị trấn Phong Nha. | Grilled chicken with cheo salt, a local herb and chilli dip, in Phong Nha town. | 峰牙镇上的烤鸡蘸 cheo 香盐。 | 퐁냐 마을 식당에서 쩨오 소금에 찍어 먹는 닭구이. | フォンニャの町の食堂で、チェオ塩につけて食べる焼き鶏。
-
as Cháo canh, sợi bột dày nấu với cá lóc. | Chao canh, thick noodles with snakehead fish. | Cháo canh：粗米粉条煮黑鱼。 | 짜오까인: 굵은 면과 가물치로 끓인 아침 국수. | チャオカイン。太めの麺をライギョのスープで。
s dong-thien-duong m35
at Ăn trưa ở khu nhà hàng ngay động Thiên Đường. | Lunch at the restaurants by Paradise Cave. | 在天堂洞旁的餐厅吃午饭。 | 천국동굴 바로 옆 식당가에서 점심. | 天国洞窟のすぐそばのレストランで昼食。
c suoi-nuoc-mooc m15`,
"quy-nhon": `
s ky-co m50
at Hải sản ở làng chài Nhơn Lý, ngay chân Eo Gió. | Seafood in Nhon Ly fishing village, just below Eo Gio. | 风口脚下 Nhơn Lý 渔村的海鲜。 | 에오조 바로 아래 년리 어촌에서 해산물. | エオゾーのすぐ下、ニョンリー漁村で海鮮。
c eo-gio f15
c ghenh-rang-tien-sa m45
ao Bánh xèo tôm nhảy ở đường Diên Hồng. | Jumping-shrimp pancakes on Dien Hong street. | Diên Hồng 街的鲜虾小煎饼。 | 지엔홍 거리에서 새우 반쎄오. | ジエンホン通りで跳ねエビのバインセオ。
-
as Bún chả cá ở đường Nguyễn Huệ. | Fish cake noodle soup on Nguyen Hue street. | Nguyễn Huệ 街的鱼饼米粉。 | 응우옌후에 거리에서 어묵국수. | グエンフエ通りで魚のすり身麺。
s hon-kho f15
at Cá, mực vừa cập bến ở làng chài Nhơn Hải. | Just-landed fish and squid in Nhon Hai fishing village. | Nhơn Hải 渔村刚上岸的鱼和鱿鱼。 | 년하이 어촌에서 갓 잡은 생선과 오징어. | ニョンハイ漁村で水揚げしたばかりの魚とイカ。
c thap-banh-it m50
c thap-doi-quy-nhon m30
ao Phố ẩm thực Ngô Văn Sở, cả dãy hàng ăn vặt, đông từ chiều tối. | Ngo Van So food street, a whole row of snack stalls, lively from early evening. | Ngô Văn Sở 美食街，一整排小吃摊，傍晚开始热闹。 | 응오반써 먹거리 골목, 줄지어 선 노점이 저녁부터 북적여요. | ゴーヴァンソー屋台通り。ずらりと並ぶ店が夕方からにぎわう。`,
"phu-yen": `
s ganh-da-dia m60
at Sò huyết, hàu ở mấy quán ven đầm Ô Loan. | Blood cockles and oysters beside O Loan lagoon. | 乌鸾潟湖边小店的血蚶和牡蛎。 | 오롼 석호 옆 식당에서 꼬막과 굴. | オーロアン潟のほとりで赤貝と牡蠣。
c dam-o-loan m25
c bai-xep m25
c thap-nhan m25
ao Mắt cá ngừ đại dương tiềm thuốc bắc ở Tuy Hòa. | Tuna eye stewed with herbs in Tuy Hoa. | 绥和的药膳炖金枪鱼眼。 | 뚜이호아에서 한약재로 푹 끓인 참치 눈알 요리. | トゥイホアでマグロの目玉の薬膳煮込み。
-
s mui-dien m50
at Hải sản trên bè nổi ở vịnh Vũng Rô. | Seafood on the floating houses of Vung Ro Bay. | Vũng Rô 湾渔排上的海鲜。 | 붕로만 수상 식당에서 해산물. | ヴンロー湾の水上いかだで海鮮。`,
"nha-trang": `
as Bún cá, bún sứa quanh chợ Đầm. | Fish or jellyfish noodle soup around Dam market. | Đầm 市场周围的鱼米粉和海蜇米粉。 | 담 시장 주변에서 생선국수나 해파리국수. | ダム市場のまわりで魚のブンかクラゲのブン。
s thap-ba-ponagar m10
s hon-chong m7
at Nem nướng Ninh Hòa cuốn bánh tráng, có nhiều quán ở trung tâm. | Ninh Hoa grilled pork rolled in rice paper, easy to find in the centre. | 市中心很多店的宁和烤肉卷米纸。 | 시내에 많은 닌호아 넴느엉을 라이스페이퍼에 싸서. | 市内に多いニンホア名物、焼き豚つくねのライスペーパー巻き。
c chua-long-son m15
c nha-tho-nui-nha-trang m5
o bai-bien-nha-trang m10
ao Bò nướng than Lạc Cảnh ở đường Nguyễn Bỉnh Khiêm, tự nướng tại bàn. | Lac Canh charcoal beef on Nguyen Binh Khiem street, grilled at your own table. | Nguyễn Bỉnh Khiêm 街的 Lạc Cảnh 炭烤牛肉，自己在桌上烤。 | 응우옌빈키엠 거리 락깐의 숯불 소고기, 테이블에서 직접 구워요. | グエンビンキエム通りのラックカインの炭火焼き牛肉。席で自分で焼きます。
-
s hon-mun f30
at Hải sản trên nhà bè giữa vịnh; hỏi trước xem tour đã gồm bữa trưa chưa. | Seafood on a floating house in the bay; check first whether your tour includes lunch. | 海湾渔排上的海鲜，先问清行程是否含午餐。 | 만 한가운데 수상 식당에서 해산물. 투어에 점심이 포함인지 먼저 물어보세요. | 湾に浮かぶいかだで海鮮。ツアーに昼食が含まれるか先に確認を。
c vien-hai-duong-hoc f30
ao Khu ăn uống ở chợ đêm, gần quảng trường 2 Tháng 4. | The food stalls at the night market, near 2 April Square. | 四月二日广场附近夜市的美食摊。 | 4월 2일 광장 근처 야시장의 먹거리 구역. | 4月2日広場近くの夜市の屋台。
-
s vinwonders-nha-trang k15`,
"da-lat": `
s xuanhuong
s lamvien w10
s vuonhoa m8
at Bánh ướt lòng gà ở đường Tăng Bạt Hổ. | Wet rice sheets with chicken giblets on Tang Bat Ho street. | Tăng Bạt Hổ 街的鸡杂蒸米皮（bánh ướt lòng gà）。 | 땅밧호 거리에서 닭내장 반으엇. | タンバットホー通りで鶏モツのせバインウオット。
c nhathotho m8
c dinh m8
c domainemarie m10
o chodem m8
ao Bánh tráng nướng và sữa đậu nành nóng ở chợ đêm. | Grilled rice paper and hot soy milk at the night market. | 夜市的烤米纸和热豆浆。 | 야시장에서 구운 라이스페이퍼와 따끈한 두유. | 夜市で焼きライスペーパーと温かい豆乳。
-
g 5:00
s caudat m50
s linhphuoc m35
s ga r30
at Nem nướng cuốn bánh tráng ở đường Phan Đình Phùng. | Grilled pork rolls on Phan Dinh Phung street. | Phan Đình Phùng 街的烤肉卷米纸。 | 판딘풍 거리에서 넴느엉 쌈. | ファンディンフン通りで焼き豚つくねの巻き物。
c langbiang m35
ao Lẩu gà lá é ở đường Ba Tháng Tư. | Chicken hotpot with lemon basil on Ba Thang Tu street. | Ba Tháng Tư 街的罗勒鸡火锅。 | 바탕뜨 거리에서 레몬바질 닭 전골. | バータントゥー通りでレモンバジルの鶏鍋。
-
s datanla m15
s truclam m10
at Gà nướng, cơm lam ở các quán ven hồ Tuyền Lâm. | Grilled chicken and bamboo rice by Tuyen Lam Lake. | 泉林湖边小店的烤鸡和竹筒饭。 | 뚜옌럼 호숫가 식당에서 닭구이와 대나무통밥. | トゥエンラム湖畔の店で焼き鶏と竹筒ご飯。
c tuyenlam w10
c ca-phe-tung m20`,
"buon-ma-thuot": `
s bao-tang-the-gioi-ca-phe
s bao-tang-dak-lak m10
at Bánh ướt chồng đĩa cuốn thịt nướng, ăn bao nhiêu tính bấy nhiêu. | Stacked plates of rice sheets rolled with grilled pork; pay by the plate. | 叠盘米皮卷烤肉，按盘数结账。 | 접시로 쌓아 먹는 반으엇과 돼지고기 구이, 먹은 접시만큼 계산. | 皿を重ねていくバインウオットの焼き豚巻き。食べた皿の数で会計。
c nha-day-buon-ma-thuot m8
c biet-dien-bao-dai-bmt m7
ao Bún đỏ ở các quán vỉa hè trung tâm, mở từ chiều. | Red noodles from pavement stalls in the centre, open from late afternoon. | 市中心路边摊的红米粉，下午开始卖。 | 시내 노점의 붉은 국수 분도, 오후부터 엽니다. | 中心部の路上屋台で赤いブン（ブンドー）。夕方から。
-
s thac-dray-nur m45
at Gà nướng, cơm lam ở quán gần thác. | Grilled chicken and bamboo rice near the waterfall. | 瀑布附近的烤鸡和竹筒饭。 | 폭포 근처에서 닭구이와 대나무통밥. | 滝の近くで焼き鶏と竹筒ご飯。
c ho-lak c70
av Cá hồ Lắk và rượu cần ở buôn ven hồ. | Lak Lake fish and jar rice wine in a lakeside village. | 湖边村寨的 Lắk 湖鱼和咂酒。 | 호숫가 마을에서 락 호수 생선과 항아리 술. | 湖畔の村でラック湖の魚と壺酒。
-
g 6:30
s buon-don c60
at Gà nướng Bản Đôn chấm muối ớt xanh, canh chua cá lăng. | Ban Don grilled chicken with green chilli salt, and sour catfish soup. | 敦村烤鸡蘸青椒盐，配酸鮠鱼汤。 | 반돈 닭구이와 풋고추 소금, 메기 신국. | バンドンの焼き鶏を青唐辛子塩で、ナマズの酸っぱいスープも。
c vuon-quoc-gia-yok-don m15 180`,
"phan-thiet": `
s truong-duc-thanh
s dinh-van-thuy-tu w10
at Bánh canh chả cá ở đường Trần Hưng Đạo hoặc Kim Đồng. | Fish cake noodle soup on Tran Hung Dao or Kim Dong street. | Trần Hưng Đạo 街或 Kim Đồng 街的鱼饼粗米粉。 | 쩐흥다오 거리나 낌동 거리에서 어묵 반까인. | チャンフンダオ通りかキムドン通りで魚のすり身入りバインカイン。
c thap-po-sah-inu m20
c bai-da-ong-dia m10
ao Răng mực nướng ở đường Nguyễn Tất Thành, hướng ra biển Đồi Dương. | Grilled squid beaks on Nguyen Tat Thanh street, heading towards Doi Duong beach. | 通往杨丘海滩的 Nguyễn Tất Thành 街上的烤鱿鱼嘴。 | 도이즈엉 해변으로 가는 응우옌떳타인 거리에서 오징어 입 구이. | ドイズオン海岸へ向かうグエンタットタイン通りでイカの口の串焼き。
o toan-canh-phan-thiet m20 60
-
s nui-ta-cu c45
at Hải sản ở làng chài Kê Gà, nhìn thẳng ra ngọn hải đăng. | Seafood in Ke Ga fishing village, looking out to the lighthouse. | Kê Gà 渔村的海鲜，正对灯塔。 | 등대가 마주 보이는 께가 어촌에서 해산물. | 灯台を正面に望むケーガー漁村で海鮮。
c hai-dang-ke-ga c35
ao Lẩu thả, gỏi cá mai ở trung tâm Phan Thiết. | Lau tha hotpot and raw anchovy salad in central Phan Thiet. | 潘切市中心的 lẩu thả 鱼火锅和生拌小银鱼。 | 판티엣 시내에서 러우타와 멸치회무침. | ファンティエット中心部でラウター鍋と小魚の刺身和え。
-
g 6:15
s canh-dong-dien-gio-tuy-phong c110
s bai-ca-duoc m15
s bai-bien-co-thach w6
at Hải sản ở Liên Hương hoặc Phan Rí Cửa, trên đường quay về. | Seafood in Lien Huong or Phan Ri Cua on the way back. | 回程在 Liên Hương 或 Phan Rí Cửa 吃海鲜。 | 돌아오는 길에 리엔흐엉이나 판리끄어에서 해산물. | 帰り道のリエンフオンかファンリークアで海鮮。`,
"mui-ne": `
g 5:30
s bau-trang j45
s doi-cat-bay j35
at Hải sản hấp, nướng ở khu bờ kè Mũi Né. | Steamed and grilled seafood along the Mui Ne embankment. | 美奈海堤一带的清蒸和烧烤海鲜。 | 무이네 방파제 거리에서 찜·구이 해산물. | ムイネーの堤防沿いで蒸し・焼き海鮮。
c suoi-tien-mui-ne m12
c hon-rom m20
ao Lẩu thả, gỏi cá mai ở các quán đường Nguyễn Đình Chiểu. | Lau tha hotpot and raw anchovy salad on Nguyen Dinh Chieu street. | Nguyễn Đình Chiểu 街的 lẩu thả 鱼火锅和生拌小银鱼。 | 응우옌딘찌에우 거리에서 러우타와 멸치회무침. | グエンディンチエウ通りでラウター鍋と小魚の刺身和え。
-
g 6:00
s lang-chai-mui-ne m20
as Mua cá, ghẹ ngay lúc thuyền thúng vừa vào bờ rồi nhờ quán gần đó luộc. | Buy fish and crab as the basket boats land, then have a nearby stall cook them. | 趁圆箩船刚靠岸买鱼和蟹，请旁边的店代煮。 | 바구니배가 막 들어올 때 생선과 게를 사서 근처 가게에 맡겨 익혀 드세요. | かご船が着いたところで魚や蟹を買い、近くの店で茹でてもらう。
s mui-ne w10`,
"tp-ho-chi-minh": `
s nha-tho-duc-ba
s buu-dien-trung-tam-sai-gon w2
s dinh-doc-lap w8
at Cơm tấm sườn bì chả ở các quán quanh quận 1, quận 3. | Broken rice with grilled pork chop around District 1 and District 3. | 第一、第三郡一带的碎米饭配烤排骨。 | 1군·3군 일대에서 돼지갈비 껌땀. | 1区、3区あたりで豚スペアリブのせコムタム。
c bao-tang-chung-tich-chien-tranh w12
c cho-ben-thanh w18
o pho-di-bo-nguyen-hue w12
ao Ốc và hải sản ở phố Vĩnh Khánh, quận 4. | Snails and seafood on Vinh Khanh street, District 4. | 第四郡 Vĩnh Khánh 街的螺和海鲜。 | 4군 빈카인 거리에서 조개와 해산물. | 4区ヴィンカイン通りで貝と海鮮。
-
s chua-ba-thien-hau m25
at Hủ tiếu, mì vịt tiềm, sủi cảo ở Chợ Lớn. | Hu tieu, braised duck noodles and dumplings in Cho Lon. | 堤岸的粿条、炖鸭面和水饺。 | 쩌런에서 후띠에우, 오리 국수, 물만두. | チョロンでフーティウ、煮込み鴨の麺、水餃子。
c nha-tho-tan-dinh m25
ac Bánh xèo ở hẻm Đinh Công Tráng, ngay cạnh nhà thờ Tân Định. | Sizzling pancakes in Dinh Cong Trang lane, right by Tan Dinh Church. | 新定教堂旁 Đinh Công Tráng 小巷的越式煎饼。 | 떤딘 성당 바로 옆 딘꽁짱 골목에서 반쎄오. | タンディン教会すぐ横、ディンコンチャン路地でバインセオ。
o landmark-81 m20
-
s dia-dao-cu-chi c90
at Khoai mì luộc chấm muối mè trong khu địa đạo, bò tơ Củ Chi trên đường về. | Boiled cassava with sesame salt at the tunnels, then Cu Chi young beef on the way back. | 地道景区里的木薯蘸芝麻盐，回程吃古芝嫩牛肉。 | 터널 안에서 삶은 카사바와 깨소금, 돌아오는 길에 꾸찌 송아지고기. | トンネル内でゆでキャッサバとごま塩、帰りにクチの若牛。`,
"vung-tau": `
s tuong-chua-kito-vua
s mui-nghinh-phong m5
s hon-ba w10
at Bánh khọt ở đường Nguyễn Trường Tộ. | Banh khot, crispy little shrimp pancakes, on Nguyen Truong To street. | Nguyễn Trường Tộ 街的鲜虾小煎饼（bánh khọt）。 | 응우옌쯔엉또 거리에서 반콧. | グエンチュオントー通りでバインコット。
c hai-dang-vung-tau m12
c bach-dinh m12
c bai-truoc m5
ao Lẩu cá đuối ở đường Trương Công Định. | Stingray hotpot on Truong Cong Dinh street. | Trương Công Định 街的魟鱼火锅。 | 쯔엉꽁딘 거리에서 가오리 전골. | チュオンコンディン通りでエイの鍋。
-
s bai-sau
s thap-quang-truong-tam-thang w10
s cho-xom-luoi m8
at Mua hải sản ở chợ Xóm Lưới rồi nhờ mấy quán cạnh chợ làm luôn. | Buy seafood at Xom Luoi market and have the stalls next door cook it. | 在渔网村市场（Xóm Lưới）买海鲜，请旁边的店代加工。 | 쏨르어이 시장에서 해산물을 사서 옆 가게에 조리를 부탁하세요. | ソムルオイ市場で海鮮を買い、隣の店で調理してもらう。
c nha-lon-long-son c35
c xom-chai-long-son m10
ao Hàu, cá bớp trên nhà bè Long Sơn. | Oysters and cobia on the floating houses of Long Son. | 龙山渔排上的牡蛎和军曹鱼。 | 롱선 수상 식당에서 굴과 날새기. | ロンソンの水上いかだで牡蠣とスギ。`,
"can-tho": `
s nha-co-binh-thuy m20
at Bánh xèo miền Tây, ăn với cả rổ lá vườn. | Mekong-style sizzling pancake with a basket of garden leaves. | 湄公河式大煎饼，配一篮子园中鲜叶。 | 텃밭 잎채소 한 바구니와 먹는 메콩식 반쎄오. | かご盛りの葉野菜と食べるメコン風バインセオ。
c thien-vien-truc-lam-phuong-nam m35
o ben-ninh-kieu w10
ao Lẩu mắm, nem nướng quanh bến Ninh Kiều và chợ đêm. | Fermented fish hotpot and grilled pork rolls around Ninh Kieu Wharf and the night market. | 宁侨码头和夜市一带的鱼酱火锅和烤肉卷。 | 닌끼에우 부두와 야시장 주변에서 러우맘과 넴느엉. | ニンキエウ埠頭と夜市のまわりでラウマム鍋と焼きつくね。
-
g 5:00
s cho-noi-cai-rang p40
as Hủ tiếu, bún riêu và cà phê gọi từ ghe, ăn luôn trên thuyền. | Noodles and coffee ordered from a passing boat and eaten on yours. | 向旁边的船叫粿条、蟹汤米粉和咖啡，就在船上吃。 | 옆 배에서 후띠에우와 분리에우, 커피를 시켜 배 위에서 아침. | 隣の舟に麺とコーヒーを注文し、そのまま舟の上で朝ごはん。
at m30 Trái cây tại vườn ở Phong Điền; muốn ăn cá lóc nướng trui thì đặt trước. | Fruit straight from the gardens of Phong Dien; order ahead if you want straw-grilled snakehead fish. | Phong Điền 果园现摘水果，想吃稻草烤黑鱼要提前预订。 | 퐁디엔 과수원에서 갓 딴 과일. 짚불 가물치구이는 미리 주문하세요. | フォンディエンの果樹園でもぎたての果物。ライギョのわら焼きは予約を。
c vuon-co-bang-lang c60`,
"ben-tre": `
xs m25 Ra bến thuyền gần cầu Rạch Miễu. | Ride to the boat landing near Rach Mieu Bridge. | 前往沥妙大桥附近的码头。 | 락미에우 다리 근처 선착장으로 가요. | ラックミエウ橋近くの船着き場へ。
s con-phung p15
s lang-nghe-keo-dua p15
at Cá tai tượng chiên xù cuốn bánh tráng, xôi chiên phồng ở cồn Phụng. | Crispy elephant ear fish rolled in rice paper and puffed sticky rice on Phung Islet. | 凤岛的脆炸象耳鱼卷米纸和炸糯米球。 | 풍섬에서 바삭한 코끼리귀 생선 쌈과 부풀린 찹쌀 튀김. | フン島でエレファントフィッシュの丸揚げと揚げおこわ。
ao Bánh canh bột xắt nấu vịt, chuối đập nước cốt dừa ở trung tâm Bến Tre. | Hand-cut noodles with duck, and pressed grilled banana in coconut milk, in Ben Tre town. | 槟椥市中心的手切米粉鸭汤和椰浆烤香蕉。 | 벤쩨 시내에서 오리 칼국수와 코코넛밀크 바나나구이. | ベンチェ中心部で手切り麺の鴨スープと、焼きバナナのココナツミルクがけ。
-
xs c75 Chạy lên bến thuyền sang cồn Tân Phong, khoảng 50 km. | Drive to the landing for Tan Phong Islet, about 50 km. | 前往新丰洲的码头，约50公里。 | 떤퐁섬으로 건너가는 선착장까지 약 50km. | タンフォン中州へ渡る船着き場まで約50km。
s con-tan-phong p20
v c95
at Cá lóc nướng trui, trái cây tại vườn trên cồn. | Straw-grilled snakehead fish and fruit straight from the islet gardens. | 岛上果园的稻草烤黑鱼和现摘水果。 | 섬 과수원에서 짚불 가물치구이와 갓 딴 과일. | 中州の果樹園でライギョのわら焼きともぎたての果物。
-
s bao-tang-ben-tre m10
c san-chim-vam-ho c50`,
"chau-doc": `
s ba-chua-xu-nui-sam m15
s chua-tay-an w5
s lang-thoai-ngoc-hau w5
at Bún cá nghệ vàng ở chợ Châu Đốc, tiện ghé dãy hàng mắm. | Turmeric fish noodles at Chau Doc market, next to the rows of fermented fish. | 朱笃市场的姜黄鱼米粉，顺便逛鱼酱摊。 | 쩌우독 시장에서 강황 생선국수, 젓갈 골목도 구경. | チャウドック市場でウコン色の魚のブン。発酵魚の売り場ものぞける。
c nui-sam m10
ao Lẩu mắm Châu Đốc, bông điên điển vào mùa nước nổi. | Chau Doc fermented fish hotpot, with yellow sesbania flowers in flood season. | 朱笃鱼酱火锅，水季还配田菁黄花。 | 쩌우독 러우맘, 홍수철에는 노란 디엔디엔 꽃과 함께. | チャウドックのラウマム鍋。増水期は黄色いディエンディエンの花も。
-
s rung-tram-tra-su c40
at Cá lóc nướng, gà hấp lá chúc ở vùng Tịnh Biên, Tri Tôn. | Grilled snakehead fish and chicken with kaffir lime leaves around Tinh Bien and Tri Ton. | 靖边、知尊一带的烤黑鱼和箭叶橙叶蒸鸡。 | 띤비엔·찌똔 일대에서 가물치구이와 쭉잎 닭찜. | ティンビエン、チトン一帯で焼きライギョとコブミカン葉の蒸し鶏。
c doi-tuc-dup c40
c lang-cham-chau-phong c75
ao Tung lò mò, lạp xưởng bò của người Chăm. | Tung lo mo, the beef sausage of the Cham people. | 占族牛肉香肠 tung lò mò。 | 참족의 소고기 소시지 뚱로모. | チャム族の牛肉ソーセージ、トゥンローモー。`,
"sa-dec": `
s lang-hoa-sa-dec
at Hủ tiếu Sa Đéc, khô hoặc nước, ở trung tâm. | Sa Dec hu tieu noodles, dry or in soup, in the town centre. | 市中心的沙沥粿条，干拌或带汤。 | 시내에서 사덱 후띠에우, 비빔이나 국물로. | 中心部でサデックのフーティウ。汁なしか汁ありで。
c nha-co-huynh-thuy-le m12
ao Bánh phồng tôm, nem Lai Vung và cá linh nấu bông điên điển khi vào mùa. | Shrimp crackers, Lai Vung fermented pork, and linh fish with sesbania flowers in season. | 虾片、Lai Vung 酸肉，当季还有田菁花煮小鱼。 | 새우칩, 라이붕 넴, 제철엔 디엔디엔 꽃을 넣은 린 생선 요리. | エビせん、ライヴンのネム、季節には小魚とディエンディエンの花の煮込み。
-
g 6:30
s tram-chim c120
at Cá lóc nướng trui cuốn lá sen non ở vùng Tràm Chim. | Straw-grilled snakehead fish wrapped in young lotus leaves around Tram Chim. | Tràm Chim 一带的稻草烤黑鱼，用嫩荷叶卷着吃。 | 짬찜 일대에서 어린 연잎에 싸 먹는 짚불 가물치구이. | チャムチム周辺で、若い蓮の葉で包むライギョのわら焼き。`,
"ca-mau": `
n nam-can
g 6:30
v c60
s mui-ca-mau c150
at Cua Cà Mau, cá thòi lòi nướng, ốc len xào dừa ở Đất Mũi. | Ca Mau crab, grilled mudskipper and coconut mud snails at Dat Mui. | 金瓯角的金瓯蟹、烤弹涂鱼和椰汁炒泥螺。 | 땅끝 덧무이에서 까마우 게, 짱뚱어구이, 코코넛 고둥볶음. | 最南端のダットムイでカマウ蟹、ムツゴロウの焼き物、巻き貝のココナツ炒め。
ao Cua Năm Căn, ngủ lại một đêm cho đỡ vội. | Nam Can mud crab; stay the night rather than rush back. | 南根的青蟹，住一晚更从容。 | 남깐의 머드크랩, 하룻밤 묵으면 여유로워요. | ナムカンのマッドクラブ。一泊すると慌てずにすむ。
-
g 6:30
s hon-da-bac c130
at c50 Cá lóc nướng trui, gỏi ong non và mật ong ở rừng U Minh. | Straw-grilled snakehead fish, young bee salad and honey in U Minh forest. | 乌明森林的稻草烤黑鱼、蜂蛹沙拉和蜂蜜。 | 우민 숲에서 짚불 가물치구이, 벌 유충 무침, 꿀. | ウーミンの森でライギョのわら焼き、蜂の子の和え物、はちみつ。
c rung-u-minh-ha m8 180`,
"ha-tien": `
as Bún kèn ở đường Mạc Tử Hoàng hoặc Chi Lăng. | Bun ken, noodles in coconut fish curry, on Mac Tu Hoang or Chi Lang street. | Mạc Tử Hoàng 街或 Chi Lăng 街的椰香鱼咖喱米粉（bún kèn）。 | 막뜨호앙 거리나 찌랑 거리에서 코코넛 생선 카레국수 분껜. | マックトゥーホアン通りかチーラン通りでブンケン（ココナツと魚のカレー麺）。
s thach-dong m12
at Bánh canh chả ghẹ ở đường Chi Lăng. | Noodle soup with crab cake on Chi Lang street. | Chi Lăng 街的花蟹饼粗米粉。 | 찌랑 거리에서 꽃게 어묵 반까인. | チーラン通りで渡り蟹のすり身入りバインカイン。
c mui-nai m15
ao Chợ đêm Hà Tiên có xôi Hà Tiên và mấy dãy hàng hải sản. | Ha Tien night market for local sticky rice and rows of seafood stalls. | 河仙夜市的河仙糯米饭，还有成排的海鲜摊。 | 하띠엔 야시장에서 하띠엔 찹쌀밥과 해산물 노점. | ハティエン夜市でハティエンおこわと、並ぶ海鮮の屋台。
-
s quan-dao-ba-lua c40
at Cơm hải sản trên đảo; hỏi đặt trước qua chủ tàu. | A seafood lunch on the island; ask your boat owner to book it ahead. | 岛上的海鲜饭，可请船主提前帮忙预订。 | 섬에서 해산물 점심. 배 주인에게 미리 예약을 부탁하세요. | 島で海鮮の昼食。船の人に頼んで先に予約を。`,
"soc-trang-bac-lieu": `
n bac-lieu
as Bún nước lèo Sóc Trăng, nước dùng nấu từ mắm và cá lóc. | Soc Trang noodle soup, with a broth of fermented fish and snakehead. | 朔庄 bún nước lèo，用鱼酱和黑鱼熬汤。 | 젓갈과 가물치로 국물을 낸 속짱 분느억레오. | 発酵魚とライギョでだしを取るソクチャンのブンヌオックレオ。
s chua-doi m12
at Bánh cống nóng giòn ở vùng Đại Tâm; mua bánh pía làm quà. | Hot, crisp banh cong around Dai Tam; pick up pia cakes as a gift. | Đại Tâm 一带刚炸好的虾豆饼，再买些榴莲饼当手信。 | 다이떰에서 갓 튀긴 반꽁, 선물로는 반삐아. | ダイタム周辺で揚げたてのバインコン。おみやげはバインピア。
c nha-cong-tu-bac-lieu c60
ao Bún bò cay ở trung tâm Bạc Liêu. | Spicy beef noodles in central Bac Lieu. | 薄寮市中心的辣牛肉米粉。 | 박리에우 시내에서 매운 소고기 국수. | バクリエウ中心部で辛い牛肉のブン。
-
n bac-lieu
s dien-gio-bac-lieu m30
at Hải sản ở khu Nhà Mát, gần cánh đồng điện gió. | Seafood in Nha Mat, near the wind farm. | 风电场附近 Nhà Mát 的海鲜。 | 풍력발전소 근처 냐맛에서 해산물. | 風力発電所近くのニャーマットで海鮮。`,
"phu-quoc": `
s nha-tu-phu-quoc m40
s bai-khem m8 60
at Gỏi cá trích, nhum nướng ngay trên Bãi Sao. | Herring salad and grilled sea urchin right on Sao Beach. | 就在星滩上吃生拌鲱鱼和烤海胆。 | 사오 해변 바로 앞에서 청어회무침과 성게구이. | サオビーチの浜辺でニシンの刺身和えと焼きウニ。
c bai-sao m12
o dinh-cau-cho-dem w10
ao Hải sản nướng, đậu phộng tẩm vị ở trung tâm Dương Đông. | Grilled seafood and flavoured peanuts in central Duong Dong. | 阳东中心的烤海鲜和各味花生。 | 즈엉동 중심가에서 해산물구이와 맛땅콩. | ズオンドン中心部で焼き海鮮と味つきピーナツ。
-
g 8:00
s cap-treo-hon-thom m45
at Ăn trưa trên Hòn Thơm hoặc quay về thị trấn An Thới. | Lunch on Hon Thom, or back in An Thoi town. | 在香岛吃午饭，或回到安泰镇。 | 혼똠섬에서 점심, 아니면 안터이로 돌아와서. | ホントム島で昼食、またはアントイの町に戻って。
c chua-ho-quoc m30
ao Bún quậy, tự pha nước chấm, ở trung tâm Dương Đông. | Bun quay noodles, where you mix your own dipping sauce, in central Duong Dong. | 阳东中心的搅拌米粉（bún quậy），蘸料自己调。 | 즈엉동 중심가에서 소스를 직접 만드는 분꿔이. | ズオンドン中心部でブンクアイ。たれは自分で混ぜる。
-
g 7:30
s vuon-quoc-gia-phu-quoc m50
at m50 Ghẹ Hàm Ninh luộc, ăn trên nhà bè ở làng chài. | Boiled Ham Ninh crab on the floating houses in the fishing village. | 渔村渔排上的水煮咸宁花蟹。 | 어촌의 수상 식당에서 삶은 함닌 꽃게. | 漁村の水上いかだでハムニンの茹で蟹。
c lang-chai-ham-ninh w5
c suoi-tranh m15`,
"con-dao": `
s nha-tu-con-dao
s mieu-ba-phi-yen m10
at Cháo hàu ở đường Huỳnh Thúc Kháng, hoặc bún riêu cua ở trung tâm thị trấn. | Oyster porridge on Huynh Thuc Khang street, or crab noodle soup in the town centre. | Huỳnh Thúc Kháng 街的牡蛎粥，或镇中心的蟹汤米粉。 | 후인툭캉 거리의 굴죽, 또는 읍내 중심의 게살 분리에우. | フイントゥックカン通りの牡蠣粥、または町の中心で蟹のブンリュウ。
c bai-dam-trau m30
o nghia-trang-hang-duong m10
ao Ốc vú nàng nướng mỡ hành ở trung tâm; nhớ mua mứt hạt bàng. | Limpets grilled with spring onion in town; take home candied sea almonds. | 镇中心的葱油烤帽贝，别忘了买榄仁果蜜饯。 | 시내에서 파기름 삿갓조개구이, 선물로 반얀 아몬드 과자. | 町の中心でカサガイのネギ油焼き。モモタマナの実の砂糖菓子も忘れずに。
-
s hon-bay-canh f30
at Cá mú, mực tươi ăn theo tour đảo hoặc khi về lại thị trấn. | Grouper and fresh squid on the island tour or back in town. | 跳岛行程中或回镇上吃石斑鱼和鲜鱿。 | 섬 투어 중이나 시내로 돌아와 능성어와 오징어. | 島めぐりの途中か町に戻って、ハタと新鮮なイカ。
-
s vuon-quoc-gia-con-dao m10`,
"tay-ninh": `
s nui-ba-den m25
at Cơm chay quanh Tòa Thánh, nhiều quán và rẻ. | Vegetarian meals around the Holy See, plentiful and cheap. | 圣座周围的素食馆，又多又便宜。 | 까오다이 성전 주변의 채식당, 많고 저렴해요. | 聖座のまわりの精進料理。店が多くて安い。
c toa-thanh-cao-dai m25
c chua-go-ken m15
ao Bò tơ Tây Ninh cuốn bánh tráng và rau rừng. | Tay Ninh young beef rolled with rice paper and wild herbs. | 西宁嫩牛肉卷米纸和野菜。 | 라이스페이퍼와 산나물에 싸 먹는 떠이닌 송아지고기. | タイニンの若牛をライスペーパーと山菜で巻いて。
-
s ho-dau-tieng c45
at Bánh canh Trảng Bàng, bánh tráng phơi sương cuốn thịt luộc, trên đường về TP.HCM. | Trang Bang noodle soup and dew-dried rice paper with boiled pork, on the way back to Ho Chi Minh City. | 回胡志明市途中吃 Trảng Bàng 粗米粉汤和露水米纸卷白切肉。 | 호찌민시로 돌아가는 길, 짱방에서 반까인과 이슬 라이스페이퍼 수육쌈. | ホーチミン市への帰り道、チャンバンでバインカインと夜露干しライスペーパーの茹で豚巻き。`,
"dong-nai": `
s khu-du-lich-buu-long
s van-mieu-tran-bien m5
at Gỏi cá Biên Hòa cuốn bánh tráng và rau. | Bien Hoa fish salad rolled in rice paper with herbs. | 边和生鱼沙拉，配香草卷米纸。 | 허브와 라이스페이퍼에 싸 먹는 비엔호아 생선회무침. | 香草とライスペーパーで巻くビエンホアの魚の和え物。
c chua-dai-giac-cu-lao-pho m20
ao Gỏi bưởi, gà hấp bưởi ở làng bưởi Tân Triều. | Pomelo salad and pomelo-steamed chicken in Tan Trieu pomelo village. | 新潮柚子村的柚子沙拉和柚香蒸鸡。 | 떤찌에우 자몽 마을에서 포멜로 샐러드와 포멜로 닭찜. | ザボンの里タンチエウでザボンのサラダと蒸し鶏。
-
n nam-cat-tien
s ho-tri-an c75 90
at Cá lăng, cá lóc ở quán ven hồ Trị An. | Catfish and snakehead fish beside Tri An Lake. | 治安湖边的鮠鱼和黑鱼。 | 찌안 호숫가에서 메기와 가물치. | チアン湖畔の店でナマズとライギョ。
c vuon-quoc-gia-cat-tien c100 180
ao Ăn tối ở Nam Cát Tiên rồi đi xe xem thú đêm trong rừng. | Dinner in Nam Cat Tien, then the night drive to spot wildlife. | 在南吉仙吃晚饭，然后乘车夜观野生动物。 | 남깟띠엔에서 저녁을 먹고 야간 야생동물 관찰 차량 탑승. | ナムカッティエンで夕食後、夜の動物観察ドライブへ。`,
"mu-cang-chai": `
as Xôi nếp Tú Lệ ở thung lũng ngay dưới chân đèo Khau Phạ. | Tu Le sticky rice in the valley just below Khau Pha Pass. | 考帕山口脚下 Tú Lệ 谷地的糯米饭。 | 카우파 고개 바로 아래 뚜레 골짜기의 찹쌀밥. | カウファー峠のすぐ下、トゥーレの谷でおこわ。
s deo-khau-pha m30
at Gà đồi, cá suối ở các quán dọc quốc lộ 32. | Hill chicken and stream fish along Highway 32. | 32号国道沿线的走地鸡和溪鱼。 | 32번 국도변에서 토종닭과 민물고기. | 国道32号沿いで地鶏と川魚。
c la-pan-tan m45
ao Cơm homestay với thịt trâu gác bếp, rau cải mèo. | Homestay dinner with smoked buffalo and mountain greens. | 民宿晚餐：烟熏水牛肉和高山芥菜。 | 홈스테이 저녁상: 훈제 물소고기와 산갓나물. | ホームステイの夕食に燻製水牛肉とからし菜。
-
s ruong-bac-thang-mu-cang-chai m30`,
"ly-son": `
s dao-ly-son f35 240
at Gỏi tỏi, gỏi rong biển ở các quán trên đảo. | Garlic shoot salad and seaweed salad at the island's eateries. | 岛上小馆的蒜苗沙拉和海藻沙拉。 | 섬 식당에서 마늘순 무침과 해초 무침. | 島の食堂でニンニクの芽の和え物と海藻の和え物。
c cong-to-vo b15
ao Cháo nhum, ốc xà cừ, cua dẹt vừa đánh bắt trong ngày. | Sea urchin porridge, turban snails and flat crab caught that day. | 当天捕捞的海胆粥、夜光螺和扁蟹。 | 그날 잡은 성게죽, 소라, 납작게. | その日にとれたウニの粥、夜光貝、平たい蟹。
-
xs f15+150 Ra đảo Bé (An Bình) tắm biển: nước trong, đảo nhỏ đi bộ một vòng là hết. Chọn chuyến sáng, gió nhẹ hơn. | Cross to Little Island (An Binh) for a swim: clear water, and small enough to walk around. Take a morning boat, when the wind is lighter. | 去小岛（An Bình）游泳：海水清澈，岛小得走一圈就到头。选早班船，风较小。 | 작은 섬(안빈)으로 건너가 해수욕: 물이 맑고, 걸어서 한 바퀴 돌 만큼 작아요. 바람이 약한 아침 배를 타세요. | 小さな島（アンビン）へ渡って海水浴。水が澄み、歩いて一周できる小ささ。風の弱い朝の船で。`,
};

const SLOT = { s: "am", t: "noon", c: "pm", o: "eve", v: "eve" };

const five = (s) => s.split("|").map((x) => x.trim());
/** "m20" là xe máy 20 phút; "f15+150" là ca nô 15 phút rồi ở lại chơi 150 phút */
const byMin = (go) => {
  if (!go || go === "-") return { by: "", min: 0 };
  const [min, stay] = go.slice(1).split("+").map(Number);
  return { by: go[0], min, ...(stay && { stay }) };
};
const LEG = /^[wbmcpfkjrhy]\d+ /;

/** "@3" là câu thứ tư của chính vùng này, "@hue.2" là câu thứ ba của Huế. kind: a (bữa ăn) hoặc x (lời gợi ý) */
function recall(ref, kind, home) {
  const [, id = home, n] = /^@(?:([a-z-]+)\.)?(\d+)$/.exec(ref);
  return RAW[id].split("\n").filter((l) => l[0] === kind && l[1] !== " ")[n].slice(3).replace(kind === "a" ? LEG : /^$/, "");
}

function parse(raw, home) {
  return raw.trim().split(/\n-\n/).map((lines) => {
    const day = [];
    for (const line of lines.split("\n")) {
      const [, key, text] = /^(\S+) (.+)$/.exec(line);
      if (key === "n") day.night = text;
      else if (key === "b") day.from = text;
      else if (key === "v") day.home = byMin(text);
      else if (key === "g") day.start = text.split(":").reduce((h, m) => h * 60 + Number(m), 0);
      else day.push(parseLine(key, text, home));
    }
    return day;
  });
}

function parseLine(key, text, home) {
  const kind = key.length > 1 ? key[0] : "";
  // Bữa ăn ở xa chỗ vừa chơi thì ghi thêm cách đi trước món: "at m50 Thắng cố..."
  const leg = kind === "a" ? LEG.exec(text)?.[0] || "" : "";
  const said = text.slice(leg.length);
  const rest = kind && said[0] === "@" ? recall(said, kind, home) : said;
  if (kind === "a") return { slot: SLOT[key[1]], eat: five(rest), r: /^@([a-z-]+)\./.exec(said)?.[1] || home, ...(leg && byMin(leg.trim())), ...(key[1] === "v" && { there: true }) };
  if (kind === "x") return { slot: SLOT[key[1]], ...byMin(rest.split(" ")[0]), note: five(rest.slice(rest.indexOf(" "))) };
  const [id, go, stay] = rest.split(" ");
  return { slot: SLOT[key], id, ...byMin(go), ...(stay && { stay: Number(stay) }) };
}

const FULL = five("Lịch đầy đủ | Full plan | 完整行程 | 전체 코스 | じっくりコース");
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

/**
 * Các kiểu đi của một vùng, kiểu đầu là lịch đầy đủ: [{ name: [5 tiếng], days }].
 * Mỗi ngày gồm chặng { slot, id, by, min, stay? }, chặng tự do { slot, note, by, min } và bữa ăn { slot, eat }.
 */
export const plansOf = (regionId) => once(regionId, () => (RAW[regionId]
  ? [{ name: FULL, days: parse(RAW[regionId], regionId) },
    ...(KIEU_DI[regionId] || []).map(([name, raw]) => ({ name: five(name), days: parse(raw, regionId) }))]
  : []));

/** Cung nối nhiều vùng: [{ id, name, sub, days }] */
export const routes = () => once("*", () => CUNG.map(([id, name, sub, raw]) => ({ id, name: five(name), sub: five(sub), days: parse(raw, "") })));

/** Tổng số lịch trình đang có */
export const planCount = () => Object.keys(RAW).reduce((n, id) => n + plansOf(id).length, routes().length);

// Dạo Việt — Gợi ý món cho từng bữa trong lịch trình: món ăn sáng và đặc sản của mỗi vùng, đủ năm thứ tiếng.
// Món riêng của từng bữa vẫn nằm trong lich-trinh.js; ở đây là phần bù để bữa nào cũng có gợi ý.
import { NGU_DOC_DUONG, nightRegion } from "./gio-di.js";

/* mã | Việt | Anh | Trung | Hàn | Nhật */
const MON = new Map(`
pho | Phở bò | Beef pho | 牛肉河粉 | 소고기 쌀국수 | 牛肉のフォー
pho-chua | Phở chua | Sour pho (no broth) | 酸河粉 | 새콤한 비빔 쌀국수 퍼쭈어 | 甘酸っぱい和え麺フォーチュア
pho-kho | Phở khô | Dry pho with broth on the side | 干拌河粉 | 비빔 쌀국수 퍼코 | 汁なしフォー
pho-con-sui | Phở cốn sủi | Pho with crispy toppings and thick gravy | 脆片浓汁河粉 | 바삭한 고명을 올린 퍼꼰쑤이 | 揚げトッピングのフォー・コンスイ
banh-mi | Bánh mì | Banh mi | 越式法棍 | 반미 | バインミー
xoi | Xôi | Sticky rice | 糯米饭 | 찰밥 쏘이 | おこわ
xoi-xeo | Xôi xéo | Sticky rice with mung bean and fried shallots | 绿豆油葱糯米饭 | 녹두 찰밥 쏘이쎄오 | 緑豆と揚げ玉ねぎのおこわ
xoi-ngu-sac | Xôi ngũ sắc | Five-colour sticky rice | 五色糯米饭 | 오색 찰밥 | 五色おこわ
xoi-nep-nuong | Xôi nếp nương | Hill-grown sticky rice | 山地糯米饭 | 산골 찰밥 | 山育ちのもち米のおこわ
xoi-tu-le | Xôi nếp Tú Lệ | Tu Le sticky rice | 秀丽糯米饭 | 뚜레 찰밥 | トゥーレのおこわ
xoi-ha-tien | Xôi Hà Tiên | Ha Tien sticky rice | 河仙糯米饭 | 하띠엔 찰밥 | ハティエンのおこわ
xoi-tram | Xôi trám | Sticky rice with black canarium fruit | 橄榄糯米饭 | 짬 열매 찰밥 | チャムの実のおこわ
mi-trung | Mì trứng | Noodles with egg | 鸡蛋面 | 달걀 국수 | 卵入り麺
banh-chuoi | Bánh kếp chuối | Banana pancake | 香蕉煎饼 | 바나나 팬케이크 | バナナパンケーキ
trai-cay | Trái cây | Fruit | 水果 | 과일 | 果物
banh-cuon | Bánh cuốn | Steamed rice rolls | 粉卷 | 반꾸온 | 蒸し春巻きバインクオン
banh-cuon-tt | Bánh cuốn Thanh Trì | Thanh Tri steamed rice rolls | 青池粉卷 | 탄찌 반꾸온 | タインチーのバインクオン
banh-cuon-trung | Bánh cuốn trứng chan nước xương | Egg rice rolls in bone broth | 骨汤鸡蛋粉卷 | 사골 국물 달걀 반꾸온 | 骨スープの卵入りバインクオン
banh-cuon-canh | Bánh cuốn canh | Rice rolls in hot broth | 高平汤卷粉 | 육수 반꾸온 | スープ付きバインクオン
banh-cuon-cha-muc | Bánh cuốn chả mực | Rice rolls with squid cakes | 墨鱼饼配粉卷 | 오징어 어묵 반꾸온 | イカのさつま揚げ添えバインクオン
xoi-cha-muc | Xôi chả mực | Sticky rice with squid cakes | 墨鱼饼糯米饭 | 오징어 어묵 찰밥 | イカのさつま揚げのおこわ
bun-be-be | Bún bề bề | Mantis shrimp noodles | 虾蛄米粉 | 갯가재 쌀국수 | シャコの米麺
bun-rieu | Bún riêu | Crab and tomato noodles | 蟹膏番茄米粉 | 게살 토마토 국수 분리에우 | カニとトマトの麺ブンリウ
bun-thang | Bún thang | Chicken and egg noodle soup | 鸡丝汤米粉 | 닭고기 고명 국수 분탕 | 鶏と錦糸卵の麺ブンタン
bun-dau | Bún đậu mắm tôm | Noodles with fried tofu and shrimp paste | 炸豆腐虾酱米粉 | 두부튀김과 새우장 분더우 | 揚げ豆腐とエビ発酵ダレのブンダウ
cha-ca | Chả cá | Turmeric fish with dill | 姜黄莳萝煎鱼 | 강황 생선구이 짜까 | ターメリック風味の魚チャーカー
ca-phe-trung | Cà phê trứng | Egg coffee | 鸡蛋咖啡 | 에그커피 | エッグコーヒー
com-vong | Cốm làng Vòng | Vong village young green rice | 旺村嫩糯米 | 봉 마을 햅쌀 꼼 | ヴォン村の青いもち米コム
thang-co | Thắng cố | Thang co stew | 胜固锅 | 탕꼬 | タンコー鍋
trau-gac-bep | Thịt trâu gác bếp | Smoked buffalo | 烟熏水牛肉 | 훈제 물소고기 | 水牛の燻製肉
men-men | Mèn mén | Steamed corn meal | 玉米糁饭 | 옥수수 찜밥 멘멘 | 蒸しトウモロコシご飯メンメン
mat-ong-bac-ha | Mật ong bạc hà | Mint-flower honey | 薄荷花蜜 | 박하꽃 꿀 | ミントの花のはちみつ
che-shan | Chè Shan tuyết | Shan Tuyet tea | 雪山古树茶 | 산뚜옛 차 | シャントゥエット茶
ca-hoi | Cá hồi | Salmon | 高山三文鱼 | 연어 | サーモン
rau-su-su | Rau su su | Chayote greens | 佛手瓜苗 | 차요테 순 | ハヤトウリの若葉
ruou-tao-meo | Rượu táo mèo | Wild apple liquor | 野山楂酒 | 야생 사과주 | 野生リンゴ酒
mien-luon | Miến lươn | Eel glass noodles | 黄鳝粉丝 | 장어 당면 | タウナギの春雨
bun-moc | Bún mọc | Noodles with pork balls | 肉丸米粉 | 돼지고기 완자 국수 분목 | 豚肉団子の米麺ブンモック
com-chay | Cơm cháy | Crispy rice | 锅巴 | 누룽지 껌짜이 | おこげコムチャイ
oc-nui | Ốc núi | Mountain snails | 山螺 | 산우렁이 | 山タニシ
nem-yen-mac | Nem Yên Mạc | Yen Mac fermented pork | 安谟酸肉 | 옌막 발효 돼지고기 | イエンマックの発酵豚肉
ruou-kim-son | Rượu Kim Sơn | Kim Son rice wine | 金山米酒 | 낌선 쌀술 | キムソンの米焼酎
sa-sung | Sá sùng rang | Roasted sandworms | 炒沙虫 | 갯지렁이 사숭 볶음 | ホシムシの炒り物
ngan | Ngán nướng | Grilled ngan clams | 烤 Ngán 贝 | 응안 조개구이 | ガン貝の焼き物
banh-gai | Bánh gai | Ramie-leaf sticky cake | 苎麻叶糯米糕 | 모시잎 떡 | カラムシの黒餅
ga-tien-yen | Gà đồi Tiên Yên | Tien Yen hill chicken | 先安走地鸡 | 띠엔옌 토종닭 | ティエンイエンの地鶏
vit-quay | Vịt quay 7 vị | Seven-spice roast duck | 七味烤鸭 | 7가지 향신료 오리구이 | 7種スパイスの鴨の丸焼き
banh-ap-chao | Bánh áp chao | Fried duck fritters | 油炸鸭肉糯米饼 | 오리고기 찹쌀튀김 | 鴨肉の揚げ餅
lap-xuong | Lạp xưởng | Smoked sausage | 腊肠 | 훈제 소시지 랍쓰엉 | 干しソーセージ
hat-de | Hạt dẻ Trùng Khánh | Trung Khanh chestnuts | 重庆县板栗 | 쭝카인 밤 | チュンカインの栗
mien-dong | Miến dong | Arrowroot glass noodles | 竹芋粉丝 | 칡가루 당면 | クズウコンの春雨
be-chao | Bê chao | Fried young beef | 油炸小牛肉 | 송아지 튀김 | 子牛の揚げ物
cai-meo | Rau cải mèo | Highland mustard greens | 高山芥菜 | 고산 갓나물 | 高地のからし菜
ca-suoi | Cá suối nướng | Grilled stream fish | 烤溪鱼 | 계곡 생선구이 | 川魚の炭火焼き
sua-tuoi | Sữa tươi | Fresh milk | 鲜牛奶 | 신선한 우유 | 新鮮な牛乳
sua-chua | Sữa chua | Farm yogurt | 农场酸奶 | 목장 요거트 | 牧場のヨーグルト
man-hau | Mận hậu | Moc Chau plums | 木州李子 | 목쩌우 자두 | モクチャウのスモモ
com-lam | Cơm lam | Bamboo-tube rice | 竹筒饭 | 대통밥 | 竹筒ご飯
ruou-can | Rượu cần | Jar rice wine | 竹竿酒 | 항아리 술 | 壺酒
mang-dang | Măng đắng | Bitter bamboo shoots | 苦笋 | 쌉싸름한 죽순 | 苦いタケノコ
ga-doi | Gà đồi | Hill chicken | 走地鸡 | 방목 토종닭 | 地鶏
bun-tom | Bún tôm | Prawn noodles | 鲜虾米粉 | 새우 쌀국수 | エビの米麺
banh-da-cua | Bánh đa cua | Crab soup with brown rice noodles | 蟹汤红米粉 | 게살 국수 바인다꾸어 | カニの麺バインダークア
bun-ca | Bún cá | Fish noodle soup | 鱼肉米粉 | 생선 쌀국수 | 魚の米麺
ca-song | Cá song | Grouper | 石斑鱼 | 다금바리 | ハタ
ghe | Ghẹ | Blue crab | 梭子蟹 | 꽃게 | ワタリガニ
tu-hai | Tu hài | Geoduck clams | 象拔蚌 | 코끼리조개 | ミル貝
mam-cat-hai | Nước mắm Cát Hải | Cat Hai fish sauce | 吉海鱼露 | 깟하이 느억맘 | カットハイのヌクマム
bun-bo-hue | Bún bò Huế | Hue beef noodles | 顺化牛肉粉 | 분보후에 | ブンボーフエ
com-hen | Cơm hến | Baby clam rice | 蚬肉饭 | 재첩밥 껌헨 | しじみご飯コムヘン
banh-canh-ca-loc | Bánh canh cá lóc | Thick noodles with snakehead fish | 黑鱼粗米粉 | 가물치 굵은 국수 | 雷魚の太麺バインカイン
banh-beo | Bánh bèo | Steamed rice cakes with shrimp | 萍饼 | 반베오 | バインベオ
banh-khoai | Bánh khoái | Crispy Hue pancake | 顺化脆煎饼 | 반코아이 | バインコアイ
nem-lui | Nem lụi | Lemongrass pork skewers | 香茅烤肉串 | 레몬그라스 돼지고기 꼬치 | レモングラスの豚つくね
che-hue | Chè Huế | Hue sweet soups | 顺化甜品 | 후에 디저트 쩨 | フエのチェー
me-xung | Mè xửng | Sesame candy | 芝麻软糖 | 참깨 캔디 메쓩 | ゴマ飴メースン
mi-quang | Mì Quảng | Mi Quang noodles | 广南面 | 미꽝 | ミークアン
bun-cha-ca | Bún chả cá | Fish cake noodles | 鱼饼米粉 | 어묵 쌀국수 | さつま揚げの米麺
cuon-heo | Bánh tráng cuốn thịt heo | Pork rolled in rice paper | 米纸卷猪肉 | 돼지고기 라이스페이퍼 쌈 | 豚肉のライスペーパー巻き
banh-xeo | Bánh xèo | Sizzling pancake | 越式煎饼 | 반쎄오 | バインセオ
be-thui | Bê thui | Roast young beef | 烤小牛肉 | 송아지 통구이 | 子牛のあぶり焼き
goi-nam-o | Gỏi cá Nam Ô | Nam O raw fish salad | 南乌生鱼沙拉 | 남오 생선회 무침 | ナムオーの魚の和え物
cha-bo | Chả bò | Beef sausage roll | 牛肉扎肉 | 소고기 햄 짜보 | 牛肉ハムのチャーボー
kho-me | Bánh khô mè | Sesame crisps | 芝麻脆饼 | 참깨 과자 | ゴマ菓子
cao-lau | Cao lầu | Cao lau noodles | 高楼面 | 까오러우 | カオラウ
com-ga | Cơm gà | Chicken rice | 鸡饭 | 치킨 라이스 껌가 | チキンライスのコムガー
banh-vac | Bánh bao bánh vạc | White rose dumplings | 白玫瑰饺 | 화이트 로즈 만두 | ホワイトローズ
hen-xao | Hến xúc bánh đa | Baby clams on rice crackers | 蚬肉配烤米饼 | 재첩볶음과 쌀과자 | しじみ炒めとライスクラッカー
che-bap | Chè bắp Cẩm Nam | Cam Nam sweet corn pudding | 锦南玉米甜品 | 껌남 옥수수 쩨 | カムナムのとうもろこしチェー
chao-canh | Cháo canh | Quang Binh thick noodle soup | 广平鱼汤面 | 꽝빈 굵은 국수 짜오까인 | クアンビンの太麺チャオカイン
bot-loc | Bánh bột lọc | Clear shrimp dumplings | 水晶虾饺 | 투명 새우만두 반봇록 | 透明なエビ餃子バインボットロック
luon-om | Lươn om | Braised eel | 焖鳝鱼 | 장어 조림 | ウナギの煮込み
khoai-deo | Khoai deo | Chewy dried sweet potato | 红薯干 | 쫀득한 고구마 말랭이 | 干し芋コアイゼオ
xeo-qb | Bánh xèo Quảng Bình | Quang Binh red rice pancake | 广平红米煎饼 | 꽝빈식 반쎄오 | クアンビン風バインセオ
hoi-long-heo | Bánh hỏi lòng heo | Fine rice vermicelli with pork offal | 细米粉配猪杂 | 가는 쌀국수와 돼지 내장 | 細い米麺と豚モツ
bun-ram | Bún rạm | Field crab noodles | 小蟹米粉 | 민물게 쌀국수 | 小ガニの米麺
tom-nhay | Bánh xèo tôm nhảy | Fresh shrimp pancake | 鲜虾脆煎饼 | 새우 반쎄오 | エビのバインセオ
nem-cho-huyen | Nem chua Chợ Huyện | Cho Huyen fermented pork | 县市酸肉 | 쩌후옌 넴쭈어 | チョーフエンの発酵豚肉
it-la-gai | Bánh ít lá gai | Ramie-leaf rice cake | 苎麻叶糯米糕 | 모시풀 떡 | カラムシの草餅
bau-da | Rượu Bàu Đá | Bau Da rice spirit | 石潭米酒 | 바우다 전통주 | バウダーの米焼酎
banh-canh-he | Bánh canh hẹ | Thick noodles with chives | 韭菜粗米粉 | 부추 굵은 국수 | ニラの太麺バインカイン
mat-ca-ngu | Mắt cá ngừ đại dương | Tuna eye stew | 金枪鱼眼煲 | 참치 눈 요리 | マグロの目玉煮
so-huyet | Sò huyết Ô Loan | O Loan blood cockles | 乌鸾血蚶 | 오로안 피조개 | オーロアン潟の赤貝
com-ga-py | Cơm gà Phú Yên | Phu Yen chicken rice | 富安鸡饭 | 푸옌 치킨 라이스 | フーイエンの鶏飯
bo-mot-nang | Bò một nắng | Sun-dried beef | 一日晒牛肉 | 반건조 소고기 | 一夜干しの牛肉
bun-sua | Bún sứa | Jellyfish noodles | 海蜇米粉 | 해파리 쌀국수 | クラゲの米麺
banh-can | Bánh căn | Mini clay-pot rice cakes | 小陶锅米饼 | 반깐 | 米粉のミニ焼きバインカン
banh-canh-cha-ca | Bánh canh chả cá | Thick noodles with fish cake | 鱼饼粗米粉 | 어묵 굵은 국수 | さつま揚げの太麺
nem-ninh-hoa | Nem nướng Ninh Hòa | Ninh Hoa grilled pork rolls | 宁和烤肉卷 | 닌호아 넴느엉 | ニンホア風ネムヌオン
yen-sao | Yến sào | Bird's nest | 燕窝 | 제비집 | ツバメの巣
tom-hum | Tôm hùm | Lobster | 龙虾 | 바닷가재 | ロブスター
mi-xiu-mai | Bánh mì xíu mại | Bread with meatballs in broth | 肉丸汤配法棍 | 미트볼 국물 반미 | 肉団子スープのバインミー
trang-nuong | Bánh tráng nướng | Grilled rice paper | 越式烤米纸 | 구운 라이스페이퍼 반짱느엉 | 焼きライスペーパー
lau-ga-la-e | Lẩu gà lá é | Chicken hotpot with lemon basil | 罗勒叶鸡肉火锅 | 레몬 바질 닭고기 전골 | レモンバジルの鶏鍋
uot-long-ga | Bánh ướt lòng gà | Rice sheets with chicken giblets | 鸡杂粉皮 | 닭 내장 반으엇 | 鶏モツの蒸しライスペーパー
sua-dau | Sữa đậu nành nóng | Hot soy milk | 热豆浆 | 따뜻한 두유 | 温かい豆乳
atiso | Atiso | Artichoke tea | 朝鲜蓟茶 | 아티초크 차 | アーティチョーク茶
dau-tay | Dâu tây | Strawberries | 草莓 | 딸기 | いちご
ca-phe | Cà phê | Coffee | 咖啡 | 커피 | コーヒー
uot-thit-nuong | Bánh ướt thịt nướng | Rice sheets with grilled pork | 烤肉粉皮 | 구운 고기 반으엇 | 焼き豚の蒸しライスペーパー
bun-do | Bún đỏ | Red noodle soup | 红汤米粉 | 붉은 쌀국수 | 赤いスープの米麺
canh-thut | Canh thụt | Bamboo-tube forest soup | 竹筒野菜汤 | 대나무통 국 까인툿 | 竹筒の野草スープ
bo-dak-lak | Bơ Đắk Lắk | Dak Lak avocados | 得乐牛油果 | 닥락 아보카도 | ダクラクのアボカド
ca-lang | Cá lăng | River catfish | 江鲶 | 메기류 민물고기 까랑 | 川ナマズ
lau-tha | Lẩu thả | Raw fish hotpot | 鲜鱼火锅 | 생선회 전골 러우타 | 魚の鍋ラウター
goi-ca-mai | Gỏi cá mai | Mai fish salad | 梅鱼生鱼沙拉 | 까마이 생선회 무침 | 小魚カーマイの和え物
muc-mot-nang | Mực một nắng | Sun-dried squid | 一日晒鱿鱼 | 반건조 오징어 | 一夜干しイカ
mam-phan-thiet | Nước mắm Phan Thiết | Phan Thiet fish sauce | 潘切鱼露 | 판티엣 느억맘 | ファンティエットのヌクマム
thanh-long | Thanh long | Dragon fruit | 火龙果 | 용과 | ドラゴンフルーツ
com-tam | Cơm tấm | Broken rice with grilled pork | 碎米饭 | 껌떰 | コムタム
hu-tieu | Hủ tiếu | Hu tieu noodles | 粿条 | 후띠에우 | フーティウ
hu-tieu-muc | Hủ tiếu mực | Hu tieu with squid | 鱿鱼粿条 | 오징어 후띠에우 | イカのフーティウ
oc | Ốc | Snails and shellfish | 炒螺 | 조개와 고둥 요리 | 貝料理
ca-phe-sua-da | Cà phê sữa đá | Iced milk coffee | 冰炼乳咖啡 | 연유 아이스커피 | 練乳入りアイスコーヒー
che | Chè | Sweet soups | 越式糖水 | 베트남 디저트 쩨 | チェー
goi-cuon | Gỏi cuốn | Fresh spring rolls | 鲜虾春卷 | 월남쌈 | 生春巻き
pha-lau | Phá lấu | Coconut-braised offal | 椰汁卤杂 | 코코넛 내장 조림 | モツのココナッツ煮
banh-khot | Bánh khọt | Mini shrimp pancakes | 迷你脆虾饼 | 새우 미니 부침 바인콧 | エビのミニ揚げ焼きバインコット
lau-ca-duoi | Lẩu cá đuối | Stingray hotpot | 魔鬼鱼火锅 | 가오리 전골 | エイ鍋
bong-lan | Bánh bông lan trứng muối | Salted egg sponge cake | 咸蛋黄蛋糕 | 소금 달걀 카스텔라 | 塩卵カステラ
hau-long-son | Hàu Long Sơn | Long Son oysters | 龙山生蚝 | 롱선 굴 | ロンソンの牡蠣
lau-mam | Lẩu mắm | Fermented fish hotpot | 鱼酱火锅 | 발효 생선 전골 러우맘 | 発酵魚の鍋ラウマム
banh-cong | Bánh cống | Deep-fried shrimp and mung bean cakes | 炸虾绿豆饼 | 새우 녹두 튀김 반꽁 | エビと緑豆の揚げ物バインコン
tet-la-cam | Bánh tét lá cẩm | Purple sticky rice cake | 紫叶圆筒粽 | 보랏빛 찹쌀떡 | 紫のちまき
vit-chao | Vịt nấu chao | Duck in fermented tofu | 腐乳鸭 | 발효두부 오리 전골 | 鴨の発酵豆腐鍋
nem-cai-rang | Nem nướng Cái Răng | Cai Rang grilled pork rolls | 丐冷烤肉卷 | 까이랑 넴느엉 | カイランのネムヌオン
canh-vit | Bánh canh bột xắt nấu vịt | Hand-cut noodles with duck | 手切米粉鸭汤 | 오리 칼국수 | 鴨の手切り麺
keo-dua | Kẹo dừa | Coconut candy | 椰子糖 | 코코넛 캔디 | ココナッツキャンディ
loc-nuong-trui | Cá lóc nướng trui | Straw-grilled snakehead fish | 稻草烤黑鱼 | 짚불 가물치구이 | 雷魚のわら焼き
xeo-oc-gao | Bánh xèo ốc gạo | River snail pancake | 米螺煎饼 | 우렁이 반쎄오 | 川の巻き貝のバインセオ
my-long | Bánh tráng Mỹ Lồng | My Long coconut rice paper | 美笼椰香米纸 | 미롱 코코넛 라이스페이퍼 | ミーロンのココナッツライスペーパー
son-doc | Bánh phồng Sơn Đốc | Son Doc puffed rice cakes | 山督膨化糯米饼 | 선독 찹쌀 과자 | ソンドックのふくらしせんべい
bun-ken | Bún kèn | Coconut curry fish noodles | 椰香咖喱鱼粉 | 코코넛 커리 생선 국수 | ココナッツカレー風味の魚麺
mam-chau-doc | Mắm Châu Đốc | Chau Doc fermented fish | 朱笃鱼酱 | 쩌우독 젓갈 | チャウドックの発酵魚
bo-thot-not | Bánh bò thốt nốt | Palm sugar rice cakes | 糖棕发糕 | 사탕야자 떡 | ヤシ砂糖の蒸しケーキ
duong-thot-not | Đường thốt nốt | Palm sugar | 糖棕糖 | 사탕야자 설탕 | ヤシ砂糖
tung-lo-mo | Tung lò mò | Cham beef sausage | 占族牛肉香肠 | 참족 소고기 소시지 | チャム族の牛肉ソーセージ
la-chuc | Gà hấp lá chúc | Chicken with kaffir lime leaves | 箭叶橙叶蒸鸡 | 쭉잎 닭찜 | コブミカン葉の蒸し鶏
hu-tieu-sd | Hủ tiếu Sa Đéc | Sa Dec hu tieu | 沙沥粿条 | 사덱 후띠에우 | サデックのフーティウ
nem-lai-vung | Nem Lai Vung | Lai Vung fermented pork | 莱翁酸肉 | 라이붕 넴 | ライヴンの発酵豚肉
phong-tom | Bánh phồng tôm | Shrimp crackers | 虾片 | 새우칩 | えびせん
ca-linh | Cá linh bông điên điển | Linh fish with sesbania flowers | 田菁花煮小河鱼 | 린 생선과 디엔디엔 꽃 | 小魚カーリンとディエンディエンの花
quyt-hong | Quýt hồng Lai Vung | Lai Vung mandarins | 莱翁红橘 | 라이붕 귤 | ライヴンのみかん
bun-nuoc-leo | Bún nước lèo | Fish broth noodles | 鱼汤米粉 | 생선 육수 국수 | 魚スープの米麺
cua-ca-mau | Cua Cà Mau | Ca Mau crab | 金瓯螃蟹 | 까마우 게 | カマウのカニ
ba-khia | Ba khía muối | Salted small crabs | 腌小蟹 | 바키아 게장 | 小ガニの塩漬け
mat-ong-tram | Mật ong rừng tràm | Melaleuca forest honey | 白千层蜂蜜 | 멜라루카 숲 꿀 | カユプテの森のはちみつ
tom-kho | Tôm khô Rạch Gốc | Rach Goc dried shrimp | 沥谷虾干 | 락곡 말린 새우 | ラックゴックの干しエビ
vop | Vọp nướng | Grilled mangrove clams | 烤红树蛤 | 맹그로브 조개구이 | マングローブ貝の焼き物
hu-tieu-hap | Hủ tiếu hấp | Steamed hu tieu | 蒸粿条 | 찐 후띠에우 | 蒸しフーティウ
canh-ghe | Bánh canh chả ghẹ | Crab cake thick noodles | 花蟹饼粗米粉 | 꽃게 어묵 굵은 국수 | ワタリガニの太麺
ca-xiu | Cà xỉu | Ca xiu lamp shells | 海豆芽 | 개맛 조개 까씨우 | シャミセンガイ
tam-xiu-mai | Bánh tằm xíu mại | Thick rice noodles with meatballs | 肉丸粗米粉 | 미트볼 쌀국수 반땀 | 肉団子の太い米麺バインタム
bo-cay | Bún bò cay | Spicy beef noodles | 辣牛肉米粉 | 매운 소고기 국수 | 辛い牛肉麺
banh-pia | Bánh pía | Durian mung bean pastry | 榴莲绿豆饼 | 두리안 녹두 과자 | ドリアン餡のバインピア
lap-vung-thom | Lạp xưởng Vũng Thơm | Vung Thom sausage | 永香腊肠 | 붕텀 소시지 | ヴントムの干しソーセージ
nhan-bac-lieu | Nhãn Bạc Liêu | Bac Lieu longans | 薄辽龙眼 | 박리에우 용안 | バクリエウの竜眼
bun-quay | Bún quậy | Stir-it-yourself seafood noodles | 现搅海鲜米粉 | 해산물 국수 분꿔이 | 海鮮麺ブンクアイ
ca-trich | Gỏi cá trích | Herring salad rolls | 生拌鲱鱼 | 청어회 무침 | ニシンの和え物巻き
ghe-ham-ninh | Ghẹ Hàm Ninh | Ham Ninh crab | 函宁花蟹 | 함닌 꽃게 | ハムニンのワタリガニ
nhum | Nhum nướng | Grilled sea urchin | 烤海胆 | 성게구이 | 焼きウニ
mam-phu-quoc | Nước mắm Phú Quốc | Phu Quoc fish sauce | 富国鱼露 | 푸꾸옥 느억맘 | フーコックのヌクマム
ruou-sim | Rượu sim | Rose myrtle wine | 山稔酒 | 심 열매 와인 | シムの実のワイン
tieu-phu-quoc | Tiêu Phú Quốc | Phu Quoc pepper | 富国胡椒 | 푸꾸옥 후추 | フーコックの胡椒
bun-rieu-cua | Bún riêu cua | Crab and tomato noodles | 蟹膏番茄米粉 | 게살 토마토 국수 | カニとトマトの麺
chao-hau | Cháo hàu | Oyster porridge | 生蚝粥 | 굴죽 | 牡蠣のお粥
oc-vu-nang | Ốc vú nàng | Limpets | 笠贝 | 삿갓조개 | カサガイ
mut-hat-bang | Mứt hạt bàng | Sea almond candy | 榄仁果糖 | 열대 아몬드 강정 | モモタマナの実の菓子
ca-mu | Cá mú | Grouper | 石斑鱼 | 다금바리 | ハタ
mam-hau | Mắm hàu | Fermented oysters | 生蚝酱 | 굴젓 | 牡蠣の塩辛
canh-trang-bang | Bánh canh Trảng Bàng | Trang Bang thick noodles | 壮庞粗米粉 | 짱방 굵은 국수 | チャンバンの太麺
hu-tieu-chay | Hủ tiếu chay | Vegetarian hu tieu | 素粿条 | 채식 후띠에우 | 精進フーティウ
bo-to | Bò tơ | Young beef | 小牛肉 | 어린 소고기 | 若牛の料理
phoi-suong | Bánh tráng phơi sương | Dew-softened rice paper | 露水米纸 | 이슬 맞힌 라이스페이퍼 | 夜露のライスペーパー
muoi-tom | Muối tôm | Shrimp salt | 虾盐 | 새우 소금 | エビ塩
mang-cau | Mãng cầu Bà Đen | Ba Den custard apples | 黑婆山番荔枝 | 바덴산 슈가애플 | バーデン山のバンレイシ
buoi | Bưởi Tân Triều | Tan Trieu pomelo | 新潮柚子 | 떤찌에우 포멜로 | タンチエウのザボン
goi-bien-hoa | Gỏi cá Biên Hòa | Bien Hoa fish salad | 边和生鱼沙拉 | 비엔호아 생선회 무침 | ビエンホアの魚の和え物
long-khanh | Trái cây Long Khánh | Long Khanh fruit | 隆庆水果 | 롱카인 과일 | ロンカインの果物
com-tu-le | Cốm Tú Lệ | Tu Le young green rice | 秀丽嫩糯米 | 뚜레 햅쌀 꼼 | トゥーレの青いもち米コム
chao-nhum | Cháo nhum | Sea urchin porridge | 海胆粥 | 성게죽 | ウニのお粥
goi-toi | Gỏi tỏi | Garlic shoot salad | 凉拌蒜苗 | 마늘종 샐러드 | ニンニクの茎のサラダ
goi-rong-bien | Gỏi rong biển | Seaweed salad | 凉拌海藻 | 해초 샐러드 | 海藻サラダ
toi-ly-son | Tỏi Lý Sơn | Ly Son garlic | 李山大蒜 | 리선 마늘 | リーソンのニンニク
cua-det | Cua dẹt | Flat crab | 扁蟹 | 납작게 | 平たいカニ
`.trim().split("\n").map((line) => { const [id, ...names] = line.split(" | "); return [id, names]; }));

/* Mỗi vùng: món ăn sáng / đặc sản nên thử hoặc mua về */
const VUNG = {
  "ha-noi": ["pho xoi-xeo banh-cuon-tt bun-rieu", "bun-thang bun-dau ca-phe-trung com-vong cha-ca"],
  "ha-giang": ["banh-cuon-trung pho-chua xoi-ngu-sac", "men-men trau-gac-bep mat-ong-bac-ha che-shan thang-co"],
  "sa-pa": ["pho-con-sui banh-cuon xoi-ngu-sac", "thang-co rau-su-su trau-gac-bep ruou-tao-meo ca-hoi"],
  "ninh-binh": ["mien-luon bun-moc pho", "com-chay oc-nui nem-yen-mac ruou-kim-son"],
  "ha-long": ["banh-cuon-cha-muc bun-be-be xoi-cha-muc", "ngan sa-sung ga-tien-yen banh-gai"],
  "cao-bang": ["banh-cuon-canh pho-chua xoi-tram", "lap-xuong hat-de mien-dong banh-ap-chao vit-quay"],
  "moc-chau": ["xoi-nep-nuong pho sua-tuoi", "be-chao cai-meo sua-chua ca-suoi man-hau"],
  "mai-chau": ["xoi-ngu-sac pho com-lam", "trau-gac-bep mang-dang ruou-can ca-suoi ga-doi"],
  "cat-ba": ["bun-tom banh-da-cua bun-ca", "tu-hai ca-song ghe mam-cat-hai"],
  "hue": ["bun-bo-hue banh-canh-ca-loc com-hen", "banh-khoai che-hue nem-lui me-xung banh-beo"],
  "da-nang": ["mi-quang bun-cha-ca banh-mi", "cuon-heo goi-nam-o banh-xeo cha-bo kho-me"],
  "hoi-an": ["banh-mi mi-quang cao-lau", "banh-vac hen-xao che-bap com-ga be-thui"],
  "phong-nha": ["chao-canh bot-loc banh-beo", "luon-om xeo-qb khoai-deo"],
  "quy-nhon": ["bun-cha-ca hoi-long-heo bun-ram", "nem-cho-huyen it-la-gai tom-nhay bau-da"],
  "phu-yen": ["banh-canh-he hoi-long-heo bun-ca", "com-ga-py bo-mot-nang so-huyet mat-ca-ngu"],
  "nha-trang": ["bun-sua banh-can bun-ca", "banh-canh-cha-ca tom-hum yen-sao nem-ninh-hoa"],
  "da-lat": ["mi-xiu-mai banh-can mi-quang", "atiso dau-tay sua-dau trang-nuong lau-ga-la-e uot-long-ga ca-phe"],
  "buon-ma-thuot": ["pho-kho uot-thit-nuong ca-phe", "canh-thut ca-lang ruou-can bo-dak-lak bun-do"],
  "phan-thiet": ["banh-canh-cha-ca hoi-long-heo banh-can", "lau-tha goi-ca-mai muc-mot-nang thanh-long mam-phan-thiet"],
  "mui-ne": ["banh-canh-cha-ca banh-can mi-quang", "muc-mot-nang thanh-long mam-phan-thiet lau-tha goi-ca-mai"],
  "tp-ho-chi-minh": ["com-tam hu-tieu banh-mi", "ca-phe-sua-da goi-cuon pha-lau che oc"],
  "vung-tau": ["banh-khot hu-tieu-muc bun-ca", "bong-lan hau-long-son goi-ca-mai lau-ca-duoi"],
  "can-tho": ["hu-tieu bun-ca com-tam", "vit-chao banh-cong tet-la-cam nem-cai-rang lau-mam"],
  "ben-tre": ["canh-vit hu-tieu com-tam", "xeo-oc-gao keo-dua my-long son-doc loc-nuong-trui"],
  "chau-doc": ["bun-ca bun-ken com-tam", "mam-chau-doc bo-thot-not duong-thot-not la-chuc lau-mam tung-lo-mo"],
  "sa-dec": ["hu-tieu-sd com-tam banh-mi", "nem-lai-vung quyt-hong ca-linh phong-tom"],
  "ca-mau": ["bun-nuoc-leo hu-tieu com-tam", "vop ba-khia tom-kho mat-ong-tram cua-ca-mau"],
  "ha-tien": ["hu-tieu-hap xoi-ha-tien bun-ken", "ghe ca-xiu canh-ghe bo-thot-not"],
  "soc-trang-bac-lieu": ["bun-nuoc-leo tam-xiu-mai bo-cay", "lap-vung-thom banh-pia nhan-bac-lieu banh-cong"],
  "phu-quoc": ["bun-quay bun-ken banh-canh-cha-ca", "ruou-sim ca-trich nhum tieu-phu-quoc mam-phu-quoc ghe-ham-ninh"],
  "con-dao": ["bun-rieu-cua chao-hau banh-mi", "mam-hau mut-hat-bang ca-mu oc-vu-nang"],
  "tay-ninh": ["canh-trang-bang hu-tieu-chay com-tam", "phoi-suong muoi-tom mang-cau bo-to"],
  "dong-nai": ["hu-tieu com-tam banh-mi", "buoi ca-lang goi-bien-hoa long-khanh"],
  "mu-cang-chai": ["xoi-tu-le pho banh-cuon", "com-tu-le ca-suoi trau-gac-bep ruou-tao-meo ga-doi"],
  "ly-son": ["chao-nhum bun-ca banh-mi", "goi-rong-bien goi-toi toi-ly-son cua-det"],
  // Nơi ngủ dọc đường có món sáng khác với trung tâm vùng; ở homestay thì chủ nhà nấu
  "bac-lieu": ["bo-cay tam-xiu-mai"],
  "du-gia": ["xoi mi-trung banh-chuoi"], "hoang-su-phi": ["xoi mi-trung banh-chuoi"], "pu-luong": ["xoi mi-trung banh-chuoi"],
  "ban-gioc": ["xoi mi-trung banh-chuoi"], "nam-cat-tien": ["mi-trung banh-mi hu-tieu"],
};
const MANG_THEO = "banh-mi xoi trai-cay";
/* Đồ uống, trái cây, quà mang về: ngon nhưng không thay được một bữa */
const QUA = new Set(`com-vong ca-phe-trung mat-ong-bac-ha che-shan ruou-tao-meo ruou-kim-son banh-gai hat-de mien-dong sua-chua man-hau ruou-can
mam-cat-hai me-xung che-hue kho-me cha-bo che-bap khoai-deo nem-cho-huyen it-la-gai bau-da yen-sao atiso dau-tay sua-dau ca-phe bo-dak-lak thanh-long
mam-phan-thiet ca-phe-sua-da che bong-lan tet-la-cam keo-dua my-long son-doc mam-chau-doc bo-thot-not duong-thot-not nem-lai-vung quyt-hong phong-tom
mat-ong-tram tom-kho ba-khia lap-vung-thom banh-pia nhan-bac-lieu ruou-sim tieu-phu-quoc mam-phu-quoc mam-hau mut-hat-bang phoi-suong muoi-tom mang-cau
buoi long-khanh com-tu-le toi-ly-son nem-yen-mac`.split(/\s+/).map((id) => MON.get(id)));

const list = (ids) => ids.split(" ").map((id) => MON.get(id));
const said = (text, name) => text.includes(name[0].toLowerCase());

/**
 * Gợi ý cho từng bữa của cả lịch. Trả về Map: dòng bữa ăn → { kind: am | ds | bring, r?, dishes: [tên năm thứ tiếng] }.
 */
export function dishesFor(clocks, regionOf) {
  const tips = new Map();
  const written = clocks.flat().filter((e) => e.kind === "eat").map((e) => e.x.eat[0].toLowerCase()).join(" | ");
  const mornings = new Map(); // nơi ngủ → số bữa sáng đã xếp
  const wait = new Map(); // vùng → các bữa trưa, tối đang chờ chia đặc sản
  clocks.forEach((rows) => rows.forEach((e, i) => {
    if (e.kind !== "eat" && e.kind !== "meal") return;
    const what = e.what || e.x.slot;
    const near = [...rows.slice(0, i).reverse(), ...rows.slice(i)].find((x) => x.kind === "stop");
    const region = near ? regionOf(near.x.id) : nightRegion(rows.night);
    if (what === "am") {
      if (e.kind === "eat") return;
      const spot = e.night || region;
      if (NGU_DOC_DUONG[spot]?.here) return;
      // Hai món mỗi sáng, hôm sau đổi món, ưu tiên món chưa có ở bữa nào khác
      const all = list((VUNG[spot] || VUNG[nightRegion(spot)])[0]);
      const n = mornings.get(spot) || 0;
      mornings.set(spot, n + 1);
      const turn = [0, 1, 2].map((k) => all[(n * 2 + k) % 3]).sort((a, b) => said(written, a) - said(written, b));
      tips.set(e, { kind: "am", dishes: turn.slice(0, 2) });
      return;
    }
    if (e.inside && e.kind === "meal") { tips.set(e, { kind: "bring", dishes: list(MANG_THEO) }); return; }
    if (what === "pm" || (e.kind === "eat" && /tàu|thuyền|tour|bè|trên đảo/i.test(e.x.eat[0]))) return;
    const r = e.kind === "eat" ? e.x.r || region : what === "eve" ? nightRegion(rows.night) : region;
    if (!wait.has(r)) wait.set(r, []);
    wait.get(r).push(e);
  }));
  // Mỗi bữa hai đặc sản: ưu tiên món chưa nhắc lần nào trong cả lịch, và không lặp lại trong cùng một ngày
  wait.forEach((meals, r) => {
    const all = list(VUNG[r][1]);
    const shown = new Map(all.map((d) => [d, said(written, d) ? 1 : 0]));
    meals.forEach((e) => {
      const rows = clocks.find((day) => day.includes(e));
      const today = rows.flatMap((x) => [x.kind === "eat" ? x.x.eat[0].toLowerCase() : "", ...(tips.get(x)?.dishes || []).map((d) => d[0].toLowerCase())]).join(" | ");
      // Bữa chưa có món nào chọn trước thì gợi ý món ăn no, không gợi ý trà, rượu hay quà
      const able = all.filter((d) => e.kind === "eat" || !QUA.has(d));
      const fresh = able.filter((d) => !said(today, d));
      const fit = fresh.length || e.kind === "eat" ? fresh : able;
      const dishes = fit.map((d, n) => [d, shown.get(d), n]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 2).map(([d]) => d);
      dishes.forEach((d) => shown.set(d, shown.get(d) + 1));
      if (dishes.length) tips.set(e, { kind: "ds", r, dishes });
    });
  });
  return tips;
}

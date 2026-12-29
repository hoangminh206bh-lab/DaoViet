// Dạo Việt — Gợi ý món cho từng bữa trong lịch trình: món ăn sáng và đặc sản của mỗi vùng, đủ năm thứ tiếng.
// Món riêng của từng bữa vẫn nằm trong lich-trinh.js; ở đây là phần bù để bữa nào cũng có gợi ý.
import { NGU_DOC_DUONG, nightRegion } from "./gio-di.js";

/* mã | Việt | Anh | Trung | Hàn | Nhật */
const MON = new Map(`
pho | Phở bò | Beef pho | 牛肉河粉 | 소고기 쌀국수 | 牛肉のフォー
pho-chua | Phở chua | Sour pho (no broth) | 酸河粉 | 새콤한 비빔 쌀국수 퍼쭈어 | 甘酸っぱい和え麺フォーチュア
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
vit-quay | Vịt quay 7 vị | Seven-spice roast duck | 七味烤鸭 | 7가지 향신료 오리구이 | 7種スパイスの鴨の丸焼き
banh-ap-chao | Bánh áp chao | Fried duck fritters | 油炸鸭肉糯米饼 | 오리고기 찹쌀튀김 | 鴨肉の揚げ餅
lap-xuong | Lạp xưởng | Smoked sausage | 腊肠 | 훈제 소시지 랍쓰엉 | 干しソーセージ
hat-de | Hạt dẻ Trùng Khánh | Trung Khanh chestnuts | 重庆县板栗 | 쭝카인 밤 | チュンカインの栗
mien-dong | Miến dong | Arrowroot glass noodles | 竹芋粉丝 | 칡가루 당면 | クズウコンの春雨
be-chao | Bê chao | Fried young beef | 油炸小牛肉 | 송아지 튀김 | 子牛の揚げ物
cai-meo | Rau cải mèo | Highland mustard greens | 高山芥菜 | 고산 갓나물 | 高地のからし菜
ca-suoi | Cá suối nướng | Grilled stream fish | 烤溪鱼 | 계곡 생선구이 | 川魚の炭火焼き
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
bun-ram | Bún rạm | Lagoon crab noodles | 小蟹米粉 | 석호 게 쌀국수 | 小ガニの米麺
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
uot-thit-nuong | Bánh ướt thịt nướng | Rice sheets with grilled pork | 烤肉粉皮 | 구운 고기 반으엇 | 焼き豚の蒸しライスペーパー
bun-do | Bún đỏ | Red noodle soup | 红汤米粉 | 붉은 쌀국수 | 赤いスープの米麺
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
con-sui | Cốn sủi | Con sui noodles | Cốn sủi 拌粉 | 꼰쑤이 국수 | コンスイ麺
bun-cha | Bún chả | Grilled pork with noodles | 烤肉米线 | 분짜 | ブンチャー
de-nui | Thịt dê núi | Mountain goat | 山羊肉 | 산염소 고기 | 山ヤギ料理
cha-muc | Chả mực giã tay | Hand-pounded squid cakes | 手打鱿鱼饼 | 손으로 다진 오징어 어묵 | 手つきイカのさつま揚げ
sua-chua-tc | Sữa chua trân châu | Yogurt with tapioca pearls | 珍珠酸奶 | 타피오카 펄 요거트 | タピオカヨーグルト
ca-tam | Cá tầm | Sturgeon | 鲟鱼 | 철갑상어 | チョウザメ
chao-ga | Cháo gà | Chicken porridge | 鸡肉粥 | 닭죽 | 鶏のお粥
ga-den | Gà đen | Black-boned chicken | 乌骨鸡 | 오골계 | 烏骨鶏
banh-canh-cua | Bánh canh cua | Thick noodles with crab | 蟹肉粗米粉 | 게살 굵은 국수 | カニの太麺バインカイン
ga-muoi-cheo | Gà nướng muối cheo | Grilled chicken with cheo salt | 烤鸡配香草辣盐 | 향신 소금에 찍는 닭구이 | 鶏の炭火焼きと香草塩
ca-tram | Cá trắm sông Son | Son River carp | Son 江草鱼 | 썬강 초어 | ソン川の草魚
ram-tom-dat | Chả ram tôm đất | Crispy shrimp rolls | 酥炸小虾卷 | 바삭한 새우말이 튀김 | エビの小さな揚げ春巻き
cua-hd | Cua huỳnh đế | Spanner crab | 旭蟹 | 후인데 게 | アサヒガニ
ga-com-lam | Gà nướng cơm lam Bản Đôn | Ban Don grilled chicken with bamboo-tube rice | 烤鸡配竹筒饭 | 닭구이와 대통밥 | 鶏の炭火焼きと竹筒ご飯
ca-phe-bmt | Cà phê Buôn Ma Thuột | Buon Ma Thuot coffee | 邦美蜀咖啡 | 부온마투옷 커피 | バンメトートのコーヒー
mi-quang-pt | Mì Quảng Phan Thiết | Phan Thiet mi Quang noodles | 藩切广南面 | 판티엣식 미꽝 | ファンティエット風ミークアン
rang-muc | Răng mực nướng | Grilled squid mouths | 烤鱿鱼嘴 | 오징어 입 구이 | イカのくちばし焼き
banh-canh-ghe | Bánh canh ghẹ | Thick noodles with blue crab | 花蟹粗米粉 | 꽃게 굵은 국수 | ワタリガニの太麺バインカイン
nem-buoi | Nem bưởi | Pomelo-peel rolls | 柚子皮素酸肉 | 포멜로 껍질 넴 | ザボンの皮のネム
ga-buoi | Gà hấp bưởi | Chicken steamed with pomelo | 柚子蒸鸡 | 포멜로 닭찜 | 鶏のザボン蒸し
bun-mam | Bún mắm | Fermented fish noodle soup | 鱼酱米粉 | 삭힌 생선 국물 쌀국수 분맘 | 発酵魚スープの麺ブンマム
tam-bi | Bánh tằm bì | Thick rice noodles with shredded pork | 猪皮丝粗米条 | 돼지껍질채 쌀면 반땀 | 豚皮の細切りの太麺バインタム
tam-cay | Bánh tằm cay | Spicy thick rice noodles | 辣味粗米条 | 매콤한 쌀면 반땀 | 辛い太麺バインタム
tam-ngan-dua | Bánh tằm Ngan Dừa | Ngan Dua thick rice noodles | Ngan Dừa 粗米条 | 응안즈어 쌀면 반땀 | ガンズアの太麺バインタム
bun-goi-da | Bún gỏi dà | Tamarind shrimp noodles | 酸子虾米粉 | 타마린드 새우 쌀국수 | タマリンド味のエビ麺
cua-mat-trang | Cua mặt trăng | Moon crab | 月亮蟹 | 달무늬 게 | 月模様のカニ
`.trim().split("\n").map((line) => { const [id, ...names] = line.split(" | "); return [id, names]; }));

/* Một câu tả cho món khách dễ không biết. Dấu "-": tên món ở tiếng đó đã đủ rõ */
`
men-men | ngô xay đồ hai lần cho tơi, người Mông ăn thay cơm | ground corn steamed twice, eaten by the Hmong instead of rice | 玉米磨碎蒸两遍，苗族人当米饭吃 | 간 옥수수를 두 번 쪄서 몽족이 밥 대신 먹어요 | 挽いたトウモロコシを二度蒸し、モン族がご飯代わりに食べる
thang-co | thịt và lòng ngựa hoặc bò, hầm lâu với thảo quả | horse or beef, meat and offal, simmered with black cardamom | 马肉或牛肉连同内脏，加草果慢炖 | 말고기나 소고기와 내장을 초과와 함께 푹 끓여요 | 馬か牛の肉と内臓を、香辛料の草果と煮込む
con-sui | phở hoặc mì trộn sốt sệt, thịt bò, khoai chiên giòn | noodles in thick sauce with beef and crisp fried potato | 河粉或面拌浓汁，加牛肉和炸薯丝 | 걸쭉한 소스에 비빈 면에 소고기와 감자튀김을 올려요 | とろみのあるたれの麺に、牛肉と揚げ芋をのせる
oc-nui | sống trên núi đá vôi, hấp sả, chấm mắm gừng | snails from the limestone hills, steamed with lemongrass | 生活在石灰岩山上的螺，加香茅蒸 | 석회암 산에 사는 달팽이, 레몬그라스로 쪄요 | 石灰岩の山にすむ巻き貝、レモングラスで蒸す
nem-yen-mac | thịt lợn nạc trộn bì, gói lá cho lên men chua | lean pork and shredded skin, wrapped in leaves to ferment | 瘦猪肉拌猪皮丝，用叶子包着发酵 | 돼지고기와 껍질을 잎에 싸서 새콤하게 삭혀요 | 豚肉と皮の細切りを葉で包み、発酵させたもの
ngan | con giống ngao nhưng to hơn, nướng với mỡ hành | like a clam but bigger, grilled with scallion oil | 像蛤蜊但个头更大，配葱油烤 | 바지락보다 큰 조개, 파기름을 올려 구워요 | アサリに似た大きめの貝、ネギ油で焼く
sa-sung | con giun biển sống dưới cát, phơi khô rồi rang giòn | a sea worm from the sand, dried and roasted until crisp | 生活在沙里的海虫，晒干后炒脆 | 모래 속에 사는 갯지렁이를 말려 바삭하게 볶아요 | 砂の中にすむ海の虫を干して、カリッと炒る
bun-be-be | bề bề là con tôm tít, thịt ngọt | - | - | - | -
banh-ap-chao | bột nếp bọc thịt vịt, chiên phồng, ăn lúc trời lạnh | duck in sticky rice batter, deep-fried, a cold-weather snack | 糯米糊裹鸭肉炸至蓬松，天冷时吃 | 찹쌀 반죽에 오리고기를 넣어 튀긴 겨울 간식 | もち米の生地で鴨肉を包んで揚げた、寒い季節のおやつ
be-chao | thịt bê non chao nhanh qua dầu nóng, chấm tương | young beef flash-fried in hot oil, with soybean dip | 小牛肉在热油里快炸，蘸豆酱 | 어린 소고기를 뜨거운 기름에 살짝 튀겨 콩장에 찍어요 | 子牛肉を熱い油でさっと揚げ、大豆のたれで
cai-meo | rau cải người Mông trồng, hơi đắng, xào hoặc nhúng lẩu | slightly bitter greens grown by the Hmong, stir-fried or in hotpot | 苗族人种的芥菜，微苦，可炒可涮 | 몽족이 기르는 갓, 살짝 쌉쌀하고 볶거나 전골에 넣어요 | モン族が育てる少し苦い青菜、炒め物や鍋に
com-lam | gạo nếp nướng chín trong ống tre, chấm muối vừng | sticky rice cooked inside bamboo, with sesame salt | 糯米在竹筒里烤熟，蘸芝麻盐 | 찹쌀을 대나무통에 넣어 굽고 깨소금에 찍어요 | もち米を竹筒の中で焼き、ごま塩で食べる
ruou-can | rượu ủ trong ché, cả nhóm cùng hút bằng cần tre | brewed in a jar and shared through long bamboo straws | 酿在坛子里，大家用竹管一起喝 | 항아리에 담가 여럿이 대나무 빨대로 마셔요 | かめで仕込み、みんなで竹の管から飲む
tu-hai | loài trai biển có vòi dài, nướng mỡ hành | a sea clam with a long neck, grilled with scallion oil | 有长长水管的海贝，配葱油烤 | 긴 관이 달린 바다 조개, 파기름을 올려 구워요 | 長い水管のある海の貝、ネギ油で焼く
ca-song | chính là cá mú, người miền Bắc gọi là cá song | - | - | - | -
banh-da-cua | sợi bánh đa đỏ, gạch cua đồng, chả lá lốt | brown rice noodles, paddy crab and pork in lolot leaves | 红米粉配田蟹膏和蒌叶肉卷 | 붉은 쌀국수에 민물게와 라롯잎 고기말이 | 赤い米麺に田んぼのカニとロット葉の肉巻き
com-hen | cơm nguội trộn hến nhỏ, rau sống, ruốc, tóp mỡ | cool rice with baby clams, herbs, shrimp paste and pork crackling | 凉饭拌小蚬、生菜、虾酱和猪油渣 | 식은 밥에 재첩, 채소, 새우젓, 돼지비계튀김을 비벼요 | 冷やご飯にシジミ、香草、エビ味噌、揚げ脂を混ぜる
banh-khoai | bánh bột gạo chiên giòn nhân tôm thịt, chấm nước lèo | crisp rice pancake with shrimp and pork, and a rich peanut dip | 酥脆米饼夹虾肉，蘸浓香酱汁 | 새우와 돼지고기를 넣어 바삭하게 부쳐 진한 소스에 찍어요 | エビと豚肉入りのカリカリの米粉焼き、濃いたれで
me-xung | kẹo mạch nha dẻo, có đậu phộng, phủ kín vừng | chewy malt candy with peanuts, coated in sesame | 裹满芝麻的麦芽软糖，夹花生 | 땅콩을 넣고 깨를 입힌 쫀득한 엿 | ピーナツ入りで、ごまをまぶした水あめ菓子
goi-nam-o | cá tươi tái chanh, trộn thính, cuốn rau rừng | fresh fish cured in lime with roasted rice powder, rolled in wild leaves | 鲜鱼用青柠腌，拌炒米粉，卷野菜吃 | 라임에 절인 생선을 볶은 쌀가루에 버무려 산나물에 싸요 | ライムで締めた魚を炒り米粉で和え、山の葉で巻く
cao-lau | sợi mì dày và dai, ít nước, thịt xíu, rau Trà Quế | thick chewy noodles with little broth, pork and Tra Que herbs | 粗韧的面条，汤汁很少，配叉烧和茶桂香菜 | 굵고 쫄깃한 면에 국물은 조금, 돼지고기와 짜꿰 채소 | 太くこしのある麺に少しのたれ、豚肉とチャークエの香草
banh-vac | vỏ bột gạo mỏng trong, nhân tôm thịt, hấp chín | thin clear rice wrappers with shrimp and pork, steamed | 薄透米皮包虾肉，蒸熟 | 얇고 투명한 쌀피에 새우와 고기를 넣어 쪄요 | 薄く透ける米の皮でエビと肉を包んで蒸す
chao-canh | gọi là cháo nhưng là sợi bột, nấu với cá lóc, tôm | called porridge, but really thick noodles with snakehead fish and shrimp | 名字叫粥，其实是粗粉条，配黑鱼和虾 | 이름은 죽이지만 굵은 면에 가물치와 새우를 넣어요 | 名前は「粥」でも中身は太い麺、雷魚とエビ入り
khoai-deo | khoai lang luộc, thái lát, phơi nhiều nắng cho dẻo | boiled sweet potato, sliced and sun-dried until chewy | 煮熟的红薯切片，晒到软韧 | 삶은 고구마를 썰어 쫀득해질 때까지 말려요 | ゆでたサツマイモを薄切りにして天日で干す
ga-muoi-cheo | gà vườn nướng, chấm muối giã với ớt và lá thơm | free-range chicken with salt pounded with chilli and herbs | 走地鸡烤熟，蘸辣椒香草捣的盐 | 토종닭을 구워 고추와 허브를 빻은 소금에 찍어요 | 地鶏を焼き、唐辛子と香草をついた塩で
bun-ram | rạm là loài cua nhỏ ở đầm, giã lấy nước nấu | small lagoon crabs, pounded to make the broth | 用潟湖里的小蟹捣碎熬汤 | 석호에 사는 작은 게를 빻아 국물을 내요 | 潟湖の小さなカニをすりつぶしてだしにする
it-la-gai | bánh nếp màu đen nhờ lá gai, nhân đậu xanh hoặc dừa | black from ramie leaves, with mung bean or coconut filling | 加苎麻叶所以是黑色，绿豆或椰丝馅 | 모시잎을 넣어 까맣고 녹두나 코코넛 소가 들어가요 | 苧麻の葉で黒くなった餅、緑豆かココナツの餡
ram-tom-dat | bánh tráng cuốn tôm đất nhỏ, chiên giòn rụm | small shrimp rolled in rice paper and fried crisp | 米纸卷小虾，炸得酥脆 | 작은 새우를 라이스페이퍼에 말아 바삭하게 튀겨요 | 小エビをライスペーパーで巻き、カリッと揚げる
mat-ca-ngu | mắt cá ngừ lớn, hầm thuốc bắc trong thố nhỏ | a large tuna eye, simmered with herbs in a small clay pot | 大金枪鱼的眼睛，加药材在小盅里炖 | 큰 참치 눈을 작은 뚝배기에 약재와 함께 고아요 | 大きなマグロの目を、小さな土鍋で薬草と煮込む
bo-mot-nang | thịt bò ướp, phơi đúng một nắng, nướng lại khi ăn | marinated beef dried for one sunny day, then grilled | 牛肉腌好晒一个日头，吃时再烤 | 양념한 소고기를 하루 볕에 말렸다가 구워요 | 下味をつけた牛肉を一日だけ干し、食べる前に焼く
bun-sua | sứa nhỏ, trong và giòn, ăn cùng chả cá | small, clear, crunchy jellyfish with fish cake | 透明爽脆的小海蜇，配鱼饼 | 작고 투명한 해파리가 오독오독, 어묵과 함께 | 小さく透き通ったコリコリのクラゲと、さつま揚げ
banh-can | bột gạo đổ khuôn đất, nhân trứng, mực hoặc tôm | rice batter in clay moulds with egg, squid or shrimp | 米浆倒进陶模烤，加鸡蛋、鱿鱼或虾 | 쌀 반죽을 옹기 틀에 부어 달걀, 오징어, 새우를 넣어요 | 米の生地を土の型で焼き、卵やイカ、エビを入れる
lau-ga-la-e | lá é thơm mùi chanh, họ hàng với húng quế | la e is a lemony cousin of basil | é 叶带柠檬香，是罗勒的近亲 | 에잎은 레몬 향이 나는 바질의 한 종류예요 | ラーエーはレモンの香りがするバジルの仲間
bun-do | bún sợi to màu đỏ cam, riêu cua, trứng cút | thick red-orange noodles with crab and quail eggs | 橙红色粗米粉，配蟹膏和鹌鹑蛋 | 주황빛 굵은 면에 게살과 메추리알 | 赤みがかった太麺に、カニとウズラの卵
lau-tha | cá mai, rau, trứng, thịt xếp hình hoa rồi chan nước lẩu | fish, herbs, egg and pork laid out like a flower, then hot broth | 鱼、菜、蛋、肉摆成花形，再浇上热汤 | 생선, 채소, 달걀, 고기를 꽃처럼 담고 뜨거운 국물을 부어요 | 魚、野菜、卵、肉を花のように盛り、熱いだしをかける
goi-ca-mai | cá mai nhỏ và trong, tái chanh, cuốn bánh tráng | small clear fish cured in lime, rolled in rice paper | 透明的小鱼用青柠腌，卷米纸吃 | 작고 투명한 생선을 라임에 절여 라이스페이퍼에 싸요 | 小さな透き通った魚をライムで締め、ライスペーパーで巻く
mi-quang-pt | nhiều nước hơn mì Quảng miền Trung, hay nấu với vịt | more broth than the central version, often with duck | 汤汁比中部的广南面多，常配鸭肉 | 중부식 미꽝보다 국물이 많고 오리고기를 자주 넣어요 | 中部のミークアンより汁が多く、鴨肉がよく入る
rang-muc | phần thịt quanh miệng con mực, dai và giòn | the chewy bite around the squid's mouth | 鱿鱼嘴周围的肉，脆韧有嚼劲 | 오징어 입 둘레 살로, 쫄깃하고 오독해요 | イカの口のまわりの身、コリコリした歯ごたえ
pha-lau | lòng bò hoặc heo nấu nước dừa, chấm bánh mì | beef or pork offal in coconut water, with bread to dip | 牛或猪内脏用椰汁卤，配面包蘸着吃 | 소나 돼지 내장을 코코넛 물에 졸여 빵을 찍어 먹어요 | 牛か豚の内臓をココナツの汁で煮て、パンをつけて食べる
banh-khot | bánh bột gạo nhỏ chiên trong khuôn, trên có con tôm | bite-size rice cakes fried in moulds, topped with a shrimp | 小模子里煎的米饼，上面放一只虾 | 작은 틀에 부친 쌀전에 새우를 올려요 | 小さな型で焼いた米粉の生地に、エビをのせる
banh-cong | bột gạo, đậu xanh, tôm, đổ khuôn rồi chiên ngập dầu | rice batter, mung bean and shrimp, deep-fried in a mould | 米浆、绿豆和虾倒进模子里油炸 | 쌀 반죽, 녹두, 새우를 틀에 담아 튀겨요 | 米の生地、緑豆、エビを型に入れて揚げる
vit-chao | chao là đậu phụ lên men, nấu với vịt cho béo | - | - | - | -
lau-mam | nước lẩu nấu từ mắm cá, nhúng cá, tôm, nhiều loại rau | broth made from fermented fish, with seafood and many greens | 用发酵鱼酱熬汤底，涮鱼虾和各种蔬菜 | 삭힌 생선으로 낸 국물에 해산물과 여러 채소를 넣어요 | 発酵魚でとっただしに、魚介といろいろな野菜を入れる
bun-mam | nước lèo nấu từ mắm cá, thêm tôm, cá, heo quay | broth from fermented fish, with shrimp, fish and roast pork | 用发酵鱼酱熬汤，加虾、鱼和烧肉 | 삭힌 생선 국물에 새우, 생선, 구운 돼지고기를 넣어요 | 発酵魚のスープに、エビ、魚、焼き豚を入れる
canh-vit | bột gạo cắt tay thành sợi, nấu nước cốt dừa với vịt | rice dough cut by hand, cooked with duck and coconut milk | 米团手切成条，和鸭肉、椰浆同煮 | 쌀 반죽을 손으로 썰어 오리고기와 코코넛밀크에 끓여요 | 米の生地を手で切り、鴨とココナツミルクで煮る
bun-ken | nước dùng cá nấu với cốt dừa và bột cà ri | broth of fish, coconut milk and curry powder | 鱼肉、椰浆和咖喱粉熬的汤 | 생선에 코코넛밀크와 카레 가루를 넣은 국물 | 魚にココナツミルクとカレー粉を合わせたスープ
tung-lo-mo | lạp xưởng bò của người Chăm, vị chua nhẹ | beef sausage made by the Cham, slightly sour | 占族人做的牛肉香肠，微酸 | 참족이 만드는 소고기 소시지, 살짝 새콤해요 | チャム族の牛肉ソーセージ、ほのかな酸味
la-chuc | lá chúc giống lá chanh, thơm gắt, mọc vùng Bảy Núi | - | - | - | -
ca-linh | cá nhỏ theo mùa nước nổi về, nấu canh chua với bông vàng | small flood-season fish in sour soup with yellow flowers | 随汛期而来的小鱼，与黄色田菁花煮酸汤 | 물이 불어나는 철에 오는 작은 생선을 노란 꽃과 새콤하게 끓여요 | 増水期にやってくる小魚を、黄色い花と酸っぱいスープに
tam-bi | sợi bột gạo to, trộn bì heo, chan nước cốt dừa | thick rice noodles, shredded pork skin, coconut milk | 粗米条拌猪皮丝，浇椰浆 | 굵은 쌀면에 돼지껍질채를 얹고 코코넛밀크를 부어요 | 太い米麺に豚皮の細切り、ココナツミルクをかける
tam-cay | sợi bột gạo to, chan cà ri cay, ăn với xíu mại | thick rice noodles in spicy curry with meatballs | 粗米条浇辣咖喱，配肉丸 | 굵은 쌀면에 매운 카레를 붓고 미트볼을 곁들여요 | 太い米麺に辛いカレーをかけ、肉団子と食べる
tam-ngan-dua | sợi bột gạo to, bì, xíu mại, chan nước cốt dừa | thick rice noodles, shredded pork, meatballs, coconut milk | 粗米条配猪皮丝和肉丸，浇椰浆 | 굵은 쌀면에 돼지껍질채와 미트볼, 코코넛밀크 | 太い米麺に豚皮、肉団子、ココナツミルク
vop | giống nghêu, vỏ dày, sống dưới bùn rừng đước | thick-shelled clam from the mud of mangrove forests | 像蛤蜊，壳厚，生活在红树林的泥里 | 맹그로브 숲 진흙에 사는 껍데기 두꺼운 조개 | マングローブの泥にすむ、殻の厚い貝
ba-khia | cua nhỏ rừng ngập mặn, muối rồi trộn tỏi ớt, ăn với cơm | small mangrove crab, salted and mixed with garlic and chilli, for rice | 红树林里的小蟹，腌后拌蒜辣，下饭 | 맹그로브 숲의 작은 게를 절여 마늘, 고추에 버무린 밥반찬 | マングローブの小ガニを塩漬けにし、にんにくと唐辛子で和える
ca-xiu | vỏ xanh, có cuống dài như cọng giá, xào hoặc muối | green shell with a long stalk, stir-fried or pickled | 绿壳带长柄，炒或腌 | 초록 껍데기에 긴 자루가 달렸고, 볶거나 절여 먹어요 | 緑の殻に長い柄、炒めるか塩漬けに
banh-pia | vỏ nhiều lớp mỏng, nhân đậu xanh, sầu riêng, trứng muối | thin flaky layers, often with a salted egg yolk inside | 层层酥皮，里面常有咸蛋黄 | 얇은 겹겹의 피 속에 소금에 절인 노른자가 자주 들어가요 | 薄い層の皮、中に塩漬け卵の黄身が入ることも多い
bun-goi-da | bún tôm thịt, nước dùng me chua ngọt, thêm tương | shrimp and pork in a sweet and sour broth | 虾和猪肉，汤底酸甜 | 새우와 돼지고기에 새콤달콤한 국물 | エビと豚肉、甘酸っぱいスープ
bun-quay | bún ép tại chỗ, chả tôm cá, tự quậy nước chấm | noodles pressed to order; you stir your own dip | 现压米粉，蘸料自己搅 | 바로 뽑은 면에 소스는 직접 저어 만들어요 | その場で押し出す麺、たれは自分で混ぜる
nhum | nhum là con cầu gai, nướng ăn phần trứng vàng | the golden roe, grilled in the shell | 吃壳里金黄的海胆黄 | 껍데기째 구워 노란 알을 먹어요 | 殻ごと焼いて黄色い身を食べる
chao-nhum | nhum là con cầu gai, trứng vàng, nấu cháo rất ngọt | - | - | - | -
ca-trich | cá trích tươi thái lát, trộn dừa nạo, cuốn bánh tráng | sliced raw herring with grated coconut, rolled in rice paper | 生鲱鱼片拌椰丝，卷米纸 | 청어회에 코코넛채를 버무려 라이스페이퍼에 싸요 | 生ニシンに削ったココナツ、ライスペーパーで巻く
oc-vu-nang | ốc vỏ hình chóp, bám trên ghềnh đá, nướng hoặc hấp | cone-shaped shells from the sea rocks, grilled or steamed | 锥形壳，贴在礁石上，烤或蒸 | 원뿔 모양 껍데기로 갯바위에 붙어 살고, 굽거나 쪄요 | 円すい形の殻で磯の岩につく貝、焼くか蒸す
mam-hau | ruột hàu đá ủ với muối, ớt và rượu trắng | rock oysters cured with salt, chilli and rice spirit | 岩牡蛎用盐、辣椒和白酒腌制 | 바위굴을 소금, 고추, 술에 삭혀요 | 岩牡蠣を塩、唐辛子、米の酒で漬ける
mut-hat-bang | nhân của quả bàng, rang với đường hoặc muối | kernels of the sea almond, roasted with sugar or salt | 榄仁树的果仁，加糖或盐炒 | 바다아몬드 열매의 속씨를 설탕이나 소금에 볶아요 | モモタマナの種の中身を、砂糖か塩で炒る
cua-mat-trang | mai có đốm tròn như mặt trăng, luộc hoặc hấp | round moon-like spots on the shell, boiled or steamed | 蟹壳上有月亮般的圆斑，水煮或清蒸 | 등딱지에 달 같은 둥근 무늬, 삶거나 쪄요 | 甲羅に月のような丸い模様、ゆでるか蒸す
cua-hd | cua biển vỏ đỏ cam, thịt nhiều và chắc, thường hấp | orange-red shell, firm sweet meat, usually steamed | 橙红色的壳，肉多紧实，多清蒸 | 주황빛 껍데기에 살이 꽉 차고, 주로 쪄 먹어요 | 赤橙色の殻、身が詰まっていて、たいてい蒸す
cua-det | cua biển mai dẹp, sống quanh ghềnh đá, thường hấp | flat-shelled crab from the sea rocks, usually steamed | 壳扁，生活在礁石间，多清蒸 | 납작한 껍데기로 갯바위에 살고, 주로 쪄 먹어요 | 殻の平たい磯のカニ、たいてい蒸す
goi-toi | cây tỏi non chần qua, trộn đậu phộng, chua ngọt | young garlic shoots, blanched, sweet and sour with peanuts | 嫩蒜苗焯水，拌花生，酸甜口 | 어린 마늘대를 데쳐 땅콩과 새콤달콤하게 무쳐요 | 若いにんにくの茎をゆで、ピーナツと甘酸っぱく和える
phoi-suong | bánh tráng nướng, phơi sương cho dẻo, cuốn thịt và rau rừng | toasted, softened in the night dew, for rolling pork and herbs | 烤过再让夜露打软，卷猪肉和野菜 | 구운 뒤 밤이슬에 부드럽게 해 고기와 산나물을 싸요 | 焼いてから夜露でやわらかくし、豚肉と山の葉を巻く
nem-buoi | món chay làm từ vỏ bưởi, vị chua ngọt | vegetarian, made from pomelo peel, sweet and sour | 用柚子皮做的素食，酸甜口 | 포멜로 껍질로 만든 채식, 새콤달콤해요 | ザボンの皮で作る精進料理、甘酸っぱい
com-vong | lúa nếp non rang, giã dẹp, gói lá sen | young sticky rice, roasted, pounded and wrapped in lotus leaf | 嫩糯米炒过捣扁，用荷叶包 | 덜 익은 찹쌀을 볶아 찧고 연잎에 싸요 | 若いもち米を炒ってつき、蓮の葉で包む
bun-thang | gà xé, trứng và giò thái chỉ, nước dùng trong | shredded chicken, egg and pork roll in clear broth | 鸡丝、蛋丝、扎肉丝，清汤 | 닭고기, 달걀, 햄을 가늘게 썰어 맑은 국물에 | 鶏、卵、ハムの細切りに澄んだスープ
`.trim().split("\n").forEach((line) => { const [id, ...about] = line.split(" | "); MON.get(id).about = about.map((x) => (x === "-" ? "" : x)); });

/* Món chỉ có theo mùa: từ tháng nào đến tháng nào */
Object.entries({
  "com-vong": [8, 10], "oc-nui": [4, 8], "xoi-tram": [8, 10], "hat-de": [9, 10], "banh-ap-chao": [11, 2], "man-hau": [4, 6], "com-tu-le": [9, 10],
  "bo-dak-lak": [5, 9], "long-khanh": [5, 8], "xeo-oc-gao": [6, 8], "quyt-hong": [12, 2], "ca-linh": [8, 11],
}).forEach(([id, months]) => { MON.get(id).months = months; });
const EN_MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
/** Mùa của món theo từng ngôn ngữ, ví dụ "tháng 8–10"; món có quanh năm thì trả về chuỗi rỗng. */
export function seasonOf(dish, lang) {
  if (!dish.months) return "";
  const [a, b] = dish.months;
  return { en: `${EN_MONTHS[a - 1]}–${EN_MONTHS[b - 1]}`, zh: `${a}月–${b}月`, ko: `${a}~${b}월`, ja: `${a}〜${b}月` }[lang] || `tháng ${a}–${b}`;
}

/* Mỗi vùng: món ăn sáng / đặc sản nên thử hoặc mua về */
const VUNG = {
  "ha-noi": ["pho xoi-xeo banh-cuon-tt bun-rieu", "bun-cha bun-thang bun-dau cha-ca ca-phe-trung com-vong"],
  "ha-giang": ["banh-cuon-trung pho-chua xoi-ngu-sac", "men-men trau-gac-bep mat-ong-bac-ha che-shan thang-co"],
  "sa-pa": ["con-sui banh-cuon xoi-ngu-sac", "thang-co ca-hoi ca-tam rau-su-su trau-gac-bep ruou-tao-meo"],
  "ninh-binh": ["mien-luon bun-moc pho", "de-nui com-chay oc-nui nem-yen-mac ruou-kim-son"],
  "ha-long": ["banh-cuon-cha-muc bun-be-be xoi-cha-muc", "cha-muc ngan sa-sung sua-chua-tc"],
  "cao-bang": ["banh-cuon-canh pho-chua xoi-tram", "lap-xuong hat-de mien-dong banh-ap-chao vit-quay"],
  "moc-chau": ["xoi-nep-nuong pho bun-ca", "be-chao ca-suoi cai-meo ca-hoi sua-chua man-hau"],
  "mai-chau": ["xoi-ngu-sac pho chao-ga", "com-lam ga-doi ca-suoi trau-gac-bep mang-dang ruou-can"],
  "cat-ba": ["bun-tom banh-da-cua bun-ca", "tu-hai ca-song ghe mam-cat-hai"],
  "hue": ["bun-bo-hue com-hen banh-canh-cua", "banh-khoai che-hue nem-lui me-xung banh-beo"],
  "da-nang": ["mi-quang bun-cha-ca banh-mi", "cuon-heo goi-nam-o banh-xeo cha-bo kho-me"],
  "hoi-an": ["banh-mi mi-quang cao-lau", "banh-vac hen-xao che-bap com-ga uot-thit-nuong"],
  "phong-nha": ["chao-canh bot-loc banh-beo", "ga-muoi-cheo ca-tram luon-om xeo-qb khoai-deo"],
  "quy-nhon": ["bun-cha-ca hoi-long-heo bun-ram", "tom-nhay ram-tom-dat nem-cho-huyen it-la-gai bau-da"],
  "phu-yen": ["banh-canh-he hoi-long-heo bun-ca", "com-ga-py bo-mot-nang so-huyet mat-ca-ngu"],
  "nha-trang": ["bun-sua banh-can bun-ca", "banh-canh-cha-ca tom-hum yen-sao nem-ninh-hoa"],
  "da-lat": ["mi-xiu-mai banh-can mi-quang", "lau-ga-la-e uot-long-ga trang-nuong sua-dau atiso dau-tay"],
  "buon-ma-thuot": ["uot-thit-nuong bun-rieu-cua banh-canh-ca-loc", "ga-com-lam bun-do ca-lang ca-phe-bmt ruou-can bo-dak-lak"],
  "phan-thiet": ["banh-canh-cha-ca hoi-long-heo banh-can", "lau-tha goi-ca-mai muc-mot-nang thanh-long mam-phan-thiet"],
  "mui-ne": ["banh-canh-cha-ca banh-can mi-quang-pt", "lau-tha goi-ca-mai rang-muc muc-mot-nang thanh-long mam-phan-thiet"],
  "tp-ho-chi-minh": ["com-tam hu-tieu banh-mi", "ca-phe-sua-da goi-cuon pha-lau che oc"],
  "vung-tau": ["banh-khot hu-tieu-muc banh-canh-ghe", "lau-ca-duoi hau-long-son goi-ca-mai bong-lan"],
  "can-tho": ["hu-tieu com-tam bun-mam", "vit-chao banh-cong tet-la-cam nem-cai-rang lau-mam"],
  "ben-tre": ["hu-tieu com-tam banh-mi", "canh-vit loc-nuong-trui xeo-oc-gao keo-dua my-long son-doc"],
  "chau-doc": ["bun-ca bun-ken com-tam", "mam-chau-doc bo-thot-not duong-thot-not la-chuc lau-mam tung-lo-mo"],
  "sa-dec": ["hu-tieu-sd com-tam banh-mi", "tam-bi ca-linh nem-lai-vung quyt-hong phong-tom"],
  "ca-mau": ["bun-nuoc-leo tam-cay hu-tieu com-tam", "cua-ca-mau vop ba-khia tom-kho mat-ong-tram"],
  "ha-tien": ["hu-tieu-hap xoi-ha-tien bun-ken", "ca-trich ghe ca-xiu canh-ghe"],
  "soc-trang-bac-lieu": ["bun-nuoc-leo tam-ngan-dua bo-cay", "bun-goi-da banh-cong banh-pia lap-vung-thom nhan-bac-lieu"],
  "phu-quoc": ["bun-quay bun-ken banh-canh-cha-ca", "ruou-sim ca-trich nhum tieu-phu-quoc mam-phu-quoc ghe-ham-ninh"],
  "con-dao": ["bun-rieu-cua chao-hau banh-mi", "oc-vu-nang cua-mat-trang ca-mu mam-hau mut-hat-bang"],
  "tay-ninh": ["canh-trang-bang hu-tieu-chay com-tam", "bo-to phoi-suong nem-buoi muoi-tom mang-cau"],
  "dong-nai": ["hu-tieu com-tam banh-mi", "ga-buoi ca-lang goi-bien-hoa buoi long-khanh"],
  "mu-cang-chai": ["xoi-tu-le pho", "ca-suoi ga-den trau-gac-bep com-tu-le ruou-tao-meo"],
  "ly-son": ["chao-nhum bun-ca banh-mi", "cua-hd goi-toi goi-rong-bien cua-det toi-ly-son"],
  // Nơi ngủ dọc đường có món sáng khác với trung tâm vùng; ở homestay thì chủ nhà nấu
  "bac-lieu": ["bo-cay tam-ngan-dua"],
  "du-gia": ["xoi mi-trung banh-chuoi"], "hoang-su-phi": ["xoi mi-trung banh-chuoi"], "pu-luong": ["xoi mi-trung banh-chuoi"],
  "ban-gioc": ["xoi mi-trung banh-chuoi"], "nam-cat-tien": ["mi-trung banh-mi hu-tieu"],
};
const MANG_THEO = "banh-mi xoi trai-cay";
/* Quà mang về: không xếp vào bữa ăn, gom ở khung "Mua về làm quà" bên cạnh lịch */
const QUA = new Set(`com-vong mat-ong-bac-ha che-shan ruou-tao-meo nem-yen-mac ruou-kim-son hat-de mien-dong man-hau mam-cat-hai me-xung kho-me cha-bo
khoai-deo nem-cho-huyen it-la-gai bau-da yen-sao atiso dau-tay ca-phe-bmt bo-dak-lak thanh-long mam-phan-thiet bong-lan tet-la-cam keo-dua my-long son-doc
mam-chau-doc bo-thot-not duong-thot-not nem-lai-vung quyt-hong phong-tom mat-ong-tram tom-kho ba-khia lap-vung-thom banh-pia nhan-bac-lieu ruou-sim
tieu-phu-quoc mam-phu-quoc mam-hau mut-hat-bang muoi-tom mang-cau buoi long-khanh com-tu-le toi-ly-son`.split(/\s+/).map((id) => MON.get(id)));
/* Đồ uống, món vặt: thử thêm thì được, không thay được một bữa */
const VAT = new Set("ca-phe-trung sua-chua-tc sua-chua ruou-can che-hue che-bap sua-dau ca-phe-sua-da che phoi-suong nem-buoi".split(" ").map((id) => MON.get(id)));

const list = (ids) => ids.split(" ").map((id) => MON.get(id));
/* Tên ngắn để nhận ra món đã có sẵn trong câu, ví dụ "Dê tái chanh" cũng là thịt dê */
Object.entries({ "de-nui": "dê ", "cha-muc": "chả mực", "cua-ca-mau": "cua ", "ca-trich": "cá trích", "ga-com-lam": "gà nướng", "ga-muoi-cheo": "gà nướng", "ca-phe-bmt": "cà phê", "nhum": "nhum", "nem-cai-rang": "nem nướng", "nem-ninh-hoa": "nem nướng" })
  .forEach(([id, key]) => { MON.get(id).key = key; });
const said = (text, dish) => text.includes(dish.key || dish[0].toLowerCase());

/**
 * Gợi ý cho từng bữa của cả lịch. Trả về Map: dòng bữa ăn → { kind: am (gợi ý món) | more (thử thêm) | bring (mang theo), dishes: [tên năm thứ tiếng], fresh: [món cần kèm câu tả] }.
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
      const turn = all.slice(0, 3).map((_, k) => all[(n * 2 + k) % all.length]).sort((a, b) => said(written, a) - said(written, b));
      tips.set(e, { kind: "am", dishes: turn.slice(0, 2) });
      return;
    }
    if (e.inside && e.kind === "meal") { tips.set(e, { kind: "bring", dishes: list(MANG_THEO) }); return; }
    if (what === "pm" || (e.kind === "eat" && /tàu|thuyền|tour|bè|trên đảo/i.test(e.x.eat[0]))) return;
    const r = e.kind === "eat" ? e.x.r || region : what === "eve" ? nightRegion(rows.night) : region;
    if (!wait.has(r)) wait.set(r, []);
    wait.get(r).push(e);
  }));
  // Món thử thêm: mỗi món chỉ nhắc một lần trong cả lịch, hết món thì bữa đó thôi không nhắc nữa.
  // Bữa chưa có món nào chọn sẵn được xếp trước và luôn có gợi ý.
  const early = [...tips.values()].flatMap((tip) => tip.dishes.map((d) => d[0].toLowerCase())).join(" | ");
  const used = new Set(); // hai vùng gần nhau có thể chung món
  wait.forEach((meals, r) => {
    const all = list(VUNG[r][1]).filter((d) => !QUA.has(d));
    const left = all.filter((d) => !said(written, d) && !said(early, d) && !used.has(d));
    const take = (e, pick) => {
      if (!pick) return;
      left.splice(left.indexOf(pick), 1);
      used.add(pick);
      if (tips.get(e)) tips.get(e).dishes.push(pick);
      else tips.set(e, { kind: e.kind === "eat" ? "more" : "am", dishes: [pick] });
    };
    const bare = meals.filter((e) => e.kind === "meal"), rest = meals.filter((e) => e.kind === "eat");
    bare.forEach((e) => take(e, left.find((d) => !VAT.has(d))));
    rest.forEach((e) => take(e, left[0]));
    [...bare, ...rest].forEach((e) => { if (tips.get(e)) take(e, left[0]); });
    // Hết món mới thì bữa còn trống nhắc lại món của vùng, tránh món đã có trong ngày
    bare.filter((e) => !tips.get(e)).forEach((e) => {
      const rows = clocks.find((day) => day.includes(e));
      const today = rows.flatMap((x) => [x.kind === "eat" ? x.x.eat[0].toLowerCase() : "", ...(tips.get(x)?.dishes || []).map((d) => d[0].toLowerCase())]).join(" | ");
      const meal = [...all, ...list(VUNG[r][0])].filter((d) => !VAT.has(d));
      const offered = [...tips.values()].flatMap((tip) => tip.dishes);
      const pool = [meal.filter((d) => !said(today, d) && !offered.includes(d)), meal.filter((d) => !said(today, d)), meal].find((x) => x.length);
      tips.set(e, { kind: "am", dishes: pool.slice(0, 2) });
    });
  });
  // Câu tả chỉ hiện ở lần đầu món đó được gợi ý
  const told = new Set();
  clocks.flat().forEach((e) => {
    const tip = tips.get(e);
    if (!tip) return;
    tip.fresh = tip.dishes.filter((d) => d.about && !told.has(d));
    tip.fresh.forEach((d) => told.add(d));
  });
  return tips;
}

/** Quà nên mua ở một vùng. */
export const giftsOf = (regionId) => list(VUNG[regionId][1]).filter((d) => QUA.has(d));

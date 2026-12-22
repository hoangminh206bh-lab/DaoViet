import type { Lang } from "./store";
// Mỗi dòng: tiếng Việt | English | 简体中文 | 한국어 | 日本語. Khóa thiếu sẽ hiển thị tiếng Việt (xem scripts/check-i18n.mjs).
const RAW = `
Khám phá|Explore|探索|탐색|探す
Vùng đất|Regions|地区|지역|エリア
Gợi ý|For you|推荐|추천|おすすめ
Bản đồ|Map|地图|지도|地図
Lịch trình|Itinerary|行程|일정|旅程
Yêu thích|Favorites|收藏|즐겨찾기|お気に入り
Danh sách đã chọn|Trip shortlist|已选清单|선택 목록|選択リスト
Đã chọn|Selected|已选|선택됨|選択済み
Thêm|More|更多|더보기|もっと
Ngôn ngữ|Language|语言|언어|言語
Tìm kiếm|Search|搜索|검색|検索
Tìm vùng đất, địa danh, hoặc “săn mây”, “đi cùng người yêu”…|Search regions, places, or “cloud hunting”, “with my partner”…|搜索地区、景点，或“追云”“和爱人同行”…|지역, 명소 또는 “구름 사냥”, “연인과 함께”…|エリア・名所、または「雲海」「恋人と」で検索…
Địa danh|Places|景点|명소|名所
Bộ sưu tập trải nghiệm|Experience collections|体验合集|체험 컬렉션|体験コレクション
Xem tất cả|See all|查看全部|모두 보기|すべて見る
Đi chậm, nhìn kỹ.|Travel slowly, look closely.|慢慢走，细细看。|천천히 걷고, 자세히 보세요.|ゆっくり歩き、じっくり見る。
Khám phá vùng đất|Explore the regions|探索各地区|지역 둘러보기|エリアを探す
Hôm nay đi đâu?|Where today?|今天去哪儿？|오늘 어디 갈까?|今日はどこへ？
Một cẩm nang Việt Nam bằng ảnh thật: chọn một vùng đất, đi từng chặng trên màn hình, rồi chuẩn bị chuyến đi của riêng bạn.|A Vietnam guide in real photographs: pick a region, travel it stage by stage on screen, then prepare your own trip.|用真实照片写成的越南指南：选一个地区，在屏幕上一站一站走过，再准备你自己的旅程。|실제 사진으로 만든 베트남 가이드: 지역을 고르고, 화면에서 한 구간씩 둘러본 뒤 나만의 여행을 준비하세요.|実際の写真で巡るベトナムガイド。エリアを選び、画面上で一歩ずつ旅して、あなただけの旅を準備しましょう。
Các vùng đất nổi bật|Featured regions|精选地区|추천 지역|注目のエリア
Đang xem|Now showing|正在浏览|보는 중|表示中
Vùng trước|Previous region|上一个地区|이전 지역|前のエリア
Vùng sau|Next region|下一个地区|다음 지역|次のエリア
Tạm dừng chuyển cảnh|Pause slideshow|暂停切换|전환 일시정지|切り替えを停止
Tự động chuyển cảnh|Auto-advance|自动切换|자동 전환|自動切り替え
Việt Nam theo từng miền|Vietnam by region|按区域看越南|지역별 베트남|地域で見るベトナム
Chọn một vùng đất để bắt đầu|Choose a region to begin|选择一个地区开始|시작할 지역을 고르세요|エリアを選んで始めましょう
Xem tất cả vùng đất|All regions|全部地区|모든 지역|すべてのエリア
Miền Bắc|Northern Vietnam|北部|북부|北部
Miền Trung và Tây Nguyên|Central Vietnam & Highlands|中部与西原|중부와 중부 고원|中部・高原地帯
Miền Nam và biển đảo|Southern Vietnam & islands|南部与海岛|남부와 섬|南部・島々
Địa danh tiêu biểu|Signature places|代表景点|대표 명소|代表的な名所
Sáu nơi để bắt đầu làm quen|Six places to get acquainted|认识越南的六个起点|처음 만나는 여섯 곳|はじめの六つの場所
Đi đâu theo sở thích|Go by interest|按兴趣出发|취향별 여행지|好みで選ぶ
Bạn muốn một chuyến đi như thế nào?|What kind of trip do you want?|你想要怎样的旅行？|어떤 여행을 원하세요?|どんな旅にしたいですか？
Nhận gợi ý cá nhân hóa|Get personalised picks|获取个性化推荐|맞춤 추천 받기|おすすめを受け取る
Đưa tôi đến một nơi bất ngờ|Take me somewhere unexpected|带我去个意外之地|뜻밖의 장소로 데려가 주세요|思いがけない場所へ
Gợi ý theo mùa|Seasonal picks|当季推荐|계절 추천|季節のおすすめ
Tháng {m}: nên nghĩ đến đâu?|Month {m}: where to think of?|{m}月：去哪里好？|{m}월: 어디를 떠올릴까?|{m}月：どこがおすすめ？
Xem cả năm|See the whole year|查看全年|연간 보기|一年を見る
Những chuyến đi ngắn|Short trips|短途旅行|짧은 여행|ショートトリップ
Cuối tuần này, đi một nơi gần|This weekend, somewhere close|这个周末，去个近处|이번 주말, 가까운 곳으로|今週末は近場へ
Nửa ngày|Half a day|半天|반나절|半日
Một ngày|One day|一天|하루|1日
Hai ngày một đêm|Two days, one night|两天一夜|1박 2일|1泊2日
Xem gợi ý|See ideas|查看建议|추천 보기|提案を見る
Xem các chuyến đi ngắn|See short trips|查看短途行程|짧은 여행 보기|ショートトリップを見る
Những góc ít người biết|Lesser-known corners|鲜为人知的角落|덜 알려진 곳|知られざる場所
Đi xa khỏi tuyến quen|Away from the usual routes|远离常规路线|익숙한 길에서 벗어나|定番ルートの外へ
Tiếp tục khám phá|Keep exploring|继续探索|계속 탐색하기|探索を続ける
Nơi bạn vừa xem|Places you just viewed|你刚看过的地方|방금 본 장소|最近見た場所
Có vài nơi đã thích? Hãy biến chúng thành chuyến đi.|Found a few favourites? Turn them into a trip.|有喜欢的地方了吗？把它们变成一次旅行。|마음에 든 곳이 있나요? 여행으로 만들어 보세요.|気に入った場所は旅にしましょう。
Bắt đầu lập kế hoạch|Start planning|开始规划|계획 시작하기|計画を始める
Xem danh sách đã chọn|View shortlist|查看已选清单|선택 목록 보기|選択リストを見る
Việt Nam, từng vùng một|Vietnam, region by region|越南，一个地区一个地区|지역별로 만나는 베트남|地域ごとのベトナム
Cả nước|Nationwide|全国|전국|全国
Miền|Area|区域|권역|エリア
Tất cả|All|全部|전체|すべて
Giới thiệu|Introduction|简介|소개|紹介
Điều gì khiến nơi này đáng khám phá|Why explore this place|为何值得探索|이곳이 특별한 이유|ここを訪れる理由
Thời gian phù hợp|Best time to visit|适宜时间|방문하기 좋은 때|おすすめの時期
Thời lượng gợi ý|Suggested duration|建议时长|추천 기간|おすすめの日数
Cách di chuyển|Getting around|交通方式|이동 방법|アクセス
Ẩm thực và đời sống|Food & local life|美食与生活|음식과 생활|食と暮らし
Mức chi tham khảo|Indicative spending|参考花费|예상 비용|費用の目安
Lưu ý hữu ích|Useful notes|实用提示|유용한 팁|役立つ注意点
Địa danh nổi bật|Highlights|亮点景点|대표 명소|ハイライト
Bắt đầu từ những nơi này|Start with these|从这些地方开始|여기서 시작하세요|ここから始めよう
Danh sách đầy đủ|Full list|完整列表|전체 목록|全リスト
Xem thêm|Show more|查看更多|더 보기|もっと見る
Vị trí các địa danh|Where the places are|景点位置|명소 위치|名所の位置
Lịch trình gợi ý|Suggested itinerary|推荐行程|추천 일정|おすすめ旅程
Hai ngày ở {r}|Two days in {r}|{r}两日|{r}에서 이틀|{r}で2日間
Ngày {d}|Day {d}|第{d}天|{d}일차|{d}日目
Đưa vào bộ lập lịch|Send to the planner|加入行程规划|일정 플래너로 보내기|プランナーに追加
Đi kết hợp|Combine with|可组合前往|함께 가기|組み合わせて行く
Bắt đầu hành trình hình ảnh|Begin the photo journey|开始图片之旅|사진 여행 시작|フォトジャーニーを始める
Xem trên bản đồ|View on map|在地图上查看|지도에서 보기|地図で見る
{n} địa danh ở {r}|{n} places in {r}|{r}共有{n}个景点|{r}의 명소 {n}곳|{r}の名所 {n}件
Khám phá|Explore|探索|탐색|探す
Tìm nơi phù hợp với bạn|Find what suits you|找到适合你的地方|나에게 맞는 곳 찾기|あなたに合う場所を探す
Bộ lọc|Filters|筛选|필터|フィルター
Từ khóa|Keyword|关键词|키워드|キーワード
Vùng đất khớp:|Matching regions:|匹配的地区：|일치하는 지역:|一致するエリア：
Loại trải nghiệm|Experience type|体验类型|체험 유형|体験の種類
Đi cùng|Travelling with|同行者|동행|同行者
Tháng đi|Month|出行月份|여행 월|旅行月
Bất kỳ|Any|不限|상관없음|指定なし
Thời lượng tại điểm|Time at the place|停留时长|머무는 시간|滞在時間
Nửa ngày trở xuống|Half a day or less|半天以内|반나절 이하|半日以内
Trong một ngày|Within a day|一天内|하루 이내|1日以内
Nhiều ngày|Several days|多日|여러 날|複数日
Ngân sách vùng|Regional budget|地区预算|지역 예산|地域の予算
Tối đa|Up to|最多|최대|最大
Mức đi bộ|Walking level|步行强度|도보 수준|歩く量
Chỉ đi bộ nhẹ|Light walking only|仅轻松步行|가벼운 도보만|軽い散策のみ
Tối đa vừa phải|Up to moderate|至多适中|보통까지|中程度まで
Có ảnh thật|With real photo|有实景照片|실제 사진 있음|実写真あり
Về đêm|At night|夜间|야간|夜
Đặt lại bộ lọc|Reset filters|重置筛选|필터 초기화|フィルターをリセット
{n} địa danh|{n} places|{n}个景点|명소 {n}곳|{n}件の名所
Danh sách|List|列表|목록|リスト
Bạn đã xem|Seen|已浏览|본 장소|閲覧済み
Chưa có địa danh khớp tất cả điều kiện|No place matches every condition|没有符合全部条件的景点|모든 조건에 맞는 명소가 없습니다|すべての条件に合う名所はありません
Thử bỏ bớt một vài bộ lọc, hoặc đặt lại để xem toàn bộ.|Try removing a few filters, or reset to see everything.|试着去掉几个筛选条件，或重置查看全部。|필터를 일부 해제하거나 초기화해 보세요.|フィルターを減らすか、リセットしてください。
Thiên nhiên và cảnh quan|Nature & landscapes|自然与风光|자연과 풍경|自然と景観
Chụp ảnh và ánh sáng đẹp|Photography & beautiful light|摄影与好光线|사진과 아름다운 빛|写真と美しい光
Yên tĩnh và đi chậm|Quiet & slow travel|宁静与慢游|고요함과 느린 여행|静けさとスローな旅
Phiêu lưu và cung đường|Adventure & scenic roads|探险与公路|모험과 드라이브 코스|冒険とルート
Văn hóa và di sản|Culture & heritage|文化与遗产|문화와 유산|文化と遺産
Ẩm thực và đời sống|Food & local life|美食与生活|음식과 생활|食と暮らし
Vui chơi và giải trí|Fun & entertainment|娱乐休闲|놀이와 오락|遊びとエンタメ
Nghỉ dưỡng|Relaxation|度假休闲|휴양|リゾート
Biển đảo|Sea & islands|海滨与海岛|바다와 섬|海と島
Hoạt động về đêm|Nightlife|夜间活动|야간 활동|ナイトライフ
Trải nghiệm địa phương|Local experiences|在地体验|현지 체험|ローカル体験
Khám phá kiến trúc|Architecture|建筑探访|건축 탐방|建築めぐり
Lãng mạn|Romantic|浪漫|로맨틱|ロマンチック
Đi bộ nhẹ|Light walking|轻松步行|가벼운 도보|軽い散策
Hoạt động trong nhà|Indoor activities|室内活动|실내 활동|屋内アクティビティ
Đi một mình|Solo|独自出行|혼자 여행|ひとり旅
Đi cùng người yêu|With a partner|与爱人同行|연인과 함께|恋人と
Đi cùng bạn bè|With friends|与朋友同行|친구와 함께|友人と
Đi cùng gia đình|With family|与家人同行|가족과 함께|家族と
Có trẻ em|With children|带小孩|아이와 함께|子連れ
Có người lớn tuổi|With older travellers|带长辈|어르신과 함께|高齢の方と
Đi bộ nhẹ|Light walking|轻松步行|가벼운 도보|軽い散策
Đi bộ vừa phải|Moderate walking|适中步行|보통 도보|中程度の散策
Cần đi bộ hoặc leo nhiều|Lots of walking or climbing|需大量步行或攀爬|많이 걷거나 올라야 함|多く歩く・登る
Tiết kiệm|Budget|经济|알뜰|節約
Vừa phải|Moderate|适中|보통|ほどほど
Thoải mái|Comfortable|舒适|여유로운|ゆったり
Cao cấp|Premium|高端|프리미엄|プレミアム
Quanh năm|Year-round|全年|연중|通年
Tháng {a}–{b}|Months {a}–{b}|{a}–{b}月|{a}–{b}월|{a}〜{b}月
Tháng {m}|Month {m}|{m}月|{m}월|{m}月
Quay lại|Back|返回|뒤로|戻る
Quay lại hành trình|Back to the journey|返回旅程|여정으로 돌아가기|ジャーニーに戻る
Chỉ đường|Directions|导航|길찾기|ルート案内
Chia sẻ liên kết|Share link|分享链接|링크 공유|リンクを共有
Điểm đặc biệt|What stands out|特别之处|특별한 점|見どころ
Trải nghiệm nên thử|Worth trying|值得尝试|꼭 해볼 것|おすすめ体験
Câu chuyện và bối cảnh|Story & context|故事与背景|이야기와 배경|物語と背景
Dữ kiện đáng biết|Good to know|实用信息|알아두면 좋은 정보|知っておきたい事実
Gợi ý của Dạo Việt|Dạo Việt’s take|Dạo Việt的建议|Dạo Việt의 한마디|Dạo Việtのひとこと
Lưu ý thực tế|Practical notes|实用提示|실용 정보|実用的な注意
Thông tin nhanh|Quick facts|速览|한눈에 보기|基本情報
Thời điểm phù hợp|Best season|适宜季节|추천 시기|おすすめの時期
Mức đi bộ / vận động|Walking / activity level|步行/运动强度|도보/활동 강도|歩行・運動量
Phù hợp với|Suited to|适合|추천 대상|おすすめの方
Giá vé và giờ mở cửa|Tickets & opening hours|门票与开放时间|입장료와 운영시간|料金と営業時間
Nhóm trải nghiệm|Experience types|体验类别|체험 유형|体験の種類
Đánh dấu đã đến|Mark as visited|标记为去过|다녀옴 표시|訪問済みにする
Vị trí|Location|位置|위치|場所
Mở Google Maps|Open Google Maps|打开Google地图|구글 지도 열기|Googleマップで開く
Nguồn tọa độ|Coordinate source|坐标来源|좌표 출처|座標の出典
Có thể kết hợp trong cùng buổi|Can be combined in the same session|可在同一时段组合|같은 시간대에 함께 갈 만한 곳|同じ時間帯に組み合わせられる場所
đường chim bay|as the crow flies|直线距离|직선거리|直線距離
Ảnh và nguồn tham khảo|Photos & references|照片与参考来源|사진과 참고 자료|写真と参考資料
Nguồn|Source|来源|출처|出典
Giấy phép|Licence|许可协议|라이선스|ライセンス
Góp ý chỉnh sửa cho địa danh này|Suggest a correction for this place|为此景点提出修改建议|이 명소 수정 제안|この名所の修正を提案
Ảnh|Photo|照片|사진|写真
Ảnh đại diện vùng|Region cover photo|地区封面图|지역 대표 사진|エリアの代表写真
Yêu thích|Favourite|收藏|즐겨찾기|お気に入り
Bỏ yêu thích|Remove favourite|取消收藏|즐겨찾기 해제|お気に入り解除
Đã yêu thích|Favourited|已收藏|즐겨찾기됨|お気に入り済み
Thêm vào chuyến đi|Add to trip|加入行程|여행에 추가|旅に追加
Bỏ chọn|Deselect|取消选择|선택 해제|選択解除
Đã chọn cho chuyến đi|Chosen for trip|已选入行程|여행에 선택됨|旅に選択済み
Đã lưu vào yêu thích|Saved to favourites|已加入收藏|즐겨찾기에 저장했어요|お気に入りに保存しました
Đã bỏ khỏi yêu thích|Removed from favourites|已取消收藏|즐겨찾기에서 삭제했어요|お気に入りから削除しました
Đã thêm vào chuyến đi — bạn có thể chọn thêm|Added to your trip shortlist — keep choosing|已加入行程清单——可继续选择|여행 목록에 추가했어요 — 계속 고르세요|旅の候補に追加しました — 続けて選べます
Đã bỏ khỏi danh sách chọn|Removed from shortlist|已从清单移除|선택 목록에서 삭제했어요|リストから削除しました
Đã sao chép liên kết|Link copied|链接已复制|링크를 복사했어요|リンクをコピーしました
Gợi ý cho riêng bạn|Picks just for you|为你量身推荐|나를 위한 추천|あなたへのおすすめ
Bạn thích gì?|What do you enjoy?|你喜欢什么？|무엇을 좋아하세요?|何がお好きですか？
Đi cùng ai?|Who’s coming?|和谁一起？|누구와 함께?|誰と行きますか？
Không muốn vận động nhiều|Prefer little exertion|不想大量运动|많이 움직이기 싫어요|あまり動きたくない
Thích trải nghiệm năng động|Love active experiences|喜欢活力体验|활동적인 체험 선호|アクティブな体験が好き
Tháng dự kiến đi|Planned month|计划出行月份|예정 월|予定の月
Ngân sách|Budget|预算|예산|予算
Nhịp độ|Pace|节奏|속도|ペース
Thong thả|Relaxed|悠闲|여유롭게|のんびり
Dày|Packed|紧凑|빡빡하게|ぎっしり
Thời gian rảnh|Free time|可用时间|여유 시간|空き時間
Phương tiện|Transport|交通工具|교통수단|交通手段
Ô tô|Car|汽车|자동차|車
Xe máy|Motorbike|摩托车|오토바이|バイク
Máy bay|Plane|飞机|비행기|飛行機
Tàu / xe khách|Train / coach|火车/长途车|기차/버스|電車・バス
Khu vực xuất phát|Starting area|出发地区|출발 지역|出発エリア
Chưa chọn|Not set|未选择|선택 안 함|未選択
Ưu tiên nơi tôi chưa xem|Prefer places I haven’t seen|优先未看过的地方|아직 안 본 곳 우선|未閲覧の場所を優先
Đặt lại hồ sơ sở thích|Reset my preferences|重置偏好|취향 초기화|好みをリセット
Chọn vài điều bạn thích để bắt đầu|Pick a few things you like to begin|选几项喜好开始|좋아하는 것을 몇 가지 골라 시작하세요|好きなことをいくつか選んで始めましょう
Vùng đất hợp với bạn|Regions that suit you|适合你的地区|나에게 맞는 지역|あなたに合うエリア
Địa danh gợi ý|Suggested places|推荐景点|추천 명소|おすすめの名所
Khớp toàn bộ|Full match|完全匹配|완전 일치|完全一致
Khớp một phần|Partial match|部分匹配|부분 일치|一部一致
Vì sao:|Why:|原因：|이유:|理由：
Bạn có bao lâu?|How much time do you have?|你有多长时间？|시간이 얼마나 있나요?|どれくらい時間がありますか？
Cuối tuần|Weekend|周末|주말|週末
Trời nắng|Sunny|晴天|맑음|晴れ
Trời mưa|Rainy|雨天|비|雨
Thời tiết và khu vực|Weather & area|天气与地区|날씨와 지역|天気とエリア
Bất ngờ đi|Surprise me|给我惊喜|놀라게 해줘|おまかせ
Một nơi khác|Another place|换一个|다른 곳|別の場所
Xem chi tiết|View details|查看详情|자세히 보기|詳細を見る
Chi tiết|Details|详情|상세|詳細
Thông tin|Info|信息|정보|情報
Thoát hành trình|Exit journey|退出旅程|여정 나가기|ジャーニーを終了
Về toàn cảnh|Back to overview|回到全景|전체 보기로|全体に戻る
Toàn cảnh|Overview|全景|전체 보기|全体
Điểm trước|Previous stop|上一站|이전 장소|前の場所
Điểm sau|Next stop|下一站|다음 장소|次の場所
Hiện giao diện|Show interface|显示界面|화면 표시|画面を表示
Ẩn giao diện để ngắm cảnh|Hide interface to enjoy the view|隐藏界面欣赏风景|화면을 숨기고 풍경 감상|画面を隠して景色を楽しむ
Hành trình|Journey|旅程|여정|ジャーニー
Chương {n}|Chapter {n}|第{n}章|{n}장|第{n}章
{n} điểm|{n} stops|{n}个地点|{n}곳|{n}か所
Bắt đầu hành trình|Begin the journey|开始旅程|여정 시작|ジャーニーを始める
Thu gọn|Collapse|收起|접기|たたむ
Dải ảnh|Photo strip|照片条|사진 스트립|フォトストリップ
Xem trang chi tiết|Open the detail page|打开详情页|상세 페이지 열기|詳細ページを開く
Đóng|Close|关闭|닫기|閉じる
Bản đồ địa danh|Map of places|景点地图|명소 지도|名所マップ
Tất cả vùng|All regions|全部地区|모든 지역|すべてのエリア
Gần tôi|Near me|离我最近|내 주변|現在地の近く
Gần vị trí của bạn|Near your location|在你附近|내 위치 근처|現在地の近く
Gần địa danh đã chọn|Near the chosen place|在所选景点附近|선택한 명소 근처|選択した名所の近く
Danh sách chọn đang trống|Your shortlist is empty|清单是空的|선택 목록이 비어 있어요|リストは空です
Những nơi chuẩn bị đưa vào chuyến đi|Places on their way into your trip|准备加入行程的地方|여행에 넣을 장소들|旅に入れる予定の場所
Bỏ chọn tất cả|Clear all|全部取消|모두 해제|すべて解除
Thêm tất cả vào danh sách chọn|Add all to shortlist|全部加入清单|모두 선택 목록에 추가|すべてリストに追加
Tạo chuyến mới|New trip|新建行程|새 여행 만들기|新しい旅
Đưa vào|Send to|加入到|보내기|追加先
Tên chuyến đi|Trip name|行程名称|여행 이름|旅の名前
Mở lịch trình|Open itinerary|打开行程|일정 열기|旅程を開く
Chưa có địa danh yêu thích|No favourites yet|还没有收藏|아직 즐겨찾기가 없어요|お気に入りはまだありません
Những nơi bạn quan tâm|Places you care about|你关注的地方|관심 있는 장소|気になる場所
Đi khám phá|Go explore|去探索|둘러보러 가기|探しに行く
Bộ lập lịch trình|Trip planner|行程规划器|여행 플래너|旅程プランナー
Bạn chưa có chuyến đi nào|You have no trips yet|你还没有行程|아직 여행이 없어요|旅はまだありません
Chuyến đang mở|Open trip|当前行程|열린 여행|開いている旅
Sao chép|Duplicate|复制|복제|複製
Xuất JSON|Export JSON|导出JSON|JSON 내보내기|JSONを書き出す
Nhập JSON|Import JSON|导入JSON|JSON 가져오기|JSONを読み込む
In / PDF|Print / PDF|打印/PDF|인쇄 / PDF|印刷 / PDF
Chia sẻ dạng văn bản|Share as text|以文本分享|텍스트로 공유|テキストで共有
Xóa|Delete|删除|삭제|削除
Thông tin chuyến đi|Trip details|行程信息|여행 정보|旅の情報
Điểm xuất phát|Starting point|出发点|출발지|出発地
Ngày bắt đầu|Start date|开始日期|시작일|開始日
Số ngày|Number of days|天数|일수|日数
Số người|Number of people|人数|인원|人数
Mức chi|Spending level|消费水平|지출 수준|費用レベル
Ngân sách dự kiến (₫)|Planned budget (₫)|预计预算（₫）|예상 예산(₫)|予算(₫)
Nơi lưu trú (nếu có)|Accommodation (optional)|住宿（如有）|숙소(선택)|宿泊先（任意）
Sở thích|Interests|兴趣|관심사|興味
Tạo gợi ý lịch trình|Generate itinerary suggestion|生成行程建议|일정 추천 만들기|旅程を提案する
Lưu ý|Heads-up|注意|유의사항|注意
Khu vực chờ|Waiting area|待排区|대기 구역|待機エリア
Thêm địa danh…|Add a place…|添加景点…|명소 추가…|名所を追加…
Sáng|Morning|上午|오전|午前
Trưa|Midday|中午|점심|昼
Chiều|Afternoon|下午|오후|午後
Tối|Evening|晚上|저녁|夜
Ghim|Pin|固定|고정|固定
Đã ghim|Pinned|已固定|고정됨|固定済み
Ghim điểm bắt buộc|Pin a must-visit stop|固定必去的点|필수 장소 고정|必須スポットを固定
Chuyển đến|Move to|移动到|이동|移動先
Thời lượng|Duration|时长|소요 시간|所要時間
Mặc định|Default|默认|기본|既定
Ghi chú cho điểm này|Note for this stop|此站备注|이 장소 메모|この場所のメモ
Ghi chú cho ngày này|Note for this day|当天备注|이 날의 메모|この日のメモ
Giá vé bạn nhập (₫)|Ticket price you enter (₫)|自行输入的票价（₫）|직접 입력한 입장료(₫)|入力した料金(₫)
Mở tuyến ngày này trên Google Maps|Open this day’s route in Google Maps|在Google地图中打开当天路线|이 날의 경로를 구글 지도에서 열기|この日のルートをGoogleマップで開く
Dự toán chi phí|Cost estimate|费用预算|비용 예산|費用の見積もり
Tổng|Total|合计|합계|合計
Trung bình mỗi người|Average per person|人均|1인당 평균|1人あたり
So với ngân sách|Versus budget|与预算对比|예산 대비|予算との比較
Còn dư|Left over|结余|남음|余り
Vượt|Over by|超出|초과|超過
thực tế|actual|实际|실제|実費
ước tính|estimate|估算|추정|見積もり
chưa có|n/a|暂无|없음|なし
Đã lưu trên thiết bị này|Saved on this device|已保存在此设备|이 기기에 저장됨|この端末に保存済み
Tạo lại gợi ý sẽ sắp xếp lại các điểm chưa ghim ({n} điểm đã ghim được giữ nguyên). Tiếp tục?|Regenerating rearranges unpinned stops ({n} pinned stops stay put). Continue?|重新生成会重排未固定的点（{n}个已固定点保持不变）。继续？|다시 만들면 고정되지 않은 장소를 재배치합니다(고정 {n}곳 유지). 계속할까요?|再生成すると固定していない場所が並べ替えられます（固定{n}件は維持）。続けますか？
Việt Nam theo mùa|Vietnam by season|按季节看越南|계절별 베트남|季節で見るベトナム
Đi đâu vào tháng này?|Where to go this month?|这个月去哪里？|이번 달 어디로?|今月はどこへ？
Bộ sưu tập|Collections|合集|컬렉션|コレクション
Bộ sưu tập theo chủ đề|Themed collections|主题合集|테마 컬렉션|テーマ別コレクション
Chuyến đi ngắn|Short trips|短途行程|짧은 여행|ショートトリップ
Những nơi để đi chậm|Places to go slowly|适合慢游的地方|천천히 즐기는 곳|ゆっくり巡る場所
Một ngày không cần vội|A day without hurry|不必匆忙的一天|서두르지 않는 하루|急がない一日
Những cung đường đáng nhớ|Memorable roads|难忘的公路|기억에 남는 길|心に残るルート
Việt Nam nhìn từ trên cao|Vietnam from above|俯瞰越南|높은 곳에서 본 베트남|高みから見るベトナム
Thành phố sau khi mặt trời lặn|Cities after sunset|日落之后的城市|해 진 뒤의 도시|日没後の街
Những nơi dành cho hai người|Places for two|适合两个人的地方|둘이서 가기 좋은 곳|ふたりで行く場所
Những buổi sáng bên mặt hồ|Mornings by the water|湖边的清晨|호숫가의 아침|水辺の朝
Một chuyến đi ít phải đi bộ|A trip with little walking|少走路的行程|걷기 적은 여행|あまり歩かない旅
Khám phá Việt Nam qua ẩm thực|Vietnam through its food|从美食认识越南|음식으로 만나는 베트남|食で巡るベトナム
So sánh|Compare|比较|비교|比較
So sánh 2–3 vùng đất|Compare 2–3 regions|比较2–3个地区|2–3개 지역 비교|2〜3エリアを比較
Nhật ký|Journal|日记|일기|ジャーナル
Hộ chiếu Dạo Việt|Dạo Việt Passport|Dạo Việt护照|Dạo Việt 여권|Dạo Việt パスポート
Nhật ký cá nhân|Personal journal|个人日记|개인 일기|個人ジャーナル
Liên hệ|Contact|联系|문의|お問い合わせ
Liên hệ và góp ý|Contact & feedback|联系与反馈|문의 및 의견|お問い合わせ・ご意見
Họ tên|Full name|姓名|이름|氏名
Email phản hồi|Reply email|回复邮箱|회신 이메일|返信用メール
Loại góp ý|Feedback type|反馈类型|의견 유형|ご意見の種類
Vùng đất liên quan|Related region|相关地区|관련 지역|関連エリア
Địa danh liên quan|Related place|相关景点|관련 명소|関連する名所
Trang xảy ra lỗi (URL)|Page with the issue (URL)|出问题的页面（URL）|문제가 있는 페이지(URL)|問題のあるページ(URL)
Nội dung mô tả / đề xuất chỉnh sửa|Description / suggested correction|描述/修改建议|설명 / 수정 제안|内容・修正案
Mở ứng dụng email|Open email app|打开邮件应用|이메일 앱 열기|メールアプリを開く
Sao chép nội dung|Copy text|复制内容|내용 복사|内容をコピー
Email tiếp nhận|Receiving email|接收邮箱|수신 이메일|受付メール
Báo lỗi|Report a bug|报告错误|오류 신고|不具合を報告
Đề xuất chỉnh sửa thông tin|Suggest a correction|建议修改信息|정보 수정 제안|情報の修正提案
Ảnh hoặc ghi công ảnh|Photo or credit|照片或署名|사진 또는 출처 표기|写真・クレジット
Góp ý chung|General feedback|一般反馈|일반 의견|ご意見
Hợp tác|Collaboration|合作|협업|協力
Nguồn dữ liệu|Data sources|数据来源|데이터 출처|データ出典
Nguồn dữ liệu và ghi công ảnh|Data sources & photo credits|数据来源与照片署名|데이터 출처 및 사진 크레딧|データ出典と写真クレジット
Ghi công từng ảnh|Credit for each photo|每张照片的署名|사진별 크레딧|写真ごとのクレジット
Tác giả|Author|作者|작성자|撮影者
Trạng thái dữ liệu hiện tại|Current state of the data|当前数据状态|현재 데이터 상태|現在のデータ状況
Dạo Việt — trang chủ|Dạo Việt — home|Dạo Việt — 首页|Dạo Việt — 홈|Dạo Việt — ホーム
Điều hướng chính|Main navigation|主导航|주요 메뉴|メインナビゲーション
Điều hướng nhanh|Quick navigation|快捷导航|빠른 메뉴|クイックナビ
Bỏ qua đến nội dung|Skip to content|跳到内容|본문으로 건너뛰기|本文へ移動
Trang chủ|Home|首页|홈|ホーム
Bộ sưu tập và chuyến đi ngắn|Collections & short trips|合集与短途行程|컬렉션과 짧은 여행|コレクションとショートトリップ
Nhật ký và Hộ chiếu|Journal & Passport|日记与护照|일기와 여권|ジャーナルとパスポート
Gợi ý cho bạn|Picks for you|为你推荐|추천|あなたへ
Dự án|Project|项目|프로젝트|プロジェクト
Quyền riêng tư|Privacy|隐私|개인정보|プライバシー
Yêu thích, danh sách chọn, lịch trình và nhật ký chỉ được lưu trong trình duyệt của bạn (localStorage). Dạo Việt không có tài khoản và không gửi dữ liệu này lên máy chủ.|Favourites, shortlist, itineraries and journal are stored only in your browser (localStorage). Dạo Việt has no accounts and sends none of this to a server.|收藏、清单、行程和日记只保存在你的浏览器中（localStorage）。Dạo Việt没有账号，也不会把这些数据发送到服务器。|즐겨찾기, 선택 목록, 일정, 일기는 브라우저(localStorage)에만 저장됩니다. Dạo Việt에는 계정이 없으며 서버로 전송하지 않습니다.|お気に入り・リスト・旅程・ジャーナルはブラウザ（localStorage）にのみ保存されます。アカウントはなく、サーバーには送信しません。
Dạo Việt là dự án cá nhân của Hoàng Văn Minh: cẩm nang khám phá du lịch Việt Nam kết hợp hành trình hình ảnh và công cụ chuẩn bị chuyến đi.|Dạo Việt is a personal project by Hoàng Văn Minh: a Vietnam travel guide combining photo journeys with trip-preparation tools.|Dạo Việt是Hoàng Văn Minh的个人项目：结合图片旅程与行程准备工具的越南旅行指南。|Dạo Việt는 Hoàng Văn Minh의 개인 프로젝트로, 사진 여정과 여행 준비 도구를 결합한 베트남 여행 가이드입니다.|Dạo ViệtはHoàng Văn Minhの個人プロジェクトで、フォトジャーニーと旅の準備ツールを組み合わせたベトナム旅行ガイドです。
Trình duyệt không cho lưu dữ liệu cục bộ; thay đổi của bạn sẽ mất khi tải lại trang.|Your browser blocks local storage; changes will be lost when you reload.|浏览器不允许本地存储；刷新页面后更改将丢失。|브라우저가 로컬 저장을 막고 있어 새로고침하면 변경 사항이 사라집니다.|ブラウザがローカル保存を許可していないため、再読み込みで変更が失われます。
Chưa tìm thấy kết quả cho “{q}”.|No results for “{q}”.|没有找到“{q}”的结果。|“{q}”에 대한 결과가 없습니다.|「{q}」の結果は見つかりませんでした。
Quay lại hành trình|Back to the journey|返回旅程|여정으로 돌아가기|ジャーニーに戻る
Bản đồ nền và một số tọa độ.|Base map and some coordinates.|底图及部分坐标。|배경 지도와 일부 좌표.|背景地図と一部の座標。
Chưa có ảnh đã xác minh cho địa danh này; đang dùng ảnh đại diện vùng.|No verified photo for this place yet; showing the region cover photo.|此景点暂无已核实的照片；使用地区封面图。|이 명소의 검증된 사진이 아직 없어 지역 대표 사진을 표시합니다.|この名所の確認済み写真はまだなく、エリアの代表写真を表示しています。
Một phần nội dung chưa có bản dịch và đang hiển thị bằng tiếng Việt.|Part of this content is not translated yet and is shown in Vietnamese.|部分内容尚无译文，以越南语显示。|일부 내용은 아직 번역되지 않아 베트남어로 표시됩니다.|一部の内容は未翻訳のためベトナム語で表示しています。
Phần giới thiệu chi tiết của vùng đất hiện có bằng tiếng Việt.|The detailed region introduction is currently available in Vietnamese.|地区详细介绍目前仅有越南语。|지역의 자세한 소개는 현재 베트남어로만 제공됩니다.|エリアの詳しい紹介は現在ベトナム語のみです。
`;
const COLS: Lang[] = ["en", "zh", "ko", "ja"];
export const UI: Partial<Record<Lang, Record<string, string>>> = { en: {}, zh: {}, ko: {}, ja: {} };
for (const line of RAW.split("\n")) {
  const p = line.split("|"); if (p.length !== 5) continue;
  COLS.forEach((l, i) => { UI[l]![p[0]] = p[i + 1]; });
}

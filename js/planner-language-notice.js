/* English planning hand-off.
 * The planner itself stays Vietnamese (approved interface, unchanged). A visitor
 * arriving from the translated guide gets an English note, a way back to the
 * guide and a reminder that the saved plan stays on this device. */
(function () {
  'use strict';
  var lang = new URLSearchParams(location.search).get('lang');
  if (!lang || lang === 'vi') return;
  var known = ['en', 'zh-Hans', 'ko', 'ja'];
  if (known.indexOf(lang) === -1) return;

  var COPY = {
    en: {
      lang: 'en',
      title: 'This planner runs in Vietnamese.',
      body: 'Place names, field labels, cost notes and messages are Vietnamese only for now. Your language choice, favourites and saved plan stay on this device. Nothing is sent anywhere.',
      guide: 'Back to the English guide',
      note: 'Interface translation is a pending item; the Vietnamese planner is unchanged.'
    },
    'zh-Hans': {
      lang: 'zh-Hans',
      title: '规划器目前仅提供越南语界面。',
      body: '地点名称、字段标签、费用说明和提示暂仅越南语。语言选择、收藏和已保存的行程保留在本设备上，不会上传。',
      guide: '返回中文指南',
      note: '界面翻译尚未完成；越南语规划器保持不变。'
    },
    ko: {
      lang: 'ko',
      title: '이 플래너는 현재 베트남어로 제공됩니다.',
      body: '지명, 입력 항목, 비용 설명과 안내 문구는 아직 베트남어만 지원합니다. 언어 선택, 즐겨찾기와 저장한 일정은 이 기기에 남습니다.',
      guide: '한국어 안내로 돌아가기',
      note: '인터페이스 번역은 남은 작업입니다. 베트남어 플래너는 그대로 유지됩니다.'
    },
    ja: {
      lang: 'ja',
      title: 'このプランナーは現在ベトナム語のみです。',
      body: '地名、入力項目、費用の説明、メッセージは今のところベトナム語のみです。言語の選択、お気に入り、保存した旅程はこの端末に残ります。',
      guide: '日本語ガイドに戻る',
      note: '画面の翻訳は未完了です。ベトナム語のプランナーは変更していません。'
    }
  };
  var copy = COPY[lang];
  var main = document.getElementById('trip-planner') || document.querySelector('main');
  if (!copy || !main) return;

  var box = document.createElement('section');
  box.className = 'planner-language-notice';
  box.lang = copy.lang;
  box.setAttribute('aria-label', copy.title);
  var heading = document.createElement('h2');
  heading.textContent = copy.title;
  var body = document.createElement('p');
  body.textContent = copy.body;
  var note = document.createElement('p');
  note.className = 'planner-language-note';
  note.textContent = copy.note;
  var link = document.createElement('a');
  link.className = 'button button-outline';
  link.href = 'international.html?lang=' + encodeURIComponent(lang) + '&view=planner';
  link.textContent = copy.guide;
  box.append(heading, body, note, link);
  main.insertBefore(box, main.firstElementChild);
}());

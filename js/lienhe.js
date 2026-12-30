(() => {
  'use strict';

  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameField = document.getElementById('contact-name');
  const emailField = document.getElementById('contact-email');
  const titleField = document.getElementById('contact-type');
  const messageField = document.getElementById('contact-message');
  const honeypot = document.getElementById('contact-website');
  const submitButton = document.getElementById('contact-submit');
  const submitLabel = document.getElementById('contact-submit-label');
  const status = document.getElementById('contact-status');

  if (!nameField || !emailField || !titleField || !messageField || !honeypot || !submitButton || !submitLabel || !status) return;

  const EMAILJS_CONFIG = Object.freeze({
    serviceId: 'service_f1ac4bm',
    templateId: 'template_l07kaw8',
    publicKey: 'wXjOkPXq-W8kCa_Zj'
  });
  const RATE_LIMIT_MS = 5000;
  const localRateFallback = new Map();

  // EmailJS's own throttle uses this provider. localStorage shares the limit
  // across tabs; the in-memory fallback keeps it functional when storage is blocked.
  const rateStorage = {
    async get(key) {
      try {
        const stored = window.localStorage.getItem(key);
        if (stored !== null) return stored;
      } catch (_) {
        // Fall back to the current page session below.
      }
      return localRateFallback.get(key) ?? null;
    },
    async set(key, value) {
      const storedValue = String(value);
      localRateFallback.set(key, storedValue);
      try {
        window.localStorage.setItem(key, storedValue);
      } catch (_) {
        // The in-memory fallback still limits rapid duplicate submissions.
      }
    },
    async remove(key) {
      localRateFallback.delete(key);
      try {
        window.localStorage.removeItem(key);
      } catch (_) {
        // Nothing else to clear when browser storage is unavailable.
      }
    }
  };

  let sending = false;

  (function prefillFromQuery() {
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (_) {
      return;
    }
    const rawType = (params.get('type') || '').trim();
    if (rawType && !titleField.value) {
      const typeMap = {
        feedback: 'Góp ý nội dung',
        bug: 'Báo lỗi website',
        place: 'Thông tin địa danh',
        image: 'Hình ảnh và bản quyền',
        copyright: 'Hình ảnh và bản quyền',
        partner: 'Công ty du lịch',
        other: 'Khác'
      };
      const candidate = typeMap[rawType.toLowerCase()] || rawType;
      const match = Array.from(titleField.options).find(
        (opt) => opt.value === candidate || opt.value.toLowerCase() === candidate.toLowerCase()
      );
      if (match) titleField.value = match.value;
    }

    const from = (params.get('from') || '').trim();
    const page = (params.get('page') || '').trim();
    const place = (params.get('place') || '').trim();
    const contextParts = [];
    if (from) contextParts.push('Vùng / nguồn: ' + from);
    if (place) contextParts.push('Địa danh: ' + place);
    if (page) contextParts.push('Trang: ' + page);
    if (contextParts.length && !messageField.value.trim()) {
      messageField.value = contextParts.join(' · ') + '\n\n';
    }
  })();

  const MSG = {
    vi: {
      offline: 'Thiết bị đang mất kết nối mạng. Nội dung vẫn được giữ. Hãy kết nối lại rồi thử gửi.',
      rate: 'Bạn vừa gửi hoặc thử gửi quá nhanh. Vui lòng chờ vài giây rồi thử lại; nội dung vẫn được giữ.',
      blocked: 'Không thể gửi từ trình duyệt này. Hãy mở trang bằng trình duyệt thông thường; nội dung vẫn được giữ.',
      c4xx: 'Hộp thư đang gặp trục trặc nên chưa gửi được. Nội dung bạn viết vẫn còn đây; hãy bấm "Gửi bằng email" bên dưới, hoặc thử lại sau.',
      c5xx: 'Tạm thời không thể gửi phản hồi. Nội dung vẫn được giữ. Vui lòng thử lại sau.',
      unknown: 'Chưa thể xác nhận phản hồi đã được gửi. Nội dung vẫn được giữ. Hãy chờ một lúc trước khi thử lại để tránh gửi trùng.',
      invalid: 'Vui lòng kiểm tra lại họ tên, email, loại liên hệ và nội dung.',
      spam: 'Không thể gửi yêu cầu này. Vui lòng thử lại sau.',
      noService: 'Chưa thể gửi phản hồi. Hãy sao chép nội dung trước khi tải lại trang rồi thử lại.',
      sendingBtn: 'Đang gửi…',
      sendingStatus: 'Đang gửi phản hồi…',
      sendBtn: 'Gửi phản hồi',
      success: 'Gửi phản hồi thành công! Cảm ơn bạn đã đóng góp ý kiến giúp Dạo Việt ngày càng hoàn thiện.',
      copied: 'Đã sao chép ✓',
      copyBtn: 'Sao chép nội dung để gửi lại',
    },
    en: {
      offline: 'You appear to be offline. Your message is kept safely — reconnect and try sending again.',
      rate: 'You sent a message too recently. Please wait a few seconds and try again; your message is preserved.',
      blocked: 'Could not send from this browser context. Please open the page in a standard browser.',
      c4xx: 'The mailbox has a problem, so your message was not sent. Your text is still here: use "Send by email" below, or try again later.',
      c5xx: 'The mail service is temporarily unavailable. Your text is preserved — please try again later.',
      unknown: 'Could not confirm delivery. Your text is preserved — please wait a moment before retrying.',
      invalid: 'Please check your name, email, topic, and message.',
      spam: 'Unable to submit this request. Please try again later.',
      noService: 'Mail service could not initialize. Copy your message before reloading and try again.',
      sendingBtn: 'Sending…',
      sendingStatus: 'Sending your message…',
      sendBtn: 'Send message',
      success: 'Message sent! Thank you for helping improve Dạo Việt.',
      copied: 'Copied ✓',
      copyBtn: 'Copy message to retry',
    },
    zh: {
      offline: '您似乎已断网。内容已保留，请重新连接后再试。',
      rate: '发送过于频繁，请稍等几秒再试；内容已保留。',
      blocked: '无法从此浏览器发送，请用普通浏览器打开本页；内容已保留。',
      c4xx: '邮箱出现问题，尚未发送。您写的内容仍在此处：可点击下方“用邮件发送”，或稍后再试。',
      c5xx: '暂时无法发送，内容已保留，请稍后再试。',
      unknown: '无法确认是否已发送。内容已保留，请稍等再试，以免重复发送。',
      invalid: '请检查姓名、邮箱、主题和内容。',
      spam: '无法提交此请求，请稍后再试。',
      noService: '暂时无法发送。请先复制内容，再刷新页面重试。',
      sendingBtn: '发送中…',
      sendingStatus: '正在发送您的留言…',
      sendBtn: '发送留言',
      success: '发送成功！感谢您帮助 Dạo Việt 变得更好。',
      copied: '已复制 ✓',
      copyBtn: '复制内容以便重试',
    },
    ko: {
      offline: '인터넷 연결이 끊긴 것 같습니다. 내용은 그대로 있으니 다시 연결한 뒤 보내 주세요.',
      rate: '너무 빨리 다시 보냈습니다. 몇 초 뒤 다시 시도해 주세요. 내용은 그대로 있습니다.',
      blocked: '이 브라우저에서는 보낼 수 없습니다. 일반 브라우저로 열어 주세요. 내용은 그대로 있습니다.',
      c4xx: '메일함에 문제가 있어 보내지 못했습니다. 작성한 내용은 그대로 있으니 아래 \'이메일로 보내기\'를 누르거나 나중에 다시 시도해 주세요.',
      c5xx: '지금은 보낼 수 없습니다. 내용은 그대로 있으니 나중에 다시 시도해 주세요.',
      unknown: '전송 여부를 확인할 수 없습니다. 중복 전송을 피하려면 잠시 뒤 다시 시도해 주세요.',
      invalid: '이름, 이메일, 주제, 내용을 확인해 주세요.',
      spam: '요청을 보낼 수 없습니다. 나중에 다시 시도해 주세요.',
      noService: '지금은 보낼 수 없습니다. 내용을 복사한 뒤 새로 고쳐 다시 시도해 주세요.',
      sendingBtn: '보내는 중…',
      sendingStatus: '의견을 보내는 중입니다…',
      sendBtn: '의견 보내기',
      success: '전송되었습니다! Dạo Việt을 더 좋게 만드는 데 도움을 주셔서 감사합니다.',
      copied: '복사됨 ✓',
      copyBtn: '내용 복사하여 다시 시도',
    },
    ja: {
      offline: 'オフラインのようです。内容は残っていますので、再接続してから送信してください。',
      rate: '送信の間隔が短すぎます。数秒待ってからもう一度お試しください。内容は残っています。',
      blocked: 'このブラウザからは送信できません。通常のブラウザで開いてください。内容は残っています。',
      c4xx: 'メールボックスに問題があり、送信できませんでした。内容は残っています。下の「メールで送る」を押すか、後でもう一度お試しください。',
      c5xx: '現在送信できません。内容は残っていますので、後でもう一度お試しください。',
      unknown: '送信できたか確認できません。重複を避けるため、少し待ってからお試しください。',
      invalid: 'お名前、メール、件名、内容をご確認ください。',
      spam: '送信できません。後でもう一度お試しください。',
      noService: '現在送信できません。内容をコピーしてからページを再読み込みし、もう一度お試しください。',
      sendingBtn: '送信中…',
      sendingStatus: 'ご意見を送信しています…',
      sendBtn: '送信する',
      success: '送信しました！Dạo Việt の改善にご協力いただきありがとうございます。',
      copied: 'コピーしました ✓',
      copyBtn: '内容をコピーして再試行',
    },
  };
  const m = (key) => {
    const lang = (document.documentElement.lang || 'vi').toLowerCase().split('-')[0];
    return (MSG[lang] || MSG.en)[key];
  };

  function setStatus(message, state = '') {
    status.textContent = message;
    status.dataset.state = state;
    status.setAttribute('role', state === 'error' ? 'alert' : 'status');
    status.setAttribute('aria-live', state === 'error' ? 'assertive' : 'polite');
  }

  function errorMessage(error) {
    if (!navigator.onLine) return m('offline');
    const code = Number(error && error.status);
    if (code === 429) return m('rate');
    if (code === 451) return m('blocked');
    if (code >= 400 && code < 500) return m('c4xx');
    if (code >= 500) return m('c5xx');
    return m('unknown');
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;

    nameField.value = nameField.value.trim();
    emailField.value = emailField.value.trim();
    titleField.value = titleField.value.trim();
    messageField.value = messageField.value.trim();

    if (!form.reportValidity()) {
      setStatus(m('invalid'), 'error');
      return;
    }

    // Trap automated form-fillers without sending their payload to EmailJS.
    if (honeypot.value.trim()) {
      setStatus(m('spam'), 'error');
      return;
    }

    if (!navigator.onLine) {
      setStatus(errorMessage(), 'error');
      return;
    }

    if (!window.emailjs || typeof window.emailjs.send !== 'function') {
      setStatus(m('noService'), 'error');
      return;
    }

    const prevLabel = submitLabel.textContent || m('sendBtn');
    sending = true;
    submitButton.disabled = true;
    submitLabel.textContent = m('sendingBtn');
    form.setAttribute('aria-busy', 'true');
    setStatus(m('sendingStatus'), 'pending');

    try {
      const response = await window.emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        {
          name: nameField.value,
          from_name: nameField.value,
          email: emailField.value,
          from_email: emailField.value,
          reply_to: emailField.value,
          title: titleField.value,
          subject: '[Dạo Việt] ' + titleField.value,
          message: messageField.value
        },
        {
          publicKey: EMAILJS_CONFIG.publicKey,
          limitRate: { id: 'daoviet-contact-form', throttle: RATE_LIMIT_MS },
          storageProvider: rateStorage
        }
      );

      const statusCode = Number(response && response.status);
      if (!Number.isFinite(statusCode) || statusCode < 200 || statusCode >= 300) {
        throw response || new Error('EmailJS returned an unexpected response.');
      }

      form.reset();
      const fb = document.getElementById('contact-fallback');
      if (fb) fb.style.display = 'none';
      setStatus(m('success'), 'success');
    } catch (error) {
// Chi tiết kỹ thuật chỉ dành cho người sửa web, không in ra trang.
      console.warn('[Dạo Việt] EmailJS:', error && (error.text || error.message || error));
      setStatus(errorMessage(error), 'error');
      const fb = document.getElementById('contact-fallback');
      if (fb) {
        fb.style.display = 'flex';
        // Cách gửi dự phòng: mở ứng dụng thư với nội dung khách vừa viết
        const mail = document.getElementById('contact-mailto');
        if (mail) {
          mail.href = mail.href.split('?')[0] + '?subject=' + encodeURIComponent('[Dạo Việt] ' + titleField.value)
            + '&body=' + encodeURIComponent(messageField.value.slice(0, 1500));
        }
        const copyBtn = document.getElementById('contact-copy');
        if (copyBtn) {
          copyBtn.onclick = () => {
            // Không kèm tên và email: nội dung này có thể được dán ở nơi công khai.
            const text = '[' + titleField.value + ']\n\n' + messageField.value;
            navigator.clipboard?.writeText(text).then(() => {
              const oldCopy = copyBtn.textContent;
              copyBtn.textContent = m('copied');
              setTimeout(() => { copyBtn.textContent = oldCopy || m('copyBtn'); }, 2500);
            }).catch(() => {});
          };
        }
      }
    } finally {
      sending = false;
      submitButton.disabled = false;
      submitLabel.textContent = prevLabel;
      form.setAttribute('aria-busy', 'false');
    }
  });

  // Keep the control unavailable if this handler fails to initialize.
  submitButton.disabled = false;
})();

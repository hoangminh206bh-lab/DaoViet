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

  function setStatus(message, state = '') {
    status.textContent = message;
    status.dataset.state = state;
    status.setAttribute('role', state === 'error' ? 'alert' : 'status');
    status.setAttribute('aria-live', state === 'error' ? 'assertive' : 'polite');
  }

  function errorMessage(error) {
    if (!navigator.onLine) {
      return 'Thiết bị đang mất kết nối mạng. Nội dung vẫn được giữ. Hãy kết nối lại rồi thử gửi.';
    }

    const code = Number(error && error.status);
    if (code === 429) {
      return 'Bạn vừa gửi hoặc thử gửi quá nhanh. Vui lòng chờ vài giây rồi thử lại; nội dung vẫn được giữ.';
    }
    if (code === 451) {
      return 'Không thể gửi từ trình duyệt này. Hãy mở trang bằng trình duyệt thông thường; nội dung vẫn được giữ.';
    }
    if (code >= 400 && code < 500) {
      return 'Không thể gửi phản hồi. Nội dung vẫn được giữ để bạn thử lại. Nếu lỗi tiếp diễn, hãy báo cho Dạo Việt.';
    }
    if (code >= 500) {
      return 'Tạm thời không thể gửi phản hồi. Nội dung vẫn được giữ. Vui lòng thử lại sau.';
    }

    return 'Chưa thể xác nhận phản hồi đã được gửi. Nội dung vẫn được giữ. Hãy chờ một lúc trước khi thử lại để tránh gửi trùng.';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;

    nameField.value = nameField.value.trim();
    emailField.value = emailField.value.trim();
    titleField.value = titleField.value.trim();
    messageField.value = messageField.value.trim();

    if (!form.reportValidity()) {
      setStatus('Vui lòng kiểm tra lại họ tên, email, loại liên hệ và nội dung.', 'error');
      return;
    }

    // Trap automated form-fillers without sending their payload to EmailJS.
    if (honeypot.value.trim()) {
      setStatus('Không thể gửi yêu cầu này. Vui lòng thử lại sau.', 'error');
      return;
    }

    if (!navigator.onLine) {
      setStatus(errorMessage(), 'error');
      return;
    }

    if (!window.emailjs || typeof window.emailjs.send !== 'function') {
      setStatus('Chưa thể gửi phản hồi. Hãy sao chép nội dung trước khi tải lại trang rồi thử lại.', 'error');
      return;
    }

    sending = true;
    submitButton.disabled = true;
    submitLabel.textContent = 'Đang gửi…';
    form.setAttribute('aria-busy', 'true');
    setStatus('Đang gửi phản hồi…', 'pending');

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
      setStatus('Gửi phản hồi thành công! Cảm ơn bạn đã đóng góp ý kiến giúp Dạo Việt ngày càng hoàn thiện.', 'success');
    } catch (error) {
      const detail = error && (error.text || error.message) ? ' (' + String(error.text || error.message).slice(0, 100) + ')' : '';
      setStatus(errorMessage(error) + detail, 'error');
      const fb = document.getElementById('contact-fallback');
      if (fb) {
        fb.style.display = 'flex';
        const ghLink = document.getElementById('contact-github');
        if (ghLink) {
          const subj = encodeURIComponent('[Dạo Việt] ' + titleField.value);
          const body = encodeURIComponent(
            'Người gửi: ' + nameField.value + '\nEmail: ' + emailField.value + '\n\n' + messageField.value
          );
          ghLink.href = 'https://github.com/hoangminh206bh-lab/DaoViet/issues/new?title=' + subj + '&body=' + body;
        }
        const copyBtn = document.getElementById('contact-copy');
        if (copyBtn) {
          copyBtn.onclick = () => {
            const text = '[' + titleField.value + '] ' + nameField.value + ' (' + emailField.value + ')\n\n' + messageField.value;
            navigator.clipboard?.writeText(text).then(() => {
              copyBtn.textContent = 'Đã sao chép ✓';
              setTimeout(() => { copyBtn.textContent = 'Sao chép nội dung'; }, 2500);
            }).catch(() => {});
          };
        }
      }
    } finally {
      sending = false;
      submitButton.disabled = false;
      submitLabel.textContent = 'Gửi phản hồi';
      form.setAttribute('aria-busy', 'false');
    }
  });

  // Keep the control unavailable if this handler fails to initialize.
  submitButton.disabled = false;
})();

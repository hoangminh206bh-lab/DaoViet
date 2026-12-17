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

  function setStatus(message, state = '') {
    status.textContent = message;
    status.dataset.state = state;
    status.setAttribute('role', state === 'error' ? 'alert' : 'status');
    status.setAttribute('aria-live', state === 'error' ? 'assertive' : 'polite');
  }

  function errorMessage(error) {
    if (!navigator.onLine) {
      return 'Thiết bị đang mất kết nối mạng. Nội dung vẫn được giữ trong biểu mẫu; hãy kết nối lại rồi chủ động gửi lại. Dạo Việt không tự gửi lại yêu cầu.';
    }

    const code = Number(error && error.status);
    if (code === 429) {
      return 'Bạn vừa gửi hoặc thử gửi quá nhanh. Vui lòng chờ vài giây rồi thử lại; nội dung vẫn được giữ.';
    }
    if (code === 451) {
      return 'EmailJS đã chặn yêu cầu từ trình duyệt này. Hãy mở trang bằng trình duyệt thông thường; nội dung vẫn được giữ.';
    }
    if (code >= 400 && code < 500) {
      return `EmailJS từ chối yêu cầu (mã ${code}). Nội dung vẫn được giữ để thử lại; nếu lỗi tiếp diễn, hãy báo Dạo Việt.`;
    }
    if (code >= 500) {
      return `Dịch vụ EmailJS đang gặp lỗi (mã ${code}). Nội dung vẫn được giữ để bạn chủ động thử lại sau.`;
    }

    return 'Chưa nhận được xác nhận từ EmailJS. Nội dung vẫn được giữ. Nếu kết nối bị ngắt sau khi bấm gửi, hãy kiểm tra hộp thư trước khi gửi lại để tránh trùng thư.';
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
      setStatus('Không tải được EmailJS Browser SDK. Chưa có yêu cầu nào được gửi; nội dung vẫn được giữ. Vui lòng tải lại trang rồi thử lại.', 'error');
      return;
    }

    sending = true;
    submitButton.disabled = true;
    submitLabel.textContent = 'Đang gửi…';
    form.setAttribute('aria-busy', 'true');
    setStatus('Đang gửi phản hồi an toàn qua EmailJS…', 'pending');

    try {
      const response = await window.emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        {
          name: nameField.value,
          email: emailField.value,
          title: titleField.value,
          message: messageField.value
        },
        {
          publicKey: EMAILJS_CONFIG.publicKey,
          blockHeadless: true,
          limitRate: { id: 'daoviet-contact-form', throttle: RATE_LIMIT_MS },
          storageProvider: rateStorage
        }
      );

      const statusCode = Number(response && response.status);
      if (!Number.isFinite(statusCode) || statusCode < 200 || statusCode >= 300) {
        throw response || new Error('EmailJS returned an unexpected response.');
      }

      form.reset();
      setStatus('EmailJS đã xác nhận yêu cầu gửi thành công. Điều này chưa xác nhận thư đã xuất hiện trong Gmail.', 'success');
    } catch (error) {
      setStatus(errorMessage(error), 'error');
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

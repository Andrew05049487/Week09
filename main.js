const API_BASE = 'http://localhost:3000';

const form = document.getElementById('signupForm');
const submitBtn = document.getElementById('submitBtn');
const statusDiv = document.getElementById('status');
const viewListBtn = document.getElementById('viewListBtn');
const listOutput = document.getElementById('listOutput');

let isSubmitting = false;

function setStatus(message, type = '') {
  statusDiv.textContent = message;
  statusDiv.className = 'status ' + (type || '');
}

// 表單送出
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (isSubmitting) return; // 防重複送出

  isSubmitting = true;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Loading...';
  setStatus('Submitting...', '');

  const formData = new FormData(form);
  const payload = {
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone')
  };

  try {
    const res = await fetch(`${API_BASE}/api/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!res.ok) {
      // 顯示後端回傳的錯誤訊息
      let msg = data.message || 'Signup failed';
      if (data.errors) {
        const fieldMsgs = Object.entries(data.errors)
          .map(([field, m]) => `${field}: ${m}`)
          .join(' | ');
        msg += ' - ' + fieldMsgs;
      }
      setStatus(msg, 'error');
      return;
    }

    // 成功畫面
    setStatus('報名成功！', 'success');
    form.reset();
  } catch (err) {
    console.error(err);
    setStatus('Network Error, please try again later.', 'error');

    // 加分挑戰：重送機制（伺服器錯誤時 3 秒後自動重試一次）
    // 這裡示範簡單版本：只在 catch 中重試一次
    // setTimeout(() => {
    //   isSubmitting = false;
    //   submitBtn.disabled = false;
    //   submitBtn.textContent = '送出報名';
    //   form.requestSubmit(); // 重新觸發 submit
    // }, 3000);
  } finally {
    isSubmitting = false;
    submitBtn.disabled = false;
    submitBtn.textContent = '送出報名';
  }
});

// 查看報名清單
viewListBtn.addEventListener('click', async () => {
  listOutput.textContent = 'Loading...';

  try {
    const res = await fetch(`${API_BASE}/api/signup`);
    const data = await res.json();

    if (!res.ok || !data.ok) {
      listOutput.textContent = '取得清單失敗';
      return;
    }

    // 用 <pre> 顯示 JSON（老師說可用 <pre>）
    listOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    console.error(err);
    listOutput.textContent = 'Network Error';
  }
});

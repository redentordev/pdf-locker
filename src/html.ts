export const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PDF Locker</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0f0f13;
      color: #e4e4e7;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .container {
      width: 100%;
      max-width: 520px;
      padding: 2rem;
    }

    h1 {
      font-size: 1.75rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
      color: #fff;
    }

    .subtitle {
      color: #71717a;
      margin-bottom: 2rem;
      font-size: 0.9rem;
    }

    .drop-zone {
      border: 2px dashed #27272a;
      border-radius: 12px;
      padding: 2.5rem 1.5rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      background: #18181b;
      margin-bottom: 1.5rem;
    }

    .drop-zone:hover, .drop-zone.dragover {
      border-color: #6366f1;
      background: #1e1b4b;
    }

    .drop-zone.has-file {
      border-color: #22c55e;
      border-style: solid;
    }

    .drop-zone svg {
      width: 40px;
      height: 40px;
      margin-bottom: 0.75rem;
      color: #52525b;
    }

    .drop-zone.has-file svg { color: #22c55e; }

    .drop-zone p { color: #71717a; font-size: 0.85rem; }
    .drop-zone .file-name { color: #e4e4e7; font-weight: 500; font-size: 0.95rem; }

    #fileInput { display: none; }

    .mode-group {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .mode-option {
      flex: 1;
      position: relative;
    }

    .mode-option input { display: none; }

    .mode-option label {
      display: block;
      padding: 1rem;
      border: 1px solid #27272a;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s;
      background: #18181b;
    }

    .mode-option input:checked + label {
      border-color: #6366f1;
      background: #1e1b4b;
    }

    .mode-option label:hover {
      border-color: #3f3f46;
    }

    .mode-option .mode-title {
      font-weight: 600;
      font-size: 0.9rem;
      margin-bottom: 0.25rem;
    }

    .mode-option .mode-desc {
      color: #71717a;
      font-size: 0.75rem;
      line-height: 1.4;
    }

    .password-field {
      margin-bottom: 1.5rem;
      display: none;
    }

    .password-field.visible { display: block; }

    .password-field label {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      margin-bottom: 0.5rem;
      color: #a1a1aa;
    }

    .password-field input {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid #27272a;
      border-radius: 8px;
      background: #18181b;
      color: #e4e4e7;
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s;
    }

    .password-field input:focus {
      border-color: #6366f1;
    }

    .submit-btn {
      width: 100%;
      padding: 0.85rem;
      background: #6366f1;
      color: #fff;
      border: none;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .submit-btn:hover { background: #4f46e5; }

    .submit-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .submit-btn.loading {
      position: relative;
      color: transparent;
    }

    .submit-btn.loading::after {
      content: '';
      position: absolute;
      top: 50%; left: 50%;
      width: 20px; height: 20px;
      margin: -10px 0 0 -10px;
      border: 2px solid transparent;
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%) translateY(100px);
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 500;
      opacity: 0;
      transition: all 0.3s;
      z-index: 100;
    }

    .toast.show {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }

    .toast.error { background: #7f1d1d; color: #fca5a5; }
    .toast.success { background: #14532d; color: #86efac; }
  </style>
</head>
<body>
  <div class="container">
    <h1>PDF Locker</h1>
    <p class="subtitle">Protect your PDFs with passwords or restrict editing</p>

    <form id="form" method="post" enctype="multipart/form-data">
      <div class="drop-zone" id="dropZone">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
        <p id="dropText">Drop PDF here or click to browse</p>
      </div>
      <input type="file" id="fileInput" name="pdf" accept=".pdf,application/pdf">

      <div class="mode-group">
        <div class="mode-option">
          <input type="radio" name="mode" id="modeLock" value="lock" checked>
          <label for="modeLock">
            <div class="mode-title">Lock Only</div>
            <div class="mode-desc">Prevent editing, allow viewing. No password needed to open.</div>
          </label>
        </div>
        <div class="mode-option">
          <input type="radio" name="mode" id="modePassword" value="password">
          <label for="modePassword">
            <div class="mode-title">Password Protect</div>
            <div class="mode-desc">Require a password to open the PDF. Editing is also restricted.</div>
          </label>
        </div>
      </div>

      <div class="password-field" id="passwordField">
        <label for="userPassword">Password</label>
        <input type="password" id="userPassword" name="userPassword" placeholder="Enter password" autocomplete="off">
      </div>

      <button type="submit" class="submit-btn" id="submitBtn" disabled>Lock PDF</button>
    </form>
  </div>

  <div class="toast" id="toast"></div>

  <script>
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const dropText = document.getElementById('dropText');
    const form = document.getElementById('form');
    const submitBtn = document.getElementById('submitBtn');
    const passwordField = document.getElementById('passwordField');
    const modeRadios = document.querySelectorAll('input[name="mode"]');
    const toast = document.getElementById('toast');

    function showToast(msg, type) {
      toast.textContent = msg;
      toast.className = 'toast ' + type + ' show';
      setTimeout(() => toast.classList.remove('show'), 3000);
    }

    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      const files = e.dataTransfer.files;
      if (files.length && files[0].type === 'application/pdf') {
        fileInput.files = files;
        onFileSelected(files[0]);
      } else {
        showToast('Please drop a PDF file', 'error');
      }
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files.length) onFileSelected(fileInput.files[0]);
    });

    function onFileSelected(file) {
      dropText.innerHTML = '<span class="file-name">' + file.name + '</span>';
      dropZone.classList.add('has-file');
      submitBtn.disabled = false;
    }

    modeRadios.forEach(r => r.addEventListener('change', () => {
      passwordField.classList.toggle('visible', r.value === 'password' && r.checked);
    }));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const mode = document.querySelector('input[name="mode"]:checked').value;
      const password = document.getElementById('userPassword').value;

      if (mode === 'password' && !password) {
        showToast('Please enter a password', 'error');
        return;
      }

      submitBtn.classList.add('loading');
      submitBtn.disabled = true;

      const formData = new FormData(form);

      try {
        const res = await fetch('/lock', { method: 'POST', body: formData });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to process PDF');
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const disposition = res.headers.get('Content-Disposition') || '';
        const match = disposition.match(/filename="(.+?)"/);
        a.download = match ? match[1] : 'locked.pdf';
        a.href = url;
        a.click();
        URL.revokeObjectURL(url);
        showToast('PDF locked and downloaded!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
      }
    });
  </script>
</body>
</html>`;

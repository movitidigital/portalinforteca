/* ==========================================================
   HEADER.JS — Header unificado (Inforteca)
   ==========================================================
   MODO COMPLETO:    páginas com <header id="appHeader">
                     → injeta o header inteiro
   MODO COMPLEMENTAR: páginas com header custom (premiada.html)
                     → só injeta o modal de avatar
                     → escuta evento "perfilPronto" para atualizar
   ========================================================== */

(function () {
  'use strict';

  const SUPABASE_URL = 'https://zldugoqlcrzarpqvtaoh.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpsZHVnb3FsY3J6YXJwcXZ0YW9oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA0NTU5NzUsImV4cCI6MjEwNjAzMTk3NX0.wUzL7ZmMdoksTVC_PlIiT1nDkhJnf7l0UYMcY-NShWA';

  // 🚀 CORREÇÃO: Cria a instância global APENAS UMA VEZ
  if (!window.supabaseClient && window.supabase) {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  const sb = window.supabaseClient;

  const $ = (id) => document.getElementById(id);
  const escapeHTML = (s) => String(s || '').replace(/[&<>"']/g,
    m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  let _avatarUrlAtual = null;
  let _avatarArquivo = null;
  let _perfilHeader = null;
  let _userHeader = null;

  /* ==========================================================
     RENDER DO HEADER (modo completo)
     ========================================================== */
  function renderHeader(opts) {
    const header = $('appHeader');
    if (!header) return;

    const titulo      = opts.titulo      || 'Portal';
    const mostraBusca = opts.mostraBusca === true;
    const mostraNotif = opts.mostraNotif === true;

    header.className = 'h-16 md:h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 z-10 shrink-0';

    header.innerHTML = `
      <div class="flex md:hidden items-center gap-3">
        <button onclick="if(window.toggleSidebar) toggleSidebar();" class="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
          <i data-lucide="menu" class="w-6 h-6"></i>
        </button>
        <h2 id="headerTitle" class="text-lg font-bold text-[#000033]">${escapeHTML(titulo)}</h2>
      </div>

      <div class="flex items-center gap-4 ml-auto">

        ${mostraBusca ? `
          <button onclick="if(window.abrirBuscaGlobal) abrirBuscaGlobal();"
            class="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors">
            <i data-lucide="search" class="w-4 h-4"></i>
            <span class="text-xs font-bold">Buscar</span>
            <kbd class="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-mono text-slate-500">Ctrl K</kbd>
          </button>
        ` : ''}

        ${mostraNotif ? `
          <button class="relative p-2 text-slate-400 hover:text-[#0e8890] transition-colors rounded-full hover:bg-slate-50">
            <i data-lucide="bell" class="w-5 h-5"></i>
          </button>
        ` : ''}

        <div class="h-8 w-px bg-slate-200"></div>

        <div class="flex items-center gap-3">
          <div class="text-right hidden sm:block">
            <p id="userName" class="text-sm font-semibold text-slate-700 leading-none">Carregando...</p>
            <p id="userPerm" class="text-xs text-slate-500 mt-1">...</p>
          </div>

          <button onclick="abrirModalAvatar()" id="btnAbrirAvatar"
            class="relative w-10 h-10 rounded-full bg-[#0e8890]/10 border-2 border-[#0e8890]/20 hover:border-[#0e8890] flex items-center justify-center text-[#0e8890] font-bold overflow-hidden transition-all hover:scale-105 hover:shadow-lg group"
            title="Alterar foto de perfil">
            <i data-lucide="user" id="headerAvatarIcone" class="w-5 h-5"></i>
            <img id="headerAvatarImg" src="" alt="Foto de perfil" class="hidden absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <i data-lucide="camera" class="w-4 h-4 text-white"></i>
            </div>
          </button>
        </div>
      </div>
    `;

    if (!$('modalAvatar')) {
      document.body.insertAdjacentHTML('beforeend', MODAL_AVATAR_HTML);
    }

    if (window.lucide) window.lucide.createIcons();
  }

  /* ==========================================================
     MODAL DE AVATAR
     ========================================================== */
  const MODAL_AVATAR_HTML = `
    <div id="modalAvatar" class="fixed inset-0 z-[70] hidden bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div class="bg-gradient-to-r from-[#000033] to-[#0e8890] px-6 py-5 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              <i data-lucide="camera" class="w-5 h-5 text-white"></i>
            </div>
            <div>
              <h3 class="text-white font-black text-sm uppercase tracking-wide">Foto de Perfil</h3>
              <p class="text-[10px] text-white/70 font-bold">JPG, PNG ou WebP · até 2 MB</p>
            </div>
          </div>
          <button onclick="fecharModalAvatar()" class="text-white/70 hover:text-white transition-colors">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="p-6">
          <div class="flex flex-col items-center mb-5">
            <div class="relative group">
              <div id="avatarPreview" class="w-32 h-32 rounded-full bg-[#0e8890]/10 border-4 border-white shadow-xl flex items-center justify-center overflow-hidden">
                <i data-lucide="user" class="w-14 h-14 text-[#0e8890]"></i>
              </div>
              <button id="avatarBtnRemover" onclick="removerFotoPerfil()"
                class="hidden absolute -top-1 -right-1 w-8 h-8 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-110">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
            <p id="avatarNomeUser" class="mt-3 text-sm font-black text-slate-800">—</p>
            <p id="avatarPermUser" class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">—</p>
          </div>

          <input type="file" id="avatarInput" accept="image/*" class="hidden" onchange="onFotoSelecionada(this)">

          <div class="space-y-2">
            <button onclick="document.getElementById('avatarInput').click()"
              class="w-full flex items-center justify-center gap-2 bg-[#0e8890] hover:bg-[#0b6c72] text-white py-3 rounded-xl text-sm font-black uppercase tracking-wide shadow-sm transition-colors">
              <i data-lucide="upload" class="w-4 h-4"></i>
              <span id="avatarBtnTexto">Escolher Foto</span>
            </button>

            <button id="avatarBtnSalvar" onclick="salvarFotoPerfil()"
              class="hidden w-full items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl text-sm font-black uppercase tracking-wide shadow-sm transition-colors">
              <i data-lucide="check" class="w-4 h-4"></i>
              Salvar Foto
            </button>
          </div>

          <div id="avatarAlert" class="hidden text-xs p-3 rounded-xl border font-medium mt-4"></div>

          <p class="text-[10px] text-slate-400 text-center mt-4 leading-relaxed">
            💡 Dica: use uma foto quadrada e bem iluminada.
          </p>
        </div>
      </div>
    </div>
  `;

  /* ==========================================================
     CARREGA PERFIL + AVATAR (com retry inteligente)
     ========================================================== */
  async function carregarPerfilHeader() {
    if (!sb) return;

    try {
      // 1) Sempre pega a sessão (com retry)
      let session = null;
      for (let i = 0; i < 30; i++) {
        const { data } = await sb.auth.getSession();
        if (data?.session) { session = data.session; break; }
        await new Promise(r => setTimeout(r, 100));
      }
      if (!session) return;

      _userHeader = session.user;

      // 2) SEMPRE busca perfil direto do banco (ignora window.state)
      const { data: perfil, error } = await sb
        .from('perfis')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (error) console.warn('[Header] Erro ao buscar perfil:', error);
      if (!perfil) { console.warn('[Header] Perfil não encontrado'); return; }

      _perfilHeader = perfil;

      // 3) Atualiza nome + permissão
      const nome = perfil?.nome_completo || session.user.email || 'Usuário';
      const perm = perfil?.permissao || 'Operador';

      const elNome = $('userName');
      const elPerm = $('userPerm');
      if (elNome) elNome.textContent = nome;
      if (elPerm) elPerm.textContent = perm;

       const elSideNome = $('sidebarUserName');
const elSidePerm = $('sidebarUserPerm');
if (elSideNome) elSideNome.textContent = nome;
if (elSidePerm) elSidePerm.textContent = perm;

      // 4) Atualiza avatar
      atualizarAvatarUI(perfil?.avatar_url || null);

      console.log('[Header] Perfil carregado:', { nome, perm, avatar: perfil?.avatar_url });
    } catch (e) {
      console.warn('[Header] Falha ao carregar perfil:', e);
    }
  }

  /* ==========================================================
     AVATAR — UI
     ========================================================== */
function atualizarAvatarUI(url) {
  _avatarUrlAtual = url || null;
  [
    { img: $('headerAvatarImg'), icone: $('headerAvatarIcone') },
    { img: $('sidebarAvatarImg'), icone: $('sidebarAvatarIcone') }
  ].forEach(({ img, icone }) => {
    if (!img || !icone) return;
    if (url) {
      img.src = url;
      img.classList.remove('hidden');
      icone.classList.add('hidden');
    } else {
      img.src = '';
      img.classList.add('hidden');
      icone.classList.remove('hidden');
    }
  });
}

  function renderPreviewAvatar(url) {
    const box = $('avatarPreview');
    if (!box) return;
    if (url) {
      box.innerHTML = `<img src="${escapeHTML(url)}" alt="Avatar" class="w-full h-full object-cover">`;
      $('avatarBtnRemover')?.classList.remove('hidden');
    } else {
      box.innerHTML = `<i data-lucide="user" class="w-14 h-14 text-[#0e8890]"></i>`;
      $('avatarBtnRemover')?.classList.add('hidden');
    }
    if (window.lucide) window.lucide.createIcons();
  }

  /* ==========================================================
     AVATAR — FUNÇÕES PÚBLICAS
     ========================================================== */
  window.abrirModalAvatar = function () {
    const m = $('modalAvatar');
    if (!m) return;

    _avatarArquivo = null;
    $('avatarInput').value = '';
    $('avatarAlert').classList.add('hidden');
    $('avatarBtnSalvar').classList.add('hidden');
    $('avatarBtnSalvar').classList.remove('flex');
    $('avatarBtnTexto').textContent = 'Escolher Foto';

    $('avatarNomeUser').textContent = _perfilHeader?.nome_completo || 'Usuário';
    $('avatarPermUser').textContent = _perfilHeader?.permissao || 'Operador';

    renderPreviewAvatar(_avatarUrlAtual);
    m.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  };

  window.fecharModalAvatar = function () {
    $('modalAvatar')?.classList.add('hidden');
    _avatarArquivo = null;
  };

  window.onFotoSelecionada = function (input) {
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      mostrarAlertaAvatar('❌ O arquivo precisa ser uma imagem (JPG, PNG ou WebP).', 'red');
      input.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      mostrarAlertaAvatar('❌ Imagem muito grande. Máximo 2 MB.', 'red');
      input.value = '';
      return;
    }

    _avatarArquivo = file;

    const reader = new FileReader();
    reader.onload = (e) => {
      const box = $('avatarPreview');
      if (box) box.innerHTML = `<img src="${e.target.result}" alt="Preview" class="w-full h-full object-cover">`;
      $('avatarBtnRemover')?.classList.remove('hidden');
      $('avatarBtnTexto').textContent = 'Escolher outra foto';
      $('avatarBtnSalvar').classList.remove('hidden');
      $('avatarBtnSalvar').classList.add('flex');
      $('avatarAlert').classList.add('hidden');
      if (window.lucide) window.lucide.createIcons();
    };
    reader.readAsDataURL(file);
  };

  window.salvarFotoPerfil = async function () {
    if (!_avatarArquivo || !sb || !_userHeader) return;

    const btn = $('avatarBtnSalvar');
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i> Enviando…`;
    if (window.lucide) window.lucide.createIcons();

    try {
      const userId = _userHeader.id;
      const ext = (_avatarArquivo.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${userId}/${Date.now()}.${ext}`;

      const { error: errUpload } = await sb.storage
        .from('avatars')
        .upload(path, _avatarArquivo, {
          cacheControl: '3600',
          upsert: false,
          contentType: _avatarArquivo.type,
        });
      if (errUpload) throw new Error('Erro no upload: ' + errUpload.message);

      const { data: { publicUrl } } = sb.storage.from('avatars').getPublicUrl(path);

      const { data: rpcData, error: errRpc } = await sb.rpc('atualizar_avatar', { p_url: publicUrl });
      if (errRpc) throw errRpc;
      if (!rpcData?.success) throw new Error(rpcData?.erro || 'Erro ao salvar no perfil');

      if (_perfilHeader) _perfilHeader.avatar_url = publicUrl;
      if (window.state?.perfil) window.state.perfil.avatar_url = publicUrl;

      atualizarAvatarUI(publicUrl);
      renderPreviewAvatar(publicUrl);

      mostrarAlertaAvatar('✅ Foto atualizada com sucesso!', 'emerald');

      setTimeout(() => window.fecharModalAvatar(), 1500);
    } catch (err) {
      console.error('[Avatar]', err);
      mostrarAlertaAvatar('❌ ' + err.message, 'red');
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i> Salvar Foto`;
      if (window.lucide) window.lucide.createIcons();
    }
  };

  window.removerFotoPerfil = async function () {
    if (!_avatarUrlAtual || !sb) return;
    if (!confirm('Remover sua foto de perfil?\n\nVocê voltará a usar o ícone genérico.')) return;

    const btn = $('avatarBtnRemover');
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i>`;
    if (window.lucide) window.lucide.createIcons();

    try {
      const { data: rpcData, error: errRpc } = await sb.rpc('remover_avatar');
      if (errRpc) throw errRpc;
      if (!rpcData?.success) throw new Error(rpcData?.erro || 'Erro ao remover');

      try {
        const path = _avatarUrlAtual.split('/avatars/')[1]?.split('?')[0];
        if (path) await sb.storage.from('avatars').remove([path]);
      } catch (e) { console.warn('[Avatar] Não apagou arquivo:', e); }

      if (_perfilHeader) _perfilHeader.avatar_url = null;
      if (window.state?.perfil) window.state.perfil.avatar_url = null;

      atualizarAvatarUI(null);
      renderPreviewAvatar(null);

      mostrarAlertaAvatar('✅ Foto removida.', 'emerald');
      setTimeout(() => window.fecharModalAvatar(), 1200);
    } catch (err) {
      console.error('[Avatar]', err);
      mostrarAlertaAvatar('❌ ' + err.message, 'red');
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="trash-2" class="w-4 h-4"></i>`;
      if (window.lucide) window.lucide.createIcons();
    }
  };

  function mostrarAlertaAvatar(msg, cor) {
    const box = $('avatarAlert');
    if (!box) return;
    const cores = {
      red:     'bg-red-50 border-red-200 text-red-600',
      emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      amber:   'bg-amber-50 border-amber-200 text-amber-700',
    };
    box.textContent = msg;
    box.className = `text-xs p-3 rounded-xl border font-medium mt-4 ${cores[cor] || cores.red}`;
    box.classList.remove('hidden');
  }

  /* ==========================================================
     EVENTO "perfilPronto" — páginas custom avisam quando o perfil chegou
     ========================================================== */
  window.addEventListener('perfilPronto', (e) => {
    const perfil = e.detail?.perfil;
    const user = e.detail?.user;

    if (!perfil) return;

    console.log('[Header] Evento perfilPronto recebido:', perfil);

    _perfilHeader = perfil;
    if (user) _userHeader = user;

    // Atualiza nome + permissão
    const elNome = $('userName');
    const elPerm = $('userPerm');
    if (elNome) elNome.textContent = perfil.nome_completo || user?.email || 'Usuário';
    if (elPerm) elPerm.textContent = perfil.permissao || 'Operador';

    // Atualiza avatar (header clicável)
    atualizarAvatarUI(perfil.avatar_url || null);
  });

  /* ==========================================================
     FECHAR MODAL — clique fora / ESC
     ========================================================== */
  document.addEventListener('click', (e) => {
    const modal = $('modalAvatar');
    if (!modal || modal.classList.contains('hidden')) return;
    if (e.target === modal) window.fecharModalAvatar();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('modalAvatar')?.classList.contains('hidden')) {
      window.fecharModalAvatar();
    }
  });

  /* ==========================================================
     BOOT
     ========================================================== */
  function boot() {
    const header = $('appHeader');

    // ─────────────────────────────────────────────
    // MODO COMPLETO: injeta o header inteiro
    // ─────────────────────────────────────────────
    if (header) {
      renderHeader({
        titulo:      header.dataset.title || 'Portal',
        mostraBusca: header.dataset.search === 'true',
        mostraNotif: header.dataset.notif === 'true',
      });

      [200, 600, 1200, 2500].forEach((delay) => {
        setTimeout(carregarPerfilHeader, delay);
      });
      return;
    }

    // ─────────────────────────────────────────────
    // MODO COMPLEMENTAR: só injeta o modal de avatar
    // (usado em páginas com header custom, tipo premiada.html)
    // ─────────────────────────────────────────────
    if (!$('modalAvatar')) {
      document.body.insertAdjacentHTML('beforeend', MODAL_AVATAR_HTML);
      if (window.lucide) window.lucide.createIcons();
    }

    [300, 800, 1500, 2500].forEach((delay) => {
      setTimeout(carregarPerfilHeader, delay);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  setTimeout(boot, 200);
})();


// Mapeamento de qual módulo cada página pertence
function getModuloDaPagina() {
  const path = window.location.pathname;
  if (path.includes('metas.html')) return 'metas';
  if (path.includes('dashboard.html') || path === '/' || path.includes('index.html')) return 'dashboard';
  if (path.includes('financeiro.html') || path.includes('conciliacao.html')) return 'conciliacao'; // Ajuste conforme seus nomes
  // Adicione as outras páginas aqui:
  // if (path.includes('faturas.html')) return 'faturas';
  return null; 
}

async function guardiaoDeAcesso() {
  // 🚀 CORREÇÃO: Usa a conexão global que já foi criada no topo do header.js
  const supabaseClient = window.supabaseClient;
  
  if (!supabaseClient) {
    console.warn('[Acesso] Supabase não inicializado.');
    return;
  }

  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) { window.location.href = 'index.html'; return; }

  // Busca dados do usuário
  const { data: perfil } = await supabaseClient.from('perfis').select('*').eq('id', session.user.id).single();
  const { data: cargos } = await supabaseClient.from('cargos').select('*');
  const meuCargo = (cargos || []).find(c => c.id === perfil?.cargo_id);
  const isAdmin = meuCargo?.is_admin === true;

  let perms = {};
  const modulosSistema = ['dashboard','clientes','portabilidades','faturas','suspensoes','gestao','conciliacao','espelho','politicas','prospeccao','metas'];

  if (isAdmin) {
    modulosSistema.forEach(m => perms[m] = 'editar');
  } else {
    const cargoPerms = meuCargo ? (await supabaseClient.from('cargo_permissoes').select('*').eq('cargo_id', meuCargo.id)).data || [] : [];
    const userPerms = (await supabaseClient.from('usuario_permissoes').select('*').eq('user_id', session.user.id)).data || [];

    modulosSistema.forEach(m => {
      const ov = userPerms.find(o => o.modulo === m);
      if (ov) { perms[m] = ov.nivel; return; }
      const cp = cargoPerms.find(p => p.modulo === m);
      perms[m] = cp ? cp.nivel : 'nenhum';
    });
  }

  // 1. ESCONDE OS ITENS DO MENU (Se o menu já tiver sido renderizado)
  setTimeout(() => {
    modulosSistema.forEach(m => {
      if (perms[m] === 'nenhum' && m !== 'dashboard') {
        const menuItem = document.querySelector(`.nav-item[data-nav="${m}"]`);
        if (menuItem) menuItem.style.display = 'none'; // Oculta o botão
      }
    });
  }, 100);

  // 2. BLOQUEIO DE PÁGINA (Segurança Máxima)
  const paginaAtual = getModuloDaPagina();
  if (paginaAtual && perms[paginaAtual] === 'nenhum') {
    // Se o cara digitou a URL e não tem acesso, destruímos a tela e mostramos o bloqueio
    document.body.innerHTML = `
      <div style="font-family:'Inter',sans-serif;background:#f4f7f6;height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;">
        <div style="background:#fff;border:1px solid #fecaca;border-radius:16px;padding:48px 32px;text-align:center;max-width:480px;box-shadow:0 4px 12px rgba(0,0,0,0.04);">
          <div style="width:64px;height:64px;background:#fef2f2;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <h2 style="font-size:18px;font-weight:900;color:#0f172a;margin:0 0 8px;">Acesso Bloqueado</h2>
          <p style="font-size:14px;color:#64748b;margin:0 0 20px;">Você não tem permissão para visualizar esta página.</p>
          <a href="dashboard.html" style="display:inline-block;background:#0f172a;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">Voltar ao Início</a>
        </div>
      </div>`;
    return;
  }

  // 3. TUDO CERTO: MOSTRA A TELA SUAVEMENTE
  // 🚀 CORREÇÃO: Só tenta remover a classe se o body existir
  if (document.body) {
    document.body.classList.remove('auth-loading');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('auth-loading');
  setTimeout(guardiaoDeAcesso, 50); 
});

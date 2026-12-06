/* ============================================================
   SIDEBAR COMPARTILHADA — PORTAL INFORTECA
   Fonte única do menu. Qualquer alteração aqui reflete em
   TODAS as páginas que incluírem <script src="sidebar.js"></script>
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     CONFIGURAÇÃO DO MENU
     Para adicionar/remover módulos, edite APENAS este array.
     ============================================================ */
  const ITENS_MENU = [
    // Views internas do dashboard (abrem como aba dentro do dashboard.html)
    { key: 'dashboard',      tipo: 'view', viewId: 'dashboard',      icon: 'layout-dashboard', label: 'Dashboard' },
    { key: 'clientes',       tipo: 'view', viewId: 'clientes',       icon: 'search',           label: 'Clientes TIM' },
    { key: 'portabilidades', tipo: 'view', viewId: 'portabilidades', icon: 'arrow-left-right', label: 'Portabilidades' },
    { key: 'faturas',        tipo: 'view', viewId: 'faturas',        icon: 'file-text',        label: 'Faturas' },
    { key: 'suspensoes',     tipo: 'view', viewId: 'suspensoes',     icon: 'shield-alert',     label: 'Gestão de Acessos',    badge: 'badgeSuspensoes' },
    { key: 'gestao',         tipo: 'view', viewId: 'gestao',         icon: 'file-check-2',     label: 'Gestão de Clientes',   badge: 'badgeGestao' },

    // 🆕 MÓDULO FINANCEIRO
    { key: 'conciliacao',    tipo: 'view', viewId: 'conciliacao',    icon: 'file-search',      label: 'Conciliação TIM' },
    { key: 'espelho',        tipo: 'view', viewId: 'espelho',        icon: 'receipt',          label: 'Meu Espelho' },
    { key: 'politicas',      tipo: 'view', viewId: 'politicas',      icon: 'settings-2',       label: 'Políticas de Comissão' },
    { key: 'relatorios',     tipo: 'page', url: 'relatorios.html',   icon: 'bar-chart-3',      label: 'Relatórios' },

    // Páginas externas (HTML separado)
    { key: 'prospeccao',     tipo: 'page', url: 'prospeccao.html',   icon: 'users',            label: 'Prospecção' },
    { key: 'treinamento',    tipo: 'page', url: 'treinamento.html',  icon: 'graduation-cap',   label: 'Central de Treinamento' },
    { key: 'premiada',       tipo: 'page', url: 'premiada.html',     icon: 'trophy',           label: 'Inforteca Premiada' },
    { key: 'metas',          tipo: 'page', url: 'metas.html',        icon: 'target',           label: 'Acompanhamento de Metas' },
    { key: 'usuarios',       tipo: 'page', url: 'usuarios.html',     icon: 'user-cog',         label: 'Gestão de Usuários' },
  ];

  /* ============================================================
     CSS INJETADO (collapse + liquid cutout + PWA bottom bar)
     ============================================================ */
  const CSS = `
    #sidebar { 
      transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1); 
      overflow-x: hidden; 
      background: linear-gradient(180deg, #000033 0%, #040d3a 100%);
    }
    #sidebar.collapsed { width: 76px !important; }
    #sidebar.collapsed .nav-label,
    #sidebar.collapsed .sidebar-profile-text,
    #sidebar.collapsed .menu-section-title,
    #sidebar.collapsed .logout-label { display: none !important; }
    
    #sidebar.collapsed #sidebarProfileBox { padding-top: 1.25rem; padding-bottom: 1.25rem; }
    #sidebar.collapsed #sidebarAvatarRing { width: 42px; height: 42px; padding: 2px; }
    #sidebar.collapsed .nav-item { 
      justify-content: center; 
      padding-left: 0; 
      padding-right: 0; 
      margin-left: 8px;
      margin-right: 8px;
      border-radius: 12px !important;
    }
    #sidebar.collapsed .nav-item.nav-item-cutout::before,
    #sidebar.collapsed .nav-item.nav-item-cutout::after { display: none; }
    #sidebar.collapsed #badgeSuspensoes,
    #sidebar.collapsed #badgeGestao { right: 4px; top: 2px; transform: scale(0.85); }
    #sidebar.collapsed .logout-btn { justify-content: center; padding-left: 0; padding-right: 0; }
    #sidebar.collapsed #sidebarToggleIcon { transform: rotate(180deg); }

    /* Anel estilo Instagram na foto */
    .insta-ring-sidebar {
      width: 82px;
      height: 82px;
      padding: 3px;
      border-radius: 9999px;
      background: conic-gradient(from 140deg, #008d95, #10b981, #38bdf8, #0e8890, #008d95);
      box-shadow: 0 8px 20px rgba(14, 136, 144, 0.35);
      transition: all 0.25s ease;
    }

    /* Aba ativa recortada (Liquid Cutout) */
    .nav-item-cutout {
      position: relative;
      background-color: #f4f7f6 !important;
      color: #000033 !important;
      font-weight: 800 !important;
      border-radius: 9999px 0 0 9999px !important;
      margin-left: 12px;
      padding-right: 16px;
      box-shadow: -4px 4px 12px rgba(0, 0, 0, 0.12);
    }
    .nav-item-cutout i, .nav-item-cutout svg {
      color: #0e8890 !important;
    }
    .nav-item-cutout::before,
    .nav-item-cutout::after {
      content: "";
      position: absolute;
      right: 0;
      width: 18px;
      height: 18px;
      background: transparent;
      pointer-events: none;
    }
    .nav-item-cutout::before {
      top: -18px;
      border-bottom-right-radius: 18px;
      box-shadow: 5px 5px 0 5px #f4f7f6;
    }
    .nav-item-cutout::after {
      bottom: -18px;
      border-top-right-radius: 18px;
      box-shadow: 5px -5px 0 5px #f4f7f6;
    }
  `;

  /* ============================================================
     HELPERS
     ============================================================ */
  function injectCSS() {
    if (document.getElementById('_sidebarCSS')) return;
    const style = document.createElement('style');
    style.id = '_sidebarCSS';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function getCurrentPage() {
    const path = window.location.pathname.split('/').pop();
    return path || 'dashboard.html';
  }

  function getCurrentHash() {
    return window.location.hash.replace('#', '').trim();
  }

  function isItemActive(item) {
    const page = getCurrentPage();
    const hash = getCurrentHash();

    if (item.tipo === 'view') {
      const isDashboard = (page === 'dashboard.html' || page === '' || page === 'index.html');
      if (!isDashboard) return false;
      if (!hash) return item.viewId === 'dashboard';
      return item.viewId === hash;
    }
    return page === item.url;
  }

  /* ============================================================
     BUILDERS DE HTML (Perfil Centralizado + Cutout + PWA Bar)
     ============================================================ */
  function buildBrandingHTML() {
    return `
      <div id="sidebarProfileBox" class="relative flex flex-col items-center text-center pt-7 pb-5 px-4 border-b border-white/10 shrink-0 transition-all">
        <!-- Botão recolher no canto superior direito -->
        <button id="sidebarToggle" onclick="window.toggleSidebarCollapse && window.toggleSidebarCollapse()"
          class="hidden md:flex absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Recolher / expandir menu">
          <i data-lucide="panel-left-close" id="sidebarToggleIcon" class="w-4 h-4"></i>
        </button>

        <!-- Avatar Clicável com Anel Gradiente -->
        <button onclick="if(window.abrirModalAvatar) abrirModalAvatar();" title="Alterar foto de perfil"
          id="sidebarAvatarRing" class="insta-ring-sidebar relative group cursor-pointer hover:scale-105">
          <div class="w-full h-full rounded-full bg-[#0a194e] border-2 border-[#000033] overflow-hidden flex items-center justify-center relative">
            <i data-lucide="user" id="sidebarAvatarIcone" class="w-8 h-8 text-teal-300"></i>
            <img id="sidebarAvatarImg" src="" alt="Perfil" class="hidden absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <i data-lucide="camera" class="w-4 h-4 text-white"></i>
            </div>
          </div>
        </button>

        <!-- Nome, Cargo e Marca -->
        <div class="sidebar-profile-text mt-3 w-full min-w-0">
          <h2 id="sidebarUserName" class="text-sm font-black tracking-wide text-white truncate">Carregando...</h2>
          <p id="sidebarUserPerm" class="text-[11px] text-teal-300/90 font-semibold truncate mt-0.5">...</p>
          <div class="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10">
            <img src="/LOGOINFORTECATIM2026.png" alt="TIM" class="h-3 w-auto object-contain" onerror="this.style.display='none'">
            <span class="text-[9px] font-black uppercase tracking-widest text-slate-300">Inforteca TIM</span>
          </div>
        </div>
      </div>`;
  }

  function buildMenuItemHTML(item) {
    const ativo = isItemActive(item);
    const baseClasses = 'nav-item w-full flex items-center gap-3 px-4 py-2.5 transition-all cursor-pointer';
    const classes = ativo
      ? `${baseClasses} nav-item-cutout`
      : `${baseClasses} text-slate-300 hover:text-white hover:bg-white/10 rounded-l-full ml-3`;

    const badgeHTML = item.badge
      ? `<span id="${item.badge}" class="hidden absolute top-1.5 right-3 bg-red-500 text-white text-[9px] font-bold w-5 h-5 rounded-full items-center justify-center">0</span>`
      : '';

    const posClass = item.badge ? ' relative' : '';
    const labelSpan = `<span class="nav-label text-xs tracking-wide truncate">${item.label}</span>`;

    if (item.tipo === 'view') {
      const page = getCurrentPage();
      const isDashboard = (page === 'dashboard.html' || page === '' || page === 'index.html');

      if (isDashboard) {
        return `
          <button data-nav="${item.key}" onclick="if(window.navegar){window.navegar('${item.viewId}')}; if(window.atualizarSidebarAtiva){window.atualizarSidebarAtiva('${item.key}')}"
            class="${classes}${posClass}">
            <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
            ${labelSpan}
            ${badgeHTML}
          </button>`;
      }
      return `
        <a href="dashboard.html#${item.viewId}" data-nav="${item.key}"
          class="${classes}${posClass}">
          <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
          ${labelSpan}
          ${badgeHTML}
        </a>`;
    }

    return `
      <a href="${item.url}" data-nav="${item.key}"
        class="${classes}${posClass}">
        <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
        ${labelSpan}
        ${badgeHTML}
      </a>`;
  }

  function buildMenuHTML() {
    return `
      <nav class="py-4 space-y-1 flex-1 overflow-y-auto overflow-x-hidden">
        <p class="menu-section-title px-5 text-[10px] font-black text-slate-400/80 uppercase tracking-widest mb-2">Menu Principal</p>
        ${ITENS_MENU.map(buildMenuItemHTML).join('')}
      </nav>`;
  }

  function buildFooterHTML() {
    return `
      <div class="p-3 border-t border-white/10 shrink-0">
        <button onclick="if(window.terminarSessao) window.terminarSessao()"
          class="logout-btn w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          title="Sair do sistema">
          <i data-lucide="log-out" class="w-4 h-4 shrink-0"></i>
          <span class="logout-label text-xs font-bold tracking-wide">Sair</span>
        </button>
      </div>`;
  }

  function buildMobilePWANavHTML() {
    const mobilePrincipais = ['dashboard', 'clientes', 'portabilidades', 'faturas'];
    const labelsCurtos = { dashboard: 'Início', clientes: 'Clientes', portabilidades: 'Portab.', faturas: 'Faturas' };
    const page = getCurrentPage();
    const isDashboard = (page === 'dashboard.html' || page === '' || page === 'index.html');

    return `
      <!-- 📱 BARRA INFERIOR FIXA PWA -->
      <nav id="mobileBottomNav" class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-1 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(0,0,51,0.08)]">
        <div class="grid grid-cols-5 items-center">
          ${ITENS_MENU.filter(i => mobilePrincipais.includes(i.key)).map(item => {
            const ativo = isItemActive(item);
            const acao = isDashboard
              ? `onclick="if(window.navegar){window.navegar('${item.viewId}')}; if(window.atualizarSidebarAtiva){window.atualizarSidebarAtiva('${item.key}')}"`
              : `onclick="window.location.href='dashboard.html#${item.viewId}'"`;
            return `
              <button ${acao} data-mobile-nav="${item.key}"
                class="flex flex-col items-center justify-center py-1 transition-colors ${ativo ? 'text-[#0e8890]' : 'text-slate-400'}">
                <div class="p-1.5 rounded-xl ${ativo ? 'bg-[#0e8890]/12' : ''}">
                  <i data-lucide="${item.icon}" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-black mt-0.5">${labelsCurtos[item.key]}</span>
              </button>`;
          }).join('')}
          <button onclick="document.getElementById('mobileDrawerMais').classList.remove('hidden')"
            class="flex flex-col items-center justify-center py-1 text-slate-400 hover:text-[#000033]">
            <div class="p-1.5 rounded-xl">
              <i data-lucide="layout-grid" class="w-5 h-5"></i>
            </div>
            <span class="text-[10px] font-black mt-0.5">Mais</span>
          </button>
        </div>
      </nav>

      <!-- 📱 GAVETA COMPLETA DE MÓDULOS NO CELULAR -->
      <div id="mobileDrawerMais" class="md:hidden hidden fixed inset-0 z-50 bg-[#000033]/60 backdrop-blur-sm"
        onclick="if(event.target===this) this.classList.add('hidden')">
        <div class="absolute bottom-0 inset-x-0 bg-white rounded-t-3xl p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] max-h-[82vh] overflow-y-auto shadow-2xl">
          <div class="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4"></div>
          <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <span class="text-xs font-black uppercase tracking-widest text-[#000033]">Todos os Módulos</span>
            <button onclick="if(window.terminarSessao) window.terminarSessao()"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-black">
              <i data-lucide="log-out" class="w-3.5 h-3.5"></i> Sair
            </button>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            ${ITENS_MENU.map(item => {
              const hrefAttr = item.tipo === 'view'
                ? (isDashboard
                    ? `onclick="if(window.navegar){window.navegar('${item.viewId}')}; if(window.atualizarSidebarAtiva){window.atualizarSidebarAtiva('${item.key}')}; document.getElementById('mobileDrawerMais').classList.add('hidden');"`
                    : `onclick="window.location.href='dashboard.html#${item.viewId}'"`)
                : `onclick="window.location.href='${item.url}'"`;
              return `
                <button ${hrefAttr} data-drawer-nav="${item.key}"
                  class="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 hover:bg-[#0e8890]/10 border border-slate-200/80 text-left">
                  <div class="w-8 h-8 rounded-xl bg-[#000033] text-teal-300 flex items-center justify-center shrink-0">
                    <i data-lucide="${item.icon}" class="w-4 h-4"></i>
                  </div>
                  <span class="text-xs font-bold text-[#000033] leading-tight">${item.label}</span>
                </button>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  function render() {
    const aside = document.getElementById('sidebar');
    if (!aside) return;

    // Desktop exibe a sidebar completa; Mobile oculta e usa a barra inferior PWA
    aside.className = 'hidden md:flex flex-col justify-between w-64 min-h-screen text-white shrink-0 select-none z-30 shadow-2xl';

    aside.innerHTML = `
      <div class="flex flex-col flex-1 min-h-0">
        ${buildBrandingHTML()}
        ${buildMenuHTML()}
      </div>
      ${buildFooterHTML()}
    `;

    // Injeta a barra inferior PWA no body uma única vez
    if (!document.getElementById('mobileBottomNav')) {
      document.body.insertAdjacentHTML('beforeend', buildMobilePWANavHTML());
    }

    aplicarEstadoSidebarInicial();

    if (window.lucide && window.lucide.createIcons) {
      window.lucide.createIcons();
    }
  }

  // Atualiza visualmente o recorte líquido ao clicar nas abas sem recarregar
  window.atualizarSidebarAtiva = function(keyAtiva) {
    document.querySelectorAll('#sidebar .nav-item').forEach(el => {
      const ativo = el.dataset.nav === keyAtiva;
      el.className = `nav-item w-full flex items-center gap-3 px-4 py-2.5 transition-all cursor-pointer relative ${
        ativo ? 'nav-item-cutout' : 'text-slate-300 hover:text-white hover:bg-white/10 rounded-l-full ml-3'
      }`;
    });
    document.querySelectorAll('#mobileBottomNav [data-mobile-nav]').forEach(el => {
      const ativo = el.dataset.mobileNav === keyAtiva;
      el.className = `flex flex-col items-center justify-center py-1 transition-colors ${ativo ? 'text-[#0e8890]' : 'text-slate-400'}`;
      const box = el.querySelector('div');
      if (box) box.className = `p-1.5 rounded-xl ${ativo ? 'bg-[#0e8890]/12' : ''}`;
    });
  };

  /* ============================================================
     COLLAPSE
     ============================================================ */
  const SIDEBAR_KEY = 'inforteca_sidebar_collapsed';

  function aplicarEstadoSidebar(colapsado) {
    const s = document.getElementById('sidebar');
    if (!s) return;
    if (colapsado) s.classList.add('collapsed');
    else s.classList.remove('collapsed');
    document.documentElement.style.setProperty('--sidebar-width', colapsado ? '76px' : '256px');
  }

  function toggleSidebarCollapse() {
    const s = document.getElementById('sidebar');
    if (!s) return;
    const vaiColapsar = !s.classList.contains('collapsed');
    aplicarEstadoSidebar(vaiColapsar);
    localStorage.setItem(SIDEBAR_KEY, vaiColapsar ? '1' : '0');
    if (window.lucide) window.lucide.createIcons();
  }

  function aplicarEstadoSidebarInicial() {
    const saved = localStorage.getItem(SIDEBAR_KEY);
    const w = window.innerWidth;
    if (saved === null) { aplicarEstadoSidebar(w < 1280); return; }
    if (w < 900) aplicarEstadoSidebar(true);
    else aplicarEstadoSidebar(saved === '1');
  }

  /* ============================================================
     MOBILE — toggle do aside
     ============================================================ */
  function toggleSidebar() {
    const s = document.getElementById('sidebar');
    if (!s) return;
    s.classList.toggle('hidden');
    s.classList.toggle('absolute');
    s.classList.toggle('inset-y-0');
    s.classList.toggle('z-40');
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    injectCSS();
    render();

    let _timer;
    window.addEventListener('resize', () => {
      clearTimeout(_timer);
      _timer = setTimeout(aplicarEstadoSidebarInicial, 150);
    });
  }

  window.renderSidebar = render;
  window.toggleSidebarCollapse = toggleSidebarCollapse;
  window.toggleSidebar = window.toggleSidebar || toggleSidebar;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ============================================================
   VERIFICAÇÃO DE PERMISSÕES E PERFIL DO MENU
   ============================================================ */
async function aplicarPermissoesMenu() {
  if (typeof supabaseClient === 'undefined') {
    setTimeout(aplicarPermissoesMenu, 50);
    return;
  }

  try {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) return;

    const { data: perfil } = await supabaseClient.from('perfis').select('*').eq('id', session.user.id).single();

    // Preenche nome, cargo e avatar na sidebar em todas as páginas
    const elNome = document.getElementById('sidebarUserName');
    const elPerm = document.getElementById('sidebarUserPerm');
    const elImg  = document.getElementById('sidebarAvatarImg');
    const elIcon = document.getElementById('sidebarAvatarIcone');

    if (elNome) elNome.textContent = perfil?.nome_completo || session.user.email;
    if (elPerm) elPerm.textContent = perfil?.permissao || 'Operador';
    if (perfil?.avatar_url && elImg && elIcon) {
      elImg.src = perfil.avatar_url;
      elImg.classList.remove('hidden');
      elIcon.classList.add('hidden');
    }

    const { data: cargos } = await supabaseClient.from('cargos').select('*');
    const meuCargo = (cargos || []).find(c => c.id === perfil?.cargo_id);
    if (meuCargo?.is_admin === true) return;

    const cargoPerms = meuCargo ? (await supabaseClient.from('cargo_permissoes').select('*').eq('cargo_id', meuCargo.id)).data || [] : [];
    const userPerms = (await supabaseClient.from('usuario_permissoes').select('*').eq('user_id', session.user.id)).data || [];

    const MODULOS_MENU = [
      'clientes', 'portabilidades', 'faturas', 'suspensoes', 'gestao', 
      'conciliacao', 'espelho', 'politicas', 'relatorios', 'prospeccao', 
      'treinamento', 'premiada', 'metas', 'usuarios'
    ];

    const nav = document.querySelector('#sidebar nav');
    if (nav) nav.style.opacity = '0';

    MODULOS_MENU.forEach(m => {
      let nivel = 'nenhum';
      const ov = userPerms.find(o => o.modulo === m);
      if (ov) nivel = ov.nivel;
      else {
        const cp = cargoPerms.find(p => p.modulo === m);
        if (cp) nivel = cp.nivel;
      }

      if (nivel === 'nenhum') {
        document.querySelectorAll(`[data-nav="${m}"], [data-mobile-nav="${m}"], [data-drawer-nav="${m}"]`).forEach(el => {
          el.style.display = 'none';
        });
      }
    });

    if (nav) nav.style.opacity = '1';
  } catch (err) {
    console.error('[Sidebar Permissões]', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(aplicarPermissoesMenu, 10);
});

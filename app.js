
// =====================================================
// VERDINHO - SISTEMA DE ORÇAMENTO DA HORTA
// VERSÃO ESTÁTICA PARA GITHUB PAGES
// =====================================================


// =====================================================
// CONFIGURAÇÕES INICIAIS
// =====================================================

const $ = (s) => document.querySelector(s);

const STORAGE_KEY = 'verdinho_demo_items_v1';

let items = [];


// =====================================================
// DADOS INICIAIS DA DEMONSTRAÇÃO
// =====================================================

const demoItems = [

    {
        id: 'demo-1',
        nome: 'Adubo orgânico',
        categoria: 'Insumo',
        quantidade: 5,
        unidade: 'kg',
        valor_unitario: 18.50,
        falta: 2,
        reutilizavel: 0
    },

    {
        id: 'demo-2',
        nome: 'Sementes de alface',
        categoria: 'Muda / semente',
        quantidade: 10,
        unidade: 'pacote',
        valor_unitario: 4.90,
        falta: 3,
        reutilizavel: 0
    },

    {
        id: 'demo-3',
        nome: 'Madeira para canteiros',
        categoria: 'Material',
        quantidade: 20,
        unidade: 'm',
        valor_unitario: 12.00,
        falta: 5,
        reutilizavel: 1
    },

    {
        id: 'demo-4',
        nome: 'Regador',
        categoria: 'Ferramenta',
        quantidade: 2,
        unidade: 'un',
        valor_unitario: 35.00,
        falta: 0,
        reutilizavel: 1
    },

    {
        id: 'demo-5',
        nome: 'Mudas de cebolinha',
        categoria: 'Muda / semente',
        quantidade: 8,
        unidade: 'un',
        valor_unitario: 3.50,
        falta: 4,
        reutilizavel: 0
    },

    {
        id: 'demo-6',
        nome: 'Montagem da estufa',
        categoria: 'Serviço',
        quantidade: 1,
        unidade: 'un',
        valor_unitario: 250.00,
        falta: 0,
        reutilizavel: 0
    }

];


// =====================================================
// FORMATAÇÃO DE VALORES
// =====================================================

const money = (v) =>

    'R$ ' + Number(v || 0).toLocaleString('pt-BR', {

        minimumFractionDigits: 2,
        maximumFractionDigits: 2

    });


const number = (v) =>

    Number(v || 0).toLocaleString('pt-BR', {

        maximumFractionDigits: 3

    });


// =====================================================
// PROTEÇÃO CONTRA HTML INSERIDO PELO USUÁRIO
// =====================================================

const esc = (s) =>

    String(s ?? '').replace(/[&<>"']/g, (c) => ({

        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'

    })[c]);


// =====================================================
// ARMAZENAMENTO LOCAL
// =====================================================

function saveItems() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(items)
        );

        return true;

    } catch (e) {

        console.error('Erro ao salvar os dados:', e);

        showMessage(
            'Não foi possível salvar os dados neste navegador.',
            true
        );

        return false;

    }

}


// =====================================================
// CARREGAR ITENS
// =====================================================

function loadItems() {

    try {

        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved !== null) {

            const parsed = JSON.parse(saved);

            if (!Array.isArray(parsed)) {
                throw new Error('Formato de dados inválido.');
            }

            items = parsed;

        } else {

            // Primeira abertura:
            // carrega materiais fictícios para demonstração.

            items = demoItems.map(item => ({ ...item }));

            saveItems();

        }

        renderAll();

    } catch (e) {

        console.error('Erro ao carregar itens:', e);

        items = demoItems.map(item => ({ ...item }));

        renderAll();

    }

}


// =====================================================
// MENSAGENS DO FORMULÁRIO
// =====================================================

function showMessage(message, error = false) {

    const element = $('#formMessage');

    if (!element) return;

    element.textContent = message;

    element.style.color = error
        ? '#c0392b'
        : '#39834b';

}


// =====================================================
// NAVEGAÇÃO ENTRE AS TELAS
// =====================================================

function navigate(view) {

    document.querySelectorAll('.view').forEach(v => {

        v.hidden = v.id !== 'view-' + view;

    });


    document.querySelectorAll('.nav-btn').forEach(b => {

        b.classList.toggle(
            'active',
            b.dataset.view === view
        );

    });


    const titles = {

        dashboard: 'Visão geral',
        orcamento: 'Orçamento e itens',
        horta: 'Planejamento da horta'

    };


    $('#pageTitle').textContent = titles[view] || 'Verdinho';


    // Inicializa a horta 3D quando a tela é aberta.

    if (view === 'horta') {

        if (typeof init3d === 'function') {
            init3d();
        }

        if (typeof buildGarden === 'function') {
            buildGarden();
        }

    }

}


// =====================================================
// EVENTOS DOS BOTÕES DE NAVEGAÇÃO
// =====================================================

document.querySelectorAll('.nav-btn').forEach(b => {

    b.addEventListener('click', () => {

        navigate(b.dataset.view);

    });

});


// =====================================================
// CÁLCULOS DO SISTEMA
// =====================================================

function calculateTotals() {

    const total = items.reduce((sum, x) => {

        return sum +

            Number(x.quantidade) *
            Number(x.valor_unitario);

    }, 0);


    const pending = items.reduce((sum, x) => {

        return sum +

            Number(x.falta) *
            Number(x.valor_unitario);

    }, 0);


    const reusable = items.filter(x => {

        return Number(x.reutilizavel) === 1;

    }).length;


    return {
        total,
        pending,
        reusable
    };

}


// =====================================================
// ATUALIZAR DASHBOARD E ORÇAMENTO
// =====================================================

function renderAll() {

    const {
        total,
        pending,
        reusable
    } = calculateTotals();


    // ==========================================
    // CARTÕES DE INFORMAÇÕES
    // ==========================================

    const stats = [

        [
            'Custo cadastrado',
            money(total),
            'Soma dos itens'
        ],

        [
            'Falta comprar',
            money(pending),
            'Estimativa pendente'
        ],

        [
            'Itens cadastrados',
            items.length,
            'Materiais e serviços'
        ],

        [
            'Reutilizáveis',
            reusable,
            'Podem ser usados novamente'
        ]

    ];


    // Dashboard

    $('#stats').innerHTML = stats.map((s, i) => `

        <div class="stat-card">

            <span class="stat-icon">
                ${['R$', '◷', '▤', '↻'][i]}
            </span>

            <div>

                <small>${s[0]}</small>

                <strong>${s[1]}</strong>

                <small class="muted">${s[2]}</small>

            </div>

        </div>

    `).join('');


    // Tela de orçamento

    $('#budgetStats').innerHTML = stats.slice(0, 3).map(s => `

        <div class="stat-card">

            <div>

                <small>${s[0]}</small>

                <strong>${s[1]}</strong>

                <small class="muted">${s[2]}</small>

            </div>

        </div>

    `).join('');


   
    // ==========================================
    // RESUMO FINANCEIRO
    // ==========================================

    const adquirido = Math.max(0, total - pending);

    const pct = total > 0
        ? Math.min(100, (adquirido / total) * 100)
        : 0;

    $('#budgetSummary').innerHTML = `

        <div class="summary-values">

            <div>

                <small>Custo total estimado</small>

                <b>${money(total)}</b>

            </div>

            <div>

                <small>Falta comprar</small>

                <b>${money(pending)}</b>

            </div>

        </div>

        <div class="progress-track">

            <span style="width:${pct}%"></span>

        </div>

        <p class="muted small">

            ${pct.toFixed(0)}% do orçamento já foi adquirido.

        </p>

    `;


    // ==========================================
    // ÚLTIMOS ITENS
    // ==========================================

    $('#recentItems').innerHTML = items.slice(0, 5).map(x => `

        <div class="recent-row">

            <span class="item-symbol">

                ${Number(x.reutilizavel) === 1 ? '↻' : '•'}

            </span>


            <div>

                <b>${esc(x.nome)}</b>

                <small>

                    ${number(x.quantidade)}
                    ${esc(x.unidade)}

                    ·

                    ${esc(x.categoria)}

                </small>

            </div>


            <strong>

                ${money(
                    Number(x.quantidade) *
                    Number(x.valor_unitario)
                )}

            </strong>

        </div>

    `).join('') || `

        <p class="empty-state">
            Seus itens aparecerão aqui.
        </p>

    `;


    // Atualiza tabela

    renderRows();

}


// =====================================================
// TABELA DE ITENS
// =====================================================

function renderRows() {

    const term = ($('#filterItems')?.value || '')
        .toLowerCase();


    // Pesquisa por nome ou categoria

    const filtered = items.filter(x => {

        return (

            String(x.nome || '')
                .toLowerCase()
                .includes(term)

            ||

            String(x.categoria || '')
                .toLowerCase()
                .includes(term)

        );

    });


    // Montagem da tabela

    $('#itemRows').innerHTML = filtered.map(x => `

        <tr>

            <td>

                <b>${esc(x.nome)}</b>

            </td>


            <td>

                <span class="category-pill">
                    ${esc(x.categoria)}
                </span>

            </td>


            <td>

                ${number(x.quantidade)}
                ${esc(x.unidade)}

            </td>


            <td>

                ${money(x.valor_unitario)}

            </td>


            <td>

                <b>

                    ${money(
                        Number(x.quantidade) *
                        Number(x.valor_unitario)
                    )}

                </b>

            </td>


            <td>

                ${number(x.falta)}
                ${esc(x.unidade)}

            </td>


            <td>

                ${Number(x.reutilizavel) === 1 ? 'Sim' : 'Não'}

            </td>


            <td>

                <div class="row-actions">

                    <button
                        class="edit-btn"
                        data-edit="${esc(x.id)}"
                        title="Editar"
                        type="button"
                    >
                        ✎
                    </button>


                    <button
                        class="delete-btn"
                        data-delete="${esc(x.id)}"
                        title="Excluir"
                        type="button"
                    >
                        ×
                    </button>

                </div>

            </td>

        </tr>

    `).join('');


    // Mensagem quando não existem itens

    $('#emptyItems').hidden = filtered.length > 0;

    if (filtered.length === 0) {

        $('#emptyItems').textContent = items.length === 0
            ? 'Nenhum item cadastrado ainda. Adicione o primeiro material acima.'
            : 'Nenhum material encontrado na pesquisa.';

    }

}


// =====================================================
// PESQUISA DE ITENS
// =====================================================

$('#filterItems').addEventListener('input', renderRows);


// =====================================================
// CADASTRAR E ATUALIZAR ITENS
// =====================================================

$('#itemForm').addEventListener('submit', e => {

    e.preventDefault();


    const id = $('#itemId').value;


    // Coleta os dados do formulário

    const nome = $('#itemName').value.trim();

    const quantidade = Number($('#itemQty').value);

    const valor = Number($('#itemPrice').value);

    const falta = Number($('#itemMissing').value);


    // ==========================================
    // VALIDAÇÕES
    // ==========================================

    if (!nome) {

        showMessage('Informe o nome do material.', true);

        return;

    }


    if (
        !Number.isFinite(quantidade) ||
        quantidade <= 0
    ) {

        showMessage('Informe uma quantidade válida.', true);

        return;

    }


    if (
        !Number.isFinite(valor) ||
        valor < 0
    ) {

        showMessage('Informe um valor válido.', true);

        return;

    }


    if (
        !Number.isFinite(falta) ||
        falta < 0 ||
        falta > quantidade
    ) {

        showMessage(
            'A quantidade que falta comprar deve estar entre zero e a quantidade total.',
            true
        );

        return;

    }


    // ==========================================
    // OBJETO DO ITEM
    // ==========================================

    const body = {

        id: id || 'item-' + Date.now(),

        nome,

        categoria: $('#itemCategory').value,

        quantidade,

        unidade: $('#itemUnit').value,

        valor_unitario: valor,

        falta,

        reutilizavel: $('#itemReusable').checked ? 1 : 0

    };


    // ==========================================
    // SALVAR OU ATUALIZAR
    // ==========================================

    if (id) {

        const index = items.findIndex(x => x.id === id);

        if (index === -1) {

            showMessage('Item não encontrado.', true);

            return;

        }

        items[index] = body;

    } else {

        items.unshift(body);

    }


    if (!saveItems()) return;


    resetForm();

    renderAll();


    showMessage(
        id
            ? 'Item atualizado com sucesso!'
            : 'Item cadastrado com sucesso!'
    );

});


// =====================================================
// EDITAR E EXCLUIR ITENS
// =====================================================

$('#itemRows').addEventListener('click', e => {


    const edit = e.target.closest('[data-edit]');

    const del = e.target.closest('[data-delete]');


    // ==========================================
    // EDITAR
    // ==========================================

    if (edit) {

        const x = items.find(i => i.id === edit.dataset.edit);

        if (!x) return;


        $('#itemId').value = x.id;

        $('#itemName').value = x.nome;

        $('#itemCategory').value = x.categoria;

        $('#itemQty').value = x.quantidade;

        $('#itemUnit').value = x.unidade;

        $('#itemPrice').value = x.valor_unitario;

        $('#itemMissing').value = x.falta;


        $('#itemReusable').checked =
            Number(x.reutilizavel) === 1;


        $('#formTitle').textContent =
            'Editar item cadastrado';


        $('#saveItemBtn').textContent =
            'Salvar alterações';


        $('#cancelEdit').hidden = false;


        showMessage('');


        window.scrollTo({

            top: 0,

            behavior: 'smooth'

        });

    }


    // ==========================================
    // EXCLUIR
    // ==========================================

    if (del) {

        const x = items.find(i => i.id === del.dataset.delete);

        if (!x) return;


        if (!confirm(`Excluir "${x.nome}"?`)) {

            return;

        }


        items = items.filter(i => i.id !== x.id);


        if (!saveItems()) return;


        renderAll();

        resetForm();

        showMessage('Item excluído com sucesso!');

    }

});


// =====================================================
// LIMPAR FORMULÁRIO
// =====================================================

function resetForm() {

    $('#itemForm').reset();


    $('#itemId').value = '';


    $('#itemQty').value = 1;

    $('#itemPrice').value = 0;

    $('#itemMissing').value = 0;


    $('#formTitle').textContent =
        'Adicionar material ou serviço';


    $('#saveItemBtn').textContent = 'Salvar item';


    $('#cancelEdit').hidden = true;

}


// =====================================================
// CANCELAR EDIÇÃO
// =====================================================

$('#cancelEdit').addEventListener('click', () => {

    resetForm();

    showMessage('');

});


// =====================================================
// INICIALIZAÇÃO DO SISTEMA
// =====================================================

loadItems();

console.log('🌱 Verdinho iniciado com sucesso!');

console.log('📦 Armazenamento: localStorage');

console.log('🌐 Modo: demonstração GitHub Pages');

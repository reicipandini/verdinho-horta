
// =====================================================
// VERDINHO - RELATÓRIO EM PDF DA HORTA
// Compatível com GitHub Pages
// Reúne orçamento, medidas, estufas, planta baixa e itens
// =====================================================


// =====================================================
// CONFIGURAÇÕES
// =====================================================

const elemento = (id) => document.getElementById(id);


// =====================================================
// LER MEDIDAS DA HORTA
// =====================================================

function medidasDaHorta() {

    const L = Math.max(3, Number(elemento('gl')?.value) || 12);
    const W = Math.max(2, Number(elemento('gw')?.value) || 5);
    const bw = Math.max(0.5, Number(elemento('gb')?.value) || 1.5);
    const pw = Math.max(0.4, Number(elemento('gp')?.value) || 0.8);
    const bh = Math.max(0.1, Number(elemento('gh')?.value) || 0.3);

    const len = Math.max(1, L - 1.2);

    return {

        L,
        W,
        bw,
        pw,
        bh,
        len,

        cabe: 2 * bw + pw <= W,

        areaTotal: L * W,

        areaPlantada: 2 * len * bw,

        volumeTerra: 2 * len * bw * bh,

        estufas: [
            !!elemento('greenhouse1')?.checked,
            !!elemento('greenhouse2')?.checked
        ]

    };

}


// =====================================================
// DESENHAR PLANTA BAIXA
// =====================================================

function desenharPlanta(doc, m, x0, y0, maxW, maxH) {

    const totalW = m.L + 3;
    const totalH = m.W + 3;

    const sc = Math.min(
        maxW / totalW,
        maxH / totalH
    );

    const w = totalW * sc;
    const h = totalH * sc;

    const cx = x0 + maxW / 2;
    const cy = y0 + h / 2;

    const X = (v) => cx + v * sc;
    const Z = (v) => cy + v * sc;


    // ==========================================
    // ÁREA EXTERNA
    // ==========================================

    doc.setFillColor(226, 229, 230);
    doc.setDrawColor(190, 195, 198);

    doc.rect(
        X(-totalW / 2),
        Z(-totalH / 2),
        w,
        h,
        'FD'
    );


    // ==========================================
    // PISO INTERNO
    // ==========================================

    doc.setFillColor(214, 204, 182);
    doc.setDrawColor(184, 173, 150);

    doc.rect(
        X(-m.L / 2),
        Z(-m.W / 2),
        m.L * sc,
        m.W * sc,
        'FD'
    );


    // ==========================================
    // CAMINHO CENTRAL
    // ==========================================

    doc.setFillColor(232, 224, 205);
    doc.setDrawColor(154, 141, 117);

    doc.rect(
        X(-m.len / 2),
        Z(-m.pw / 2),
        m.len * sc,
        m.pw * sc,
        'FD'
    );


    // ==========================================
    // CANTEIROS E ESTUFAS
    // ==========================================

    const centros = [

        -(m.pw / 2 + m.bw / 2),

        m.pw / 2 + m.bw / 2

    ];

    centros.forEach((zc, i) => {

        if (m.estufas[i]) {

            doc.setFillColor(201, 232, 232);
            doc.setDrawColor(70, 140, 150);

        } else {

            doc.setFillColor(110, 82, 62);
            doc.setDrawColor(80, 58, 44);

        }

        doc.setLineWidth(0.4);

        doc.rect(
            X(-m.len / 2),
            Z(zc - m.bw / 2),
            m.len * sc,
            m.bw * sc,
            'FD'
        );


        // Terra dentro da estufa

        if (m.estufas[i]) {

            doc.setFillColor(110, 82, 62);

            const inset = Math.min(
                1.2,
                (m.len * sc) / 5,
                (m.bw * sc) / 5
            );

            doc.rect(

                X(-m.len / 2) + inset,

                Z(zc - m.bw / 2) + inset,

                Math.max(0, m.len * sc - inset * 2),

                Math.max(0, m.bw * sc - inset * 2),

                'F'

            );

        }


        // Nome do canteiro

        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);

        doc.text(

            'Canteiro ' + (i + 1) +
            (m.estufas[i] ? ' (estufa)' : ''),

            X(0),

            Z(zc) + 1,

            { align: 'center' }

        );

    });


    // ==========================================
    // TEXTO DO CAMINHO
    // ==========================================

    doc.setTextColor(90, 80, 60);
    doc.setFontSize(7);

    doc.text(
        'Caminho central',
        X(0),
        Z(0) + 1,
        { align: 'center' }
    );


    // ==========================================
    // LUMINÁRIAS
    // ==========================================

    const lz = m.W / 2 + 0.55;

    doc.setFillColor(255, 214, 120);
    doc.setDrawColor(150, 130, 60);
    doc.setLineWidth(0.2);

    [-m.L / 3, 0, m.L / 3].forEach(lx => {

        doc.circle(
            X(lx),
            Z(-lz),
            0.9,
            'FD'
        );

        doc.circle(
            X(lx),
            Z(lz),
            0.9,
            'FD'
        );

    });


    // ==========================================
    // CERCA
    // ==========================================

    const fx = m.L / 2 + 1.05;
    const fz = m.W / 2 + 1.05;

    const larguraPortao = 1.25;

    const g1 = -fz + 0.15;
    const g2 = g1 + larguraPortao;

    doc.setDrawColor(90, 100, 105);
    doc.setLineWidth(0.7);

    doc.line(
        X(-fx), Z(fz),
        X(fx), Z(fz)
    );

    doc.line(
        X(fx), Z(fz),
        X(fx), Z(-fz)
    );

    doc.line(
        X(fx), Z(-fz),
        X(-fx), Z(-fz)
    );

    doc.line(
        X(-fx), Z(-fz),
        X(-fx), Z(g1)
    );

    doc.line(
        X(-fx), Z(g2),
        X(-fx), Z(fz)
    );


    // ==========================================
    // PORTÃO
    // ==========================================

    doc.setDrawColor(40, 110, 190);
    doc.setLineWidth(1);

    doc.line(
        X(-fx), Z(g1),
        X(-fx), Z(g2)
    );

    doc.setLineWidth(0.4);

    doc.setLineDashPattern([1, 1], 0);

    doc.line(
        X(-fx), Z(g1),
        X(-fx + larguraPortao), Z(g1)
    );

    doc.setLineDashPattern([], 0);

    doc.setFontSize(7);
    doc.setTextColor(40, 110, 190);

    doc.text(
        'Portão',
        X(-fx) - 1.5,
        Z(g1 + larguraPortao / 2) + 1,
        { align: 'right' }
    );


    // ==========================================
    // MEDIDAS
    // ==========================================

    doc.setTextColor(60, 60, 60);
    doc.setFontSize(8);

    doc.text(
        m.L.toFixed(1) + ' m',
        X(0),
        Z(totalH / 2) + 4,
        { align: 'center' }
    );

    doc.text(
        m.W.toFixed(1) + ' m',
        X(totalW / 2) + 2,
        Z(0),
        { angle: 90 }
    );

    doc.setTextColor(0, 0, 0);
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.2);

    return h + 8;

}


// =====================================================
// GERAR RELATÓRIO PDF
// =====================================================

function gerarPDF() {

    // ==========================================
    // VERIFICAR BIBLIOTECA
    // ==========================================

    if (!window.jspdf || !window.jspdf.jsPDF) {

        alert(
            'Não foi possível carregar a biblioteca de PDF. ' +
            'Verifique sua conexão com a internet e recarregue a página.'
        );

        return;

    }

    const doc = new window.jspdf.jsPDF({

        unit: 'mm',

        format: 'a4'

    });


    if (typeof doc.autoTable !== 'function') {

        alert(
            'A biblioteca de tabelas do PDF não foi carregada. ' +
            'Recarregue a página e tente novamente.'
        );

        return;

    }


    // ==========================================
    // CONFIGURAÇÕES VISUAIS
    // ==========================================

    const verde = [66, 109, 79];

    const margem = 14;

    const largura = 210 - margem * 2;


    const agora = new Date();

    const dataBR =

        agora.toLocaleDateString('pt-BR') + ' ' +

        agora.toLocaleTimeString('pt-BR', {

            hour: '2-digit',

            minute: '2-digit'

        });


    // ==========================================
    // LER ITENS CADASTRADOS
    // ==========================================

    const lista = Array.isArray(items)

        ? items.slice().reverse()

        : [];


    const totalItem = x =>

        Number(x.quantidade || 0) *
        Number(x.valor_unitario || 0);


    const pendItem = x =>

        Number(x.falta || 0) *
        Number(x.valor_unitario || 0);


    const total = lista.reduce(

        (s, x) => s + totalItem(x),

        0

    );


    const pendente = lista.reduce(

        (s, x) => s + pendItem(x),

        0

    );


    const adquirido = Math.max(

        0,

        total - pendente

    );


    const reutil = lista.filter(

        x => Number(x.reutilizavel) === 1

    ).length;


    // ==========================================
    // CABEÇALHO
    // ==========================================

    doc.setFillColor(...verde);

    doc.rect(
        0,
        0,
        210,
        30,
        'F'
    );

    doc.setTextColor(255, 255, 255);

    doc.setFont('helvetica', 'bold');

    doc.setFontSize(20);

    doc.text(
        'VERDINHO - Relatório da horta',
        margem,
        14
    );

    doc.setFont('helvetica', 'normal');

    doc.setFontSize(10);

    doc.text(

        'Gerado em ' + dataBR +
        '  |  Usuário: ' +
        (typeof NOME_USUARIO !== 'undefined' ? NOME_USUARIO : 'Demonstração') +
        ' (' +
        (typeof NOME_PERFIL !== 'undefined' ? NOME_PERFIL : 'Editor') +
        ')',

        margem,

        22

    );

    doc.setTextColor(0, 0, 0);


    let y = 40;


    // ==========================================
    // FUNÇÃO PARA TÍTULOS
    // ==========================================

    const titulo = (texto) => {

        if (y > 260) {

            doc.addPage();

            y = 20;

        }

        doc.setFont('helvetica', 'bold');

        doc.setFontSize(13);

        doc.setTextColor(...verde);

        doc.text(texto, margem, y);

        doc.setTextColor(0, 0, 0);

        doc.setFont('helvetica', 'normal');

        y += 3;

    };


    // ==========================================
    // ESTILO DAS TABELAS
    // ==========================================

    const estiloTabela = {

        theme: 'grid',

        styles: {

            fontSize: 9,

            cellPadding: 2

        },

        headStyles: {

            fillColor: verde,

            textColor: 255

        },

        alternateRowStyles: {

            fillColor: [244, 248, 245]

        },

        margin: {

            left: margem,

            right: margem

        }

    };


    // ==========================================
    // 1. RESUMO FINANCEIRO
    // ==========================================

    titulo('1. Resumo do orçamento');

    doc.autoTable({

        ...estiloTabela,

        startY: y,

        head: [

            ['Indicador', 'Valor']

        ],

        body: [

            [
                'Custo total estimado',
                money(total)
            ],

            [
                'Valor já adquirido',
                money(adquirido)
            ],

            [
                'Falta comprar',
                money(pendente)
            ],

            [
                'Itens cadastrados',
                String(lista.length)
            ],

            [
                'Itens reutilizáveis',
                String(reutil)
            ]

        ],

        columnStyles: {

            1: {

                halign: 'right',

                fontStyle: 'bold'

            }

        }

    });


    y = doc.lastAutoTable.finalY + 10;


    // ==========================================
    // 2. MEDIDAS DA HORTA
    // ==========================================

    const m = medidasDaHorta();

    titulo('2. Medidas e estrutura da horta');

    doc.autoTable({

        ...estiloTabela,

        startY: y,

        head: [

            ['Item', 'Informação']

        ],

        body: [

            [
                'Comprimento x largura da horta',

                m.L.toFixed(1) + ' m x ' +
                m.W.toFixed(1) + ' m'
            ],

            [
                'Canteiros elevados',

                '2 canteiros de ' +
                m.len.toFixed(1) + ' m x ' +
                m.bw.toFixed(1) + ' m'
            ],

            [
                'Altura dos canteiros',

                m.bh.toFixed(2) + ' m'
            ],

            [
                'Caminho central',

                m.len.toFixed(1) + ' m x ' +
                m.pw.toFixed(1) + ' m'
            ],

            [
                'Área total',

                m.areaTotal.toFixed(1) + ' m²'
            ],

            [
                'Área plantada',

                m.areaPlantada.toFixed(1) + ' m²'
            ],

            [
                'Volume de terra',

                m.volumeTerra.toFixed(2) + ' m³'
            ],

            [
                'Estufa no canteiro 1',

                m.estufas[0] ? 'Sim' : 'Não'
            ],

            [
                'Estufa no canteiro 2',

                m.estufas[1] ? 'Sim' : 'Não'
            ],

            [
                'Cerca',

                'Metálica, em volta da horta. Perímetro aproximado de ' +

                (
                    2 * (m.L + 2.1) +
                    2 * (m.W + 2.1)
                ).toFixed(1) + ' m'
            ],

            [
                'Portão',

                'Metálico, 1,25 m, no canto frontal esquerdo'
            ],

            [
                'Iluminação',

                '6 luminárias metálicas (3 de cada lado)'
            ]

        ],

        columnStyles: {

            0: {

                fontStyle: 'bold',

                cellWidth: 70

            }

        }

    });


    y = doc.lastAutoTable.finalY + 10;


    // ==========================================
    // AVISO DE DIMENSÕES
    // ==========================================

    if (!m.cabe) {

        if (y > 270) {

            doc.addPage();

            y = 20;

        }

        doc.setFontSize(9);

        doc.setTextColor(180, 60, 50);

        doc.text(

            'Atenção: a largura da horta não comporta ' +
            'os dois canteiros e o caminho central.',

            margem,

            y

        );

        doc.setTextColor(0, 0, 0);

        y += 8;

    }


    // ==========================================
    // 3. PLANTA BAIXA
    // ==========================================

    if (m.cabe) {

        const alturaMax = 85;

        if (y + alturaMax + 12 > 285) {

            doc.addPage();

            y = 20;

        }

        titulo('3. Planta baixa (vista de cima)');

        y += 4;

        const usado = desenharPlanta(

            doc,

            m,

            margem,

            y,

            largura,

            alturaMax

        );

        y += usado + 6;

    }


    // ==========================================
    // 4. ITENS UTILIZADOS NA HORTA
    // ==========================================

    if (y > 235) {

        doc.addPage();

        y = 20;

    }

    titulo('4. Itens usados na horta');


    if (!lista.length) {

        y += 6;

        doc.setFontSize(10);

        doc.text(
            'Nenhum item cadastrado.',
            margem,
            y
        );

        y += 10;

    } else {

        doc.autoTable({

            ...estiloTabela,

            startY: y,

            styles: {

                fontSize: 8,

                cellPadding: 1.8

            },

            head: [

                [

                    'Item',

                    'Categoria',

                    'Qtd.',

                    'Valor unit.',

                    'Total',

                    'Falta',

                    'A comprar',

                    'Reutiliz.'

                ]

            ],

            body: lista.map(x => [

                x.nome,

                x.categoria,

                number(x.quantidade) + ' ' + x.unidade,

                money(x.valor_unitario),

                money(totalItem(x)),

                number(x.falta) + ' ' + x.unidade,

                money(pendItem(x)),

                Number(x.reutilizavel) === 1 ? 'Sim' : 'Não'

            ]),

            foot: [

                [

                    'TOTAL',

                    '',

                    '',

                    '',

                    money(total),

                    '',

                    money(pendente),

                    String(reutil)

                ]

            ],

            footStyles: {

                fillColor: [226, 238, 229],

                textColor: 0,

                fontStyle: 'bold'

            },

            columnStyles: {

                3: { halign: 'right' },

                4: { halign: 'right' },

                6: { halign: 'right' },

                7: { halign: 'center' }

            }

        });


        y = doc.lastAutoTable.finalY + 10;


        // ==========================================
        // 5. CUSTO POR CATEGORIA
        // ==========================================

        const porCat = {};


        lista.forEach(x => {

            const categoria = x.categoria || 'Outro';

            porCat[categoria] = porCat[categoria] || {

                n: 0,

                total: 0,

                pend: 0

            };

            porCat[categoria].n += 1;

            porCat[categoria].total += totalItem(x);

            porCat[categoria].pend += pendItem(x);

        });


        if (y > 235) {

            doc.addPage();

            y = 20;

        }

        titulo('5. Custo por categoria');

        doc.autoTable({

            ...estiloTabela,

            startY: y,

            head: [

                [

                    'Categoria',

                    'Itens',

                    'Custo cadastrado',

                    'Falta comprar'

                ]

            ],

            body: Object.keys(porCat).sort().map(c => [

                c,

                String(porCat[c].n),

                money(porCat[c].total),

                money(porCat[c].pend)

            ]),

            columnStyles: {

                1: { halign: 'center' },

                2: { halign: 'right' },

                3: { halign: 'right' }

            }

        });


        y = doc.lastAutoTable.finalY + 10;


        // ==========================================
        // 6. LISTA DE COMPRAS
        // ==========================================

        const faltando = lista.filter(

            x => Number(x.falta) > 0

        );


        if (faltando.length) {

            if (y > 235) {

                doc.addPage();

                y = 20;

            }

            titulo('6. Lista de compras (o que ainda falta)');

            doc.autoTable({

                ...estiloTabela,

                startY: y,

                head: [

                    [

                        'Item',

                        'Quantidade a comprar',

                        'Valor unit.',

                        'Custo estimado'

                    ]

                ],

                body: faltando.map(x => [

                    x.nome,

                    number(x.falta) + ' ' + x.unidade,

                    money(x.valor_unitario),

                    money(pendItem(x))

                ]),

                foot: [

                    [

                        'TOTAL',

                        '',

                        '',

                        money(pendente)

                    ]

                ],

                footStyles: {

                    fillColor: [226, 238, 229],

                    textColor: 0,

                    fontStyle: 'bold'

                },

                columnStyles: {

                    2: { halign: 'right' },

                    3: { halign: 'right' }

                }

            });

        }

    }


    // ==========================================
    // RODAPÉ EM TODAS AS PÁGINAS
    // ==========================================

    const paginas = doc.getNumberOfPages();

    for (let i = 1; i <= paginas; i++) {

        doc.setPage(i);

        doc.setFontSize(8);

        doc.setTextColor(120, 120, 120);

        doc.text(

            'Verdinho - Gestão de horta',

            margem,

            290

        );

        doc.text(

            'Página ' + i + ' de ' + paginas,

            210 - margem,

            290,

            { align: 'right' }

        );

    }


    // ==========================================
    // SALVAR PDF
    // ==========================================

    const hoje = agora.toISOString().slice(0, 10);

    doc.save(

        'verdinho-relatorio-' + hoje + '.pdf'

    );

}


// =====================================================
// EVENTO DO BOTÃO PDF
// =====================================================

const pdfButton = document.getElementById('pdfBtn');

if (pdfButton) {

    pdfButton.addEventListener('click', gerarPDF);

}


// =====================================================
// FINALIZAÇÃO
// =====================================================

console.log('📄 Relatório PDF do Verdinho carregado!');

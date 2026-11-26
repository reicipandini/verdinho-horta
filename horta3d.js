const G3 = {
    greenhouses: [true, true],
    ghGroups: [],
    gate: null,
    gateOpen: false,
    gateAngle: 0,
    gateMax: 1.7,
    yaw: 0.72,
    pit: 0.62,
    dist: 17,
    drag: false,
    ready: false,
    climate: 'day',
    scene: null,
    renderer: null,
    camera: null,
    group: null,
    lights: []
};

const $g = s => document.querySelector(s);

// =====================================================
// INICIALIZAÇÃO DA CENA 3D
// =====================================================

function init3d() {
    if (G3.ready) return;

    const canvas = $g('#cv');

    if (!window.THREE || !canvas) return;

    try {
        G3.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false
        });

        G3.renderer.setPixelRatio(
            Math.min(devicePixelRatio || 1, 2)
        );

        G3.renderer.shadowMap.enabled = true;
        G3.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        G3.scene = new THREE.Scene();

        G3.camera = new THREE.PerspectiveCamera(
            42, 1, 0.1, 300
        );

        G3.group = new THREE.Group();
        G3.scene.add(G3.group);

        G3.ambient = new THREE.HemisphereLight(
            0xf4f2e8,
            0x74816d,
            1.15
        );

        G3.scene.add(G3.ambient);

        G3.sun = new THREE.DirectionalLight(
            0xffedcf,
            1.15
        );

        G3.sun.position.set(-7, 13, 8);
        G3.sun.castShadow = true;
        G3.sun.shadow.mapSize.set(1024, 1024);

        G3.scene.add(G3.sun);

        // Controle de rotação
        let px = 0;
        let py = 0;

        canvas.addEventListener('pointerdown', e => {
            G3.drag = true;
            px = e.clientX;
            py = e.clientY;

            canvas.setPointerCapture(e.pointerId);
        });

        canvas.addEventListener('pointermove', e => {
            if (!G3.drag) return;

            G3.yaw -= (e.clientX - px) * 0.008;

            G3.pit = Math.max(
                0.12,
                Math.min(
                    1.35,
                    G3.pit + (e.clientY - py) * 0.006
                )
            );

            px = e.clientX;
            py = e.clientY;
        });

        canvas.addEventListener('pointerup', () => {
            G3.drag = false;
        });

        canvas.addEventListener('pointercancel', () => {
            G3.drag = false;
        });

        // Clique no portão para abrir e fechar
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        let downX = 0;
        let downY = 0;

        const gateHit = e => {
            if (!G3.gate) return false;

            const rect = canvas.getBoundingClientRect();

            mouse.set(
                ((e.clientX - rect.left) / rect.width) * 2 - 1,
                -((e.clientY - rect.top) / rect.height) * 2 + 1
            );

            raycaster.setFromCamera(mouse, G3.camera);

            return raycaster.intersectObject(G3.gate, true).length > 0;
        };

        canvas.addEventListener('pointerdown', e => {
            downX = e.clientX;
            downY = e.clientY;
        });

        canvas.addEventListener('pointerup', e => {
            const moved = Math.hypot(e.clientX - downX, e.clientY - downY);

            if (moved < 5 && gateHit(e)) {
                toggleGate();
            }
        });

        canvas.addEventListener('pointermove', e => {
            if (!G3.drag) {
                canvas.style.cursor = gateHit(e) ? 'pointer' : '';
            }
        });

        // Zoom pelo mouse
        canvas.addEventListener('wheel', e => {
            e.preventDefault();

            zoomGarden(e.deltaY > 0 ? 1.1 : 0.9);
        }, { passive: false });

        G3.ready = true;

        // Animação e renderização
        const loop = () => {
            requestAnimationFrame(loop);

            const w = canvas.clientWidth;
            const h = canvas.clientHeight;

            if (!w || !h) return;

            if (G3.w !== w || G3.h !== h) {
                G3.w = w;
                G3.h = h;

                G3.renderer.setSize(w, h, false);

                G3.camera.aspect = w / h;
                G3.camera.updateProjectionMatrix();
            }

            G3.camera.position.set(
                G3.dist * Math.cos(G3.pit) * Math.sin(G3.yaw),
                G3.dist * Math.sin(G3.pit),
                G3.dist * Math.cos(G3.pit) * Math.cos(G3.yaw)
            );

            G3.camera.lookAt(0, 0.25, 0);

            // Animação suave do portão abrindo e fechando
            const alvo = G3.gateOpen ? G3.gateMax : 0;

            G3.gateAngle += (alvo - G3.gateAngle) * 0.12;

            if (Math.abs(alvo - G3.gateAngle) < 0.002) {
                G3.gateAngle = alvo;
            }

            if (G3.gate) {
                G3.gate.rotation.y = G3.gateAngle;
            }

            G3.renderer.render(G3.scene, G3.camera);
        };

        loop();

    } catch (e) {
        canvas.outerHTML = `
            <p class="empty-state">
                Não foi possível iniciar a visualização 3D.
                Verifique se o navegador oferece suporte a WebGL.
            </p>
        `;
    }
}

// =====================================================
// ZOOM
// =====================================================

function zoomGarden(f) {
    G3.dist = Math.max(
        5,
        Math.min(70, G3.dist * f)
    );
}

// =====================================================
// MATERIAIS E OBJETOS
// =====================================================

function mat(color, roughness = 1) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness
    });
}

function meshBox(w, h, d, color, x, y, z, group = G3.group) {
    const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        mat(color)
    );

    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;

    group.add(m);

    return m;
}

function flat(w, d, color, x, y, z) {
    const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        mat(color)
    );

    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;

    G3.group.add(m);

    return m;
}

// =====================================================
// PLANTAS
// =====================================================

function addPlant(x, z, index, bedTop) {
    const colors = [
        0x718b62,
        0x82976b,
        0x687f58,
        0x9aa879,
        0x58764e
    ];

    const c = colors[index % colors.length];

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.018, 0.025, 0.22, 5
        ),
        mat(0x71865b)
    );

    stem.position.set(x, bedTop + 0.11, z);

    G3.group.add(stem);

    for (let k = 0; k < 5; k++) {
        const angle = k * Math.PI * 2 / 5;

        const leaf = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 7, 5),
            mat(c)
        );

        leaf.scale.set(0.8, 0.48, 1.55);

        leaf.position.set(
            x + Math.cos(angle) * 0.095,
            bedTop + 0.22 + (k % 2) * 0.025,
            z + Math.sin(angle) * 0.095
        );

        leaf.rotation.y = angle;
        leaf.castShadow = true;

        G3.group.add(leaf);
    }
}

// =====================================================
// FLORES DECORATIVAS
// =====================================================

function addFlower(x, z) {
    const colors = [
        0xffd6df,
        0xffe6a3,
        0xe6d5ff,
        0xffffff
    ];

    const color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.012, 0.018, 0.13, 5
        ),
        mat(0x557a45)
    );

    stem.position.set(x, 0.065, z);

    G3.group.add(stem);

    const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 8, 8),
        mat(0xffd45c)
    );

    center.position.set(x, 0.15, z);

    G3.group.add(center);

    for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5;

        const petal = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 7, 6),
            mat(color)
        );

        petal.scale.set(1, 0.65, 1.2);

        petal.position.set(
            x + Math.cos(angle) * 0.055,
            0.15,
            z + Math.sin(angle) * 0.055
        );

        G3.group.add(petal);
    }
}

// =====================================================
// LUMINÁRIAS METÁLICAS
// =====================================================

function addLamp(x, z) {
    const metal = new THREE.MeshStandardMaterial({
    color: 0xf2f3f1,
    metalness: 0.25,
    roughness: 0.4
    });
    // Base
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.13, 0.16, 0.07, 16
        ),
        metal
    );

    base.position.set(x, 0.035, z);

    G3.group.add(base);

    // Poste
    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.035, 0.05, 1.5, 12
        ),
        metal
    );

    pole.position.set(x, 0.81, z);
    pole.castShadow = true;

    G3.group.add(pole);

    // Braço superior
    meshBox(
        0.30, 0.045, 0.045,
        0xc5cbd0,
        x + 0.13, 1.55, z
    );

    // Lâmpada
    const headMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffe8c2,
        emissiveIntensity: 0
    });

    const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.30, 0.10, 0.22),
        headMaterial
    );

    head.position.set(x + 0.25, 1.50, z);

    G3.group.add(head);

    // Luz que ilumina o ambiente
    const light = new THREE.PointLight(
        0xffedcf,
        0,
        9,
        1.5
    );

    light.position.set(x + 0.25, 1.40, z);

    G3.group.add(light);

    G3.lights.push({
        light,
        head
    });
}

// =====================================================
// CERCA METÁLICA COM PORTÃO NO CANTO
// =====================================================

function addFence(L, W) {
    const metal = new THREE.MeshStandardMaterial({
        color: 0xbfc8cc,
        metalness: 0.75,
        roughness: 0.3
    });

    const height = 0.95;

    const fx = L / 2 + 1.05;
    const fz = W / 2 + 1.05;

    const gateWidth = 1.25;

    // Portão próximo ao canto frontal esquerdo
    const gateCenter = -fz + gateWidth / 2 + 0.15;

    function post(x, z) {
        const p = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.09, height + 0.15, 0.09
            ),
            metal
        );

        p.position.set(
            x,
            (height + 0.15) / 2,
            z
        );

        p.castShadow = true;

        G3.group.add(p);
    }

    function fenceSegment(x1, z1, x2, z2) {
        const dx = x2 - x1;
        const dz = z2 - z1;

        const length = Math.sqrt(
            dx * dx + dz * dz
        );

        const centerX = (x1 + x2) / 2;
        const centerZ = (z1 + z2) / 2;

        // Barras horizontais
        for (const y of [0.30, 0.65, 0.92]) {
            const bar = new THREE.Mesh(
                new THREE.BoxGeometry(
                    length, 0.045, 0.045
                ),
                metal
            );

            bar.position.set(centerX, y, centerZ);
            bar.rotation.y = -Math.atan2(dz, dx);

            G3.group.add(bar);
        }

        // Barras verticais
        const count = Math.max(
            2,
            Math.floor(length / 0.35)
        );

        for (let i = 0; i <= count; i++) {
            const t = i / count;

            const x = x1 + dx * t;
            const z = z1 + dz * t;

            const bar = new THREE.Mesh(
                new THREE.BoxGeometry(
                    0.035, height, 0.035
                ),
                metal
            );

            bar.position.set(x, height / 2, z);

            G3.group.add(bar);
        }

        post(x1, z1);
        post(x2, z2);
    }

    // Fundo
    fenceSegment(-fx, fz, fx, fz);

    // Lateral direita
    fenceSegment(fx, fz, fx, -fz);

    // Frente
    fenceSegment(fx, -fz, -fx, -fz);

    // Lateral esquerda com espaço para o portão
    const gateStart = gateCenter - gateWidth / 2;
    const gateEnd = gateCenter + gateWidth / 2;

    fenceSegment(-fx, -fz, -fx, gateStart);
    fenceSegment(-fx, gateEnd, -fx, fz);

    // Portão
    post(-fx, gateStart);
    post(-fx, gateEnd);

    const gateMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2f3f1,
    metalness: 0.25,
    roughness: 0.4
    });

    // A folha do portão gira em volta do poste do canto (dobradiça)
    const gate = new THREE.Group();

    gate.position.set(-fx, 0, gateStart);
    gate.rotation.y = G3.gateAngle;

    G3.group.add(gate);
    G3.gate = gate;

    // Barras horizontais do portão
    for (const y of [0.12, 0.85]) {
        const bar = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.055, 0.055, gateWidth
            ),
            gateMaterial
        );

        bar.position.set(0, y, gateWidth / 2);

        gate.add(bar);
    }

    // Barras verticais do portão
    for (let i = 0; i <= 5; i++) {
        const bar = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.045, 0.75, 0.045
            ),
            gateMaterial
        );

        bar.position.set(0, 0.48, i * gateWidth / 5);

        gate.add(bar);
    }

    // Maçaneta
    const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.09, 0.07),
        mat(0x727b7e)
    );

    handle.position.set(-0.04, 0.48, gateWidth / 2 + 0.30);

    gate.add(handle);
}

// Abre e fecha o portão
function toggleGate() {
    G3.gateOpen = !G3.gateOpen;

    const btn = $g('#gateBtn');

    if (btn) {
        btn.textContent = G3.gateOpen
            ? '🚪 Fechar portão'
            : '🚪 Abrir portão';
    }
}

// =====================================================
// ESTUFAS DOS CANTEIROS
// =====================================================

function addGreenhouse(len, bw, z, height, index) {

    const gh = new THREE.Group();

    const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.35,
        roughness: 0.35
    });

    const coverMaterial = new THREE.MeshStandardMaterial({
        color: 0xc9e8e8,
        transparent: true,
        opacity: 0.22,
        roughness: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false
    });

    // Começa em cima da borda de madeira do canteiro
    const baseY = height + 0.08;
    const H = 1.15;
    const halfWidth = bw / 2;

    // Arcos transversais (meia elipse de ponta a ponta do canteiro)
    const arches = Math.max(3, Math.floor(len / 1.5));

    for (let i = 0; i <= arches; i++) {
        const x = -len / 2 + (len / arches) * i;

        const pts = [];

        for (let k = 0; k <= 24; k++) {
            const a = (k / 24) * Math.PI;

            pts.push(new THREE.Vector3(
                x,
                baseY + H * Math.sin(a),
                z - halfWidth * Math.cos(a)
            ));
        }

        const tube = new THREE.Mesh(
            new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3(pts),
                32, 0.025, 6, false
            ),
            frameMaterial
        );

        tube.castShadow = true;

        gh.add(tube);
    }

    // Tubo superior e tubos laterais ao longo do canteiro
    const rails = [
        [baseY + H, z],
        [baseY + 0.04, z - halfWidth],
        [baseY + 0.04, z + halfWidth]
    ];

    for (const [ry, rz] of rails) {
        const rail = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.022, len, 8),
            frameMaterial
        );

        rail.rotation.z = Math.PI / 2;
        rail.position.set(0, ry, rz);

        gh.add(rail);
    }

    // Cobertura transparente em arco
    const cover = new THREE.Mesh(
        new THREE.CylinderGeometry(
            1, 1, len, 32, 1, true, 0, Math.PI
        ),
        coverMaterial
    );

    cover.rotation.z = Math.PI / 2;
    cover.scale.set(H, 1, halfWidth);
    cover.position.set(0, baseY, z);

    gh.add(cover);

    // Identificação
    gh.add(meshBox(
        0.32, 0.12, 0.025,
        0xffffff,
        -len / 2 + 0.35,
        baseY + H + 0.08,
        z,
        gh
    ));

    gh.visible = !!G3.greenhouses[index];

    G3.group.add(gh);
    G3.ghGroups[index] = gh;
}

// =====================================================
// CONSTRUÇÃO DA HORTA
// =====================================================

function buildGarden() {
    if (!G3.ready) return;

    // Limpa a construção anterior
    while (G3.group.children.length) {
        const o = G3.group.children[0];

        G3.group.remove(o);

        o.traverse(c => {
            if (c.geometry) {
                c.geometry.dispose();
            }

            if (c.material) {
                if (Array.isArray(c.material)) {
                    c.material.forEach(m => m.dispose());
                } else {
                    c.material.dispose();
                }
            }
        });
    }

    G3.lights = [];
    G3.ghGroups = [];
    G3.gate = null;

    const L = Math.max(
        3, Number($g('#gl').value) || 12
    );

    const W = Math.max(
        2, Number($g('#gw').value) || 5
    );

    const bw = Math.max(
        0.5, Number($g('#gb').value) || 1.5
    );

    const pw = Math.max(
        0.4, Number($g('#gp').value) || 0.8
    );

    const bh = Math.max(
        0.1, Number($g('#gh').value) || 0.3
    );

    const total = 2 * bw + pw;

    if (total > W) {
        $g('#gardenInfo').innerHTML = `
            <p>
                ⚠️ A largura não comporta dois canteiros
                e o caminho. Aumente a largura ou diminua
                as medidas dos canteiros.
            </p>
        `;

        return;
    }

    const len = Math.max(1, L - 1.2);

    const bedTop = bh + 0.035;

    const z1 = -(pw / 2 + bw / 2);
    const z2 = pw / 2 + bw / 2;

    G3.dist = Math.max(L, W) * 1.55 + 5;

    // =================================================
    // BASE E GRAMADO
    // =================================================

    // Gramado externo
    flat(
        L + 3,
        W + 3,
        0x85898c,
        0,
        -0.16,
        0
    );
    
    // Piso interno
    flat(
        L,
        W,
        0xc7bda8,
        0,
        -0.08,
        0
    );

    meshBox(
        L, 0.12, W,
        0xb8ad96,
        0, -0.07, 0
    );

    // Caminho central
    flat(
        len,
        pw,
        0xc9bda6,
        0,
        0.012,
        0
    );

    for (const z of [-pw / 2, pw / 2]) {
        meshBox(
            len, 0.035, 0.045,
            0x9a8d75,
            0, 0.04, z
        );
    }

    // =================================================
    // DOIS CANTEIROS
    // =================================================

    for (const [idx, z] of [[0, z1], [1, z2]]) {

        // Estrutura de madeira
        meshBox(
            len + 0.12,
            bh,
            bw + 0.12,
            0x92765d,
            0,
            bh / 2,
            z
        );

        // Terra
        meshBox(
            len,
            bh * 0.18,
            bw,
            0x654c3c,
            0,
            bh * 0.91,
            z
        );

        flat(
            len - 0.08,
            bw - 0.08,
            0x493b30,
            0,
            bh + 0.012,
            z
        );

        // Plantas
        const cols = Math.max(
            3,
            Math.floor(len / 0.48)
        );

        const rows = Math.max(
            2,
            Math.floor(bw / 0.43)
        );

        let p = 0;

        for (let a = 0; a < cols; a++) {
            for (let b = 0; b < rows; b++) {

                const x =
                    -len / 2 + 0.22 +
                    a * (len - 0.44) / Math.max(1, cols - 1);

                const zz =
                    z - bw / 2 + 0.2 +
                    b * (bw - 0.4) / Math.max(1, rows - 1);

                addPlant(x, zz, p++, bedTop);
            }
        }

        // Estufa sobre o canteiro
        addGreenhouse(len, bw, z, bh, idx);

        // Bordas superiores de madeira
        meshBox(
            len + 0.1, 0.09, 0.08,
            0xb18b68,
            0, bh + 0.035, z - bw / 2
        );

        meshBox(
            len + 0.1, 0.09, 0.08,
            0xb18b68,
            0, bh + 0.035, z + bw / 2
        );

        meshBox(
            0.08, 0.09, bw,
            0xb18b68,
            -len / 2, bh + 0.035, z
        );

        meshBox(
            0.08, 0.09, bw,
            0xb18b68,
            len / 2, bh + 0.035, z
        );
    }

    // =================================================
    // ACESSOS NAS EXTREMIDADES
    // =================================================

    flat(
        0.6, W,
        0xc9bda6,
        -L / 2 + 0.3,
        0.015,
        0
    );

    flat(
        0.6, W,
        0xc9bda6,
        L / 2 - 0.3,
        0.015,
        0
    );

    // =================================================
    // SEIS LUMINÁRIAS
    // Três de cada lado
    // =================================================

    const lampZ = W / 2 + 0.55;

    for (const x of [-L / 3, 0, L / 3]) {
        addLamp(x, -lampZ);
        addLamp(x, lampZ);
    }

    // =================================================
    // CERCA E PORTÃO NO CANTO
    // =================================================

    addFence(L, W);

    // =================================================
    // FLORES AO REDOR
    // =================================================

    const flowerPositions = [
        [-L / 2 - 0.45, -W / 2 - 0.45],
        [-L / 2 + 0.3, -W / 2 - 0.55],
        [0, -W / 2 - 0.55],
        [L / 2 - 0.4, -W / 2 - 0.45],
        [L / 2 + 0.45, 0],
        [L / 2 + 0.45, W / 2 - 0.4],
        [0, W / 2 + 0.5],
        [-L / 2 + 0.4, W / 2 + 0.5],
        [-L / 2 - 0.45, 0]
    ];

    flowerPositions.forEach(([x, z]) => {
        addFlower(x, z);
    });

    // =================================================
    // PLAQUINHAS DOS CANTEIROS
    // =================================================

    for (const [i, z] of [[1, z1], [2, z2]]) {
        meshBox(
            0.34,
            0.22,
            0.035,
            0xe4ddc9,
            -L / 2 + 0.42,
            bh + 0.4,
            z
        );
    }

    // =================================================
    // INFORMAÇÕES DA HORTA
    // =================================================

    $g('#gardenInfo').innerHTML = `
        <p>
            <strong>2 canteiros elevados</strong><br>
            ${len.toFixed(1)} m × ${bw.toFixed(1)} m cada
        </p>

        <p>
            <strong>Caminho central</strong><br>
            ${len.toFixed(1)} m de comprimento ×
            ${pw.toFixed(1)} m de largura
        </p>

        <p>
            <strong>Área total:</strong>
            ${(L * W).toFixed(1)} m²
        </p>

        <p>
            <strong>Área plantada:</strong>
            ${(2 * len * bw).toFixed(1)} m²
        </p>

        <p>
            <strong>Volume de terra:</strong>
            ${(2 * len * bw * bh).toFixed(2)} m³
        </p>
    `;

    setClimate(G3.climate);
}

// =====================================================
// CLIMA: DIA E NOITE
// =====================================================

function setClimate(mode) {
    G3.climate = mode;

    const night = mode === 'night';

    if (!G3.ready) return;

    // Céu
    G3.scene.background = new THREE.Color(
        night ? 0x17232b : 0xdce8df
    );

    // Iluminação ambiente
    G3.ambient.intensity = night ? 0.48 : 1.15;

    G3.ambient.color.set(
        night ? 0x8296b0 : 0xf4f2e8
    );

    // Luz natural
    G3.sun.intensity = night ? 0.08 : 1.15;

    G3.sun.color.set(
        night ? 0x829ac0 : 0xffedcf
    );

    // Acender e apagar as seis luminárias
    G3.lights.forEach(({ light, head }) => {

        light.intensity = night ? 2.8 : 0;

        head.material.color.set(
            night ? 0xfff5df : 0xffffff
        );

        head.material.emissive.set(
            night ? 0xffe8bd : 0x000000
        );

        head.material.emissiveIntensity = night ? 2 : 0;
    });

    // Texto de informação
    $g('#climateText').textContent = night
        ? 'Céu noturno, ambiente escurecido e seis luminárias acesas ao redor da horta.'
        : 'Luz natural suave, céu claro e luminárias apagadas.';

    $g('#lampLegend').hidden = !night;

    // Botão ativo
    document.querySelectorAll('.climate-btn').forEach(b => {
        b.classList.toggle(
            'active',
            b.dataset.climate === mode
        );
    });
}

// =====================================================
// EVENTOS DOS BOTÕES
// =====================================================

// =====================================================
// MEDIDAS SALVAS NO BANCO / PERMISSÕES
// =====================================================

const gardenInputs = ['#gl', '#gw', '#gb', '#gp', '#gh'];

function lerMedidasHorta() {
    return {
        comprimento: Number($g('#gl').value),
        largura: Number($g('#gw').value),
        canteiro: Number($g('#gb').value),
        caminho: Number($g('#gp').value),
        altura: Number($g('#gh').value),
        estufa1: G3.greenhouses[0],
        estufa2: G3.greenhouses[1]
    };
}

async function carregarHorta() {
    try {
        const resp = await fetch('api/horta.php');
        const data = await resp.json();

        if (!resp.ok) {
            throw new Error(data.error || 'Erro ao carregar a horta.');
        }

        const c = data.config;

        $g('#gl').value = Number(c.comprimento);
        $g('#gw').value = Number(c.largura);
        $g('#gb').value = Number(c.canteiro);
        $g('#gp').value = Number(c.caminho);
        $g('#gh').value = Number(c.altura);

        G3.greenhouses = [!!Number(c.estufa1), !!Number(c.estufa2)];

        $g('#greenhouse1').checked = G3.greenhouses[0];
        $g('#greenhouse2').checked = G3.greenhouses[1];

        if (G3.ready) {
            buildGarden();
        }

    } catch (e) {
        $g('#gardenSaveMsg').textContent = e.message;
    }
}

async function salvarHorta() {
    if (!PODE_EDITAR) return;

    const m = lerMedidasHorta();

    if (2 * m.canteiro + m.caminho > m.largura) {
        $g('#gardenSaveMsg').textContent =
            'Medidas não salvas: a largura não comporta os canteiros e o caminho.';

        return;
    }

    try {
        const resp = await fetch('api/horta.php', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(m)
        });

        const data = await resp.json();

        if (!resp.ok) {
            throw new Error(data.error || 'Erro ao salvar a horta.');
        }

        $g('#gardenSaveMsg').textContent = 'Medidas e estufas salvas.';

    } catch (e) {
        $g('#gardenSaveMsg').textContent = e.message;
    }
}

$g('#generateGarden').addEventListener('click', () => {
    buildGarden();
    salvarHorta();
});

// Estufas: liga e desliga sem refazer a horta inteira
[0, 1].forEach(i => {
    $g('#greenhouse' + (i + 1)).addEventListener('change', e => {
        G3.greenhouses[i] = e.target.checked;

        if (G3.ghGroups[i]) {
            G3.ghGroups[i].visible = e.target.checked;
        }

        salvarHorta();
    });
});

$g('#gateBtn').addEventListener('click', toggleGate);

// Conta de visualização: só olha, não altera as medidas
if (!PODE_EDITAR) {
    gardenInputs.forEach(id => { $g(id).disabled = true; });

    $g('#greenhouse1').disabled = true;
    $g('#greenhouse2').disabled = true;
    $g('#generateGarden').hidden = true;
    $g('#gardenSaveMsg').textContent =
        'Conta de visualização: as medidas são definidas pelo editor.';
}

carregarHorta();

$g('#zoomIn').addEventListener(
    'click',
    () => zoomGarden(0.82)
);

$g('#zoomOut').addEventListener(
    'click',
    () => zoomGarden(1.22)
);

document.querySelectorAll('.climate-btn').forEach(b => {
    b.addEventListener('click', () => {
        setClimate(b.dataset.climate);
    });
});

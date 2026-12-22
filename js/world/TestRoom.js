export class TestRoom {
  constructor(THREE, scene, registry, ui) {
    this.THREE = THREE;
    this.scene = scene;
    this.registry = registry;
    this.ui = ui;
    this.colliders = [];
  }

  build() {
    this.createRoom();
    this.createDecor();
    this.createInteractableCube();
  }

  createRoom() {
    const T = this.THREE;
    const floorTexture = this.createFloorTexture();
    floorTexture.wrapS = T.RepeatWrapping;
    floorTexture.wrapT = T.RepeatWrapping;
    floorTexture.repeat.set(5, 5);
    floorTexture.colorSpace = T.SRGBColorSpace;
    const floor = new T.Mesh(
      new T.BoxGeometry(20, 0.3, 20),
      new T.MeshStandardMaterial({ map: floorTexture, roughness: 0.88 })
    );
    floor.position.y = -0.15;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const wallMaterial = new T.MeshStandardMaterial({ color: 0xe5d9d2, roughness: 0.92 });
    const sideMaterial = new T.MeshStandardMaterial({ color: 0xcbb8b7, roughness: 0.95 });
    this.addWall(new T.Vector3(0, 2.5, -10), new T.Vector3(20, 5, 0.4), wallMaterial, -10.3, -9.7, -10, 10);
    this.addWall(new T.Vector3(0, 2.5, 10), new T.Vector3(20, 5, 0.4), wallMaterial, 9.7, 10.3, -10, 10);
    this.addWall(new T.Vector3(-10, 2.5, 0), new T.Vector3(0.4, 5, 20), sideMaterial, -10, 10, -10.3, -9.7);
    this.addWall(new T.Vector3(10, 2.5, 0), new T.Vector3(0.4, 5, 20), sideMaterial, -10, 10, 9.7, 10.3);

    const trimMaterial = new T.MeshStandardMaterial({ color: 0x8f747d, roughness: 0.72 });
    for (const [x, z, sx, sz] of [[0, -9.76, 19.5, .12], [0, 9.76, 19.5, .12], [-9.76, 0, .12, 19.5], [9.76, 0, .12, 19.5]]) {
      const trim = new T.Mesh(new T.BoxGeometry(sx, .22, sz), trimMaterial);
      trim.position.set(x, .11, z);
      trim.castShadow = true;
      this.scene.add(trim);
    }

    const ceilingGlow = new T.Mesh(
      new T.PlaneGeometry(7, 3.2),
      new T.MeshBasicMaterial({ color: 0xffd7c4, transparent: true, opacity: .22, side: T.DoubleSide })
    );
    ceilingGlow.rotation.x = Math.PI / 2;
    ceilingGlow.position.set(0, 4.92, -2.6);
    this.scene.add(ceilingGlow);
  }

  addWall(position, size, material, minZ, maxZ, minX, maxX) {
    const wall = new this.THREE.Mesh(new this.THREE.BoxGeometry(size.x, size.y, size.z), material);
    wall.position.copy(position);
    wall.castShadow = true;
    wall.receiveShadow = true;
    this.scene.add(wall);
    this.colliders.push({ minX, maxX, minZ, maxZ });
  }

  createFloorTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#a77e70";
    ctx.fillRect(0, 0, 256, 256);
    const plankColors = ["#c1957e", "#b68a75", "#ca9f87", "#a97f6f", "#bd907d"];
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      for (let col = 0; col < 4; col++) {
        const x = col * 64 + (row % 2) * 16 - 16;
        ctx.fillStyle = plankColors[(row * 3 + col) % plankColors.length];
        ctx.fillRect(x + 1, y + 1, 62, 30);
        ctx.strokeStyle = "rgba(70,42,38,.3)";
        ctx.strokeRect(x + 1, y + 1, 62, 30);
        ctx.strokeStyle = "rgba(255,231,211,.14)";
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 9);
        ctx.lineTo(x + 54, y + 9);
        ctx.stroke();
      }
    }
    const texture = new this.THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;
    return texture;
  }

  createDecor() {
    const T = this.THREE;
    const rug = new T.Mesh(
      new T.BoxGeometry(5.8, .05, 3.5),
      new T.MeshStandardMaterial({ color: 0x777c9e, roughness: .98 })
    );
    rug.position.set(0, .02, 1.4);
    rug.receiveShadow = true;
    this.scene.add(rug);
    const rugLine = new T.Mesh(new T.BoxGeometry(5.55, .012, .08), new T.MeshStandardMaterial({ color: 0xe6b5c5 }));
    rugLine.position.set(0, .05, -.27);
    this.scene.add(rugLine);

    const board = new T.Mesh(
      new T.BoxGeometry(3.7, 1.25, .12),
      new T.MeshStandardMaterial({ color: 0x766274, roughness: .7 })
    );
    board.position.set(0, 3.25, -9.68);
    this.scene.add(board);
    const boardFace = new T.Mesh(
      new T.PlaneGeometry(3.35, .92),
      new T.MeshBasicMaterial({ map: this.makeSignTexture(), transparent: false })
    );
    boardFace.position.set(0, 3.25, -9.605);
    this.scene.add(boardFace);

    const lamp = new T.PointLight(0xffc8a4, 1.15, 13);
    lamp.position.set(-4.5, 3.2, -2.4);
    this.scene.add(lamp);
    const lampShade = new T.Mesh(
      new T.SphereGeometry(.22, 14, 10),
      new T.MeshStandardMaterial({ color: 0xffd7ad, emissive: 0x8c4922, emissiveIntensity: .55 })
    );
    lampShade.position.copy(lamp.position);
    this.scene.add(lampShade);

    this.createPlant(-7.2, -6.7);
    this.createPlant(7.3, -6.5);
    this.createSideTable(-6.8, 2.8);
    this.createSideTable(6.8, 2.8);
  }

  makeSignTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#59485e";
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = "#ffd7e4";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PHÒNG THỬ NGHIỆM", 256, 58);
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillStyle = "#d8d3e8";
    ctx.fillText("Sinh nhật Vy · Build 01", 256, 91);
    return new this.THREE.CanvasTexture(canvas);
  }

  createPlant(x, z) {
    const T = this.THREE;
    const pot = new T.Mesh(new T.CylinderGeometry(.28, .22, .48, 12), new T.MeshStandardMaterial({ color: 0xb76f78, roughness: .8 }));
    pot.position.set(x, .24, z);
    pot.castShadow = true;
    this.scene.add(pot);
    const stemMaterial = new T.MeshStandardMaterial({ color: 0x558766, roughness: .85 });
    for (let i = 0; i < 5; i++) {
      const leaf = new T.Mesh(new T.SphereGeometry(.32, 10, 8), stemMaterial);
      leaf.scale.set(.38, 1.0, .28);
      leaf.position.set(x + Math.sin(i * 1.25) * .22, .72 + (i % 2) * .16, z + Math.cos(i * 1.25) * .18);
      leaf.rotation.z = (i - 2) * .22;
      this.scene.add(leaf);
    }
    this.colliders.push({ minX: x - .32, maxX: x + .32, minZ: z - .32, maxZ: z + .32 });
  }

  createSideTable(x, z) {
    const T = this.THREE;
    const wood = new T.MeshStandardMaterial({ color: 0x8c625b, roughness: .76 });
    const top = new T.Mesh(new T.BoxGeometry(1.25, .16, .78), wood);
    top.position.set(x, .78, z);
    top.castShadow = true;
    this.scene.add(top);
    for (const dx of [-.48, .48]) for (const dz of [-.25, .25]) {
      const leg = new T.Mesh(new T.BoxGeometry(.12, .72, .12), wood);
      leg.position.set(x + dx, .36, z + dz);
      this.scene.add(leg);
    }
    this.colliders.push({ minX: x - .66, maxX: x + .66, minZ: z - .42, maxZ: z + .42 });
  }

  createInteractableCube() {
    const T = this.THREE;
    const material = new T.MeshStandardMaterial({
      color: 0x75cfff, roughness: .35, metalness: .04,
      emissive: 0x12364f, emissiveIntensity: .5
    });
    const cube = new T.Mesh(new T.BoxGeometry(1.8, 1.8, 1.8), material);
    cube.position.set(0, .92, -4.2);
    cube.castShadow = true;
    cube.receiveShadow = true;
    this.scene.add(cube);

    const outline = new T.LineSegments(
      new T.EdgesGeometry(cube.geometry),
      new T.LineBasicMaterial({ color: 0xe7f8ff, transparent: true, opacity: .58 })
    );
    outline.scale.setScalar(1.012);
    cube.add(outline);

    const pedestal = new T.Mesh(
      new T.CylinderGeometry(1.48, 1.58, .16, 36),
      new T.MeshStandardMaterial({ color: 0x8e718b, roughness: .5, metalness: .1 })
    );
    pedestal.position.set(0, .08, -4.2);
    pedestal.castShadow = true;
    this.scene.add(pedestal);
    this.colliders.push({ minX: -1.05, maxX: 1.05, minZ: -5.25, maxZ: -3.15 });

    this.registry.register({
      id: "test-cube",
      object: cube,
      label: "Khối lập phương",
      actionLabel: "Chạm để tương tác",
      onAim: (isAimed) => {
        material.emissive.setHex(isAimed ? 0x4e284c : 0x12364f);
        material.emissiveIntensity = isAimed ? 1.0 : .5;
      },
      onInteract: () => this.ui.showToast("Bà vừa tương tác với khối lập phương! Build 01 hoạt động rồi.")
    });
  }

  createWaveHand(camera) {
    const T = this.THREE;
    const group = new T.Group();
    const skin = new T.MeshStandardMaterial({ color: 0xe4ae91, roughness: .82 });
    const sleeveMaterial = new T.MeshStandardMaterial({ color: 0x8e5369, roughness: .9 });
    const sleeve = new T.Mesh(new T.CylinderGeometry(.075, .095, .34, 10), sleeveMaterial);
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(0, -.11, .17);
    group.add(sleeve);

    const palm = new T.Mesh(new T.SphereGeometry(.13, 12, 10), skin);
    palm.scale.set(.95, 1.08, .48);
    palm.position.set(0, .04, -.08);
    group.add(palm);
    for (let index = 0; index < 4; index++) {
      const finger = new T.Mesh(new T.CylinderGeometry(.026, .031, .15, 8), skin);
      finger.position.set((index - 1.5) * .066, .18, -.075);
      finger.rotation.z = (1.5 - index) * .09;
      group.add(finger);
    }
    const thumb = new T.Mesh(new T.SphereGeometry(.055, 9, 8), skin);
    thumb.position.set(-.145, .035, -.075);
    thumb.scale.set(1.15, .72, .7);
    group.add(thumb);

    group.position.set(.43, -.49, -.82);
    group.visible = false;
    camera.add(group);
    return group;
  }}

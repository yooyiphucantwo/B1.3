export class HouseWorld {
  constructor(THREE, scene, registry, ui) {
    this.T = THREE;
    this.scene = scene;
    this.registry = registry;
    this.ui = ui;
    this.colliders = [];
    this.dynamicDoors = [];
    this.lamps = [];
    this.fireflies = null;
    this.clock = 0;
  }
  build() {
    this.createSky();
    this.createYard();
    this.createHouse();
    this.createShed();
    this.createNeighbours();
    this.createFireflies();
  }
  mat(color, roughness = 0.86, extra = {}) {
    return new this.T.MeshStandardMaterial({ color, roughness, ...extra });
  }
  box(name, x, y, z, sx, sy, sz, material, collider = false) {
    const mesh = new this.T.Mesh(new this.T.BoxGeometry(sx, sy, sz), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    if (collider) this.colliders.push({
      minX: x - sx / 2, maxX: x + sx / 2,
      minZ: z - sz / 2, maxZ: z + sz / 2
    });
    return mesh;
  }
  createSky() {
    const T = this.T;
    const sky = new T.Mesh(
      new T.SphereGeometry(95, 32, 20),
      new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: { time: { value: 0 } },
        vertexShader: `varying vec3 vWorld; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `
          uniform float time; varying vec3 vWorld;
          float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
          void main(){
            vec3 d=normalize(vWorld); float h=max(d.y,0.0);
            vec3 c=mix(vec3(0.012,0.018,0.055),vec3(0.035,0.075,0.16),pow(h,.55));
            float band=sin(d.x*8.0+d.z*4.0+time*.12+sin(d.z*7.0)*.8);
            float veil=smoothstep(.35,.95,band)*smoothstep(-.05,.55,d.y)*smoothstep(.0,.18,1.0-abs(d.x));
            vec3 aurora=mix(vec3(.08,.85,.65),vec3(.42,.28,.95),.5+.5*sin(d.z*5.0+time*.08));
            c+=aurora*veil*.32;
            vec2 g=floor((d.xz/(abs(d.y)+.25))*180.0);
            float star=step(.997,hash(g));
            c+=vec3(.7,.82,1.0)*star*(.55+.45*sin(time*1.8+hash(g)*6.28));
            gl_FragColor=vec4(c,1.0);
          }`
      })
    );
    sky.name = "AuroraSky";
    this.scene.add(sky);
    this.skyMaterial = sky.material;
    const moon = new T.Mesh(new T.SphereGeometry(2.1, 24, 20),
      new T.MeshBasicMaterial({ color: 0xffefcf }));
    moon.position.set(-27, 34, -58);
    this.scene.add(moon);
    const halo = new T.Mesh(new T.SphereGeometry(2.8, 20, 16),
      new T.MeshBasicMaterial({ color: 0xffe9bd, transparent: true, opacity: .12 }));
    halo.position.copy(moon.position);
    this.scene.add(halo);
  }
  createYard() {
    const T = this.T;
    const grass = this.mat(0x344b3d);
    const ground = new T.Mesh(new T.PlaneGeometry(52, 52), grass);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -.18;
    ground.receiveShadow = true;
    this.scene.add(ground);
    const path = this.box("Stone walkway", 0, -.04, 7.2, 3.4, .12, 8.2, this.mat(0x777b78));
    for (let i = 0; i < 9; i++) {
      const stone = this.box("Path stone", 0, .025, 3.5 + i * .9, 2.6, .05, .62,
        this.mat(i % 2 ? 0x8c8b84 : 0x777d7d));
      stone.castShadow = false;
    }
    for (let i = 0; i < 18; i++) {
      const x = Math.sin(i * 12.7) * 15;
      const z = Math.cos(i * 8.3) * 16;
      if (Math.abs(x) < 8 && z < 8) continue;
      this.createTree(x, z, .8 + (i % 4) * .16);
    }
    this.createFence();
  }
  createFence() {
    const wood = this.mat(0x705b50);
    for (let i = -10; i <= 10; i++) {
      for (const z of [-18, 18]) this.box("Fence post", i * 1.7, .65, z, .13, 1.3, .13, wood);
      for (const x of [-18, 18]) this.box("Fence post", x, .65, i * 1.7, .13, 1.3, .13, wood);
    }
  }
  createTree(x, z, scale) {
    const T = this.T;
    const trunk = new T.Mesh(new T.CylinderGeometry(.16*scale,.23*scale,2.1*scale,8), this.mat(0x604536));
    trunk.position.set(x, 1.05*scale, z);
    this.scene.add(trunk);
    const crown = new T.Mesh(new T.IcosahedronGeometry(1.25*scale, 1), this.mat(0x41694d));
    crown.position.set(x, 2.35*scale, z);
    crown.scale.set(1,1.15,.92);
    this.scene.add(crown);
    this.colliders.push({ minX:x-.35*scale,maxX:x+.35*scale,minZ:z-.35*scale,maxZ:z+.35*scale });
  }
  createHouse() {
    const T = this.T;
    const wall = this.mat(0xe7d8ce);
    const accent = this.mat(0x9d7774);
    const wood = this.mat(0x8b6251);
    const tile = this.mat(0x5d5868);
    this.box("House foundation",0,-.12,0,14.8,.25,10.8,this.mat(0x8c8582));
    this.box("Interior floor",0,.015,0,14,.08,10,this.mat(0xc89f82));
    this.box("Back wall",0,1.65,-5,14,3.3,.22,wall,true);
    this.box("Left wall",-7,1.65,0,.22,3.3,10,wall,true);
    this.box("Right wall",7,1.65,0,.22,3.3,10,wall,true);
    this.box("Front wall left",-4.6,1.65,5,4.8,3.3,.22,wall,true);
    this.box("Front wall right",4.6,1.65,5,4.8,3.3,.22,wall,true);
    this.box("Front lintel",0,3.05,5,4.4,.5,.22,wall,true);
    this.box("Partition A left",-3.35,1.55,-.15,7.3,3.1,.18,wall,true);
    this.box("Partition A right",4.3,1.55,-.15,5.2,3.1,.18,wall,true);
    this.box("Bedroom one partition left",-5.25,1.55,2.0,3.5,3.1,.18,wall,true);
    this.box("Bedroom one partition right",1.45,1.55,2.0,1.1,3.1,.18,wall,true);
    this.box("Partition B",2.2,1.55,-2.55,.18,3.1,4.9,wall,true);
    this.box("Partition C",2.2,1.55,3.05,.18,3.1,3.9,wall,true);
    for (const z of [-4.82,4.82]) this.box("Wall base trim",0,.16,z,13.7,.22,.12,accent);
    for (const x of [-6.82,6.82]) this.box("Wall base trim",x,.16,0,.12,.22,9.7,accent);
    this.plaque(-4.2,2.3,-4.82,"PHÒNG KHÁCH");
    this.plaque(4.4,2.3,-4.82,"BẾP");
    this.plaque(-4.2,2.3,4.82,"PHÒNG NGỦ 1");
    this.plaque(4.3,2.3,4.82,"PHÒNG NGỦ 2");
    this.createDoor("front-door",0,1.35,5,1.35,.12,2.7,0,"Cửa chính");
    this.createDoor("living-bedroom-door",1.0,1.25,-.15,.95,.12,2.5,0,"Cửa phòng khách");
    this.createDoor("bedroom-one-door",-3.0,1.25,2.0,.9,.12,2.5,0,"Cửa phòng ngủ 1");
    this.createDoor("bedroom-two-door",2.2,1.25,.5,.9,.12,2.5,Math.PI/2,"Cửa phòng ngủ 2");
    this.createWindows();
    this.createFurniture(wood, tile);
    this.createCeilingFans();
    this.createAirConditioners();
    this.createLamps();
    this.createSwitches();
  }
  plaque(x,y,z,label) {
    const T=this.T;
    const canvas=document.createElement("canvas"); canvas.width=512; canvas.height=96;
    const c=canvas.getContext("2d"); c.fillStyle="#68545a"; c.fillRect(0,0,512,96);
    c.fillStyle="#fff0df"; c.font="bold 36px sans-serif"; c.textAlign="center"; c.fillText(label,256,62);
    const m=new T.Mesh(new T.PlaneGeometry(2.2,.42),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas)}));
    m.position.set(x,y,z); if(z>0)m.rotation.y=Math.PI; this.scene.add(m);
  }
  createDoor(id,x,y,z,w,d,h,rotation,label) {
    const T=this.T, group=new T.Group();
    const leaf=new T.Mesh(new T.BoxGeometry(w,h,d),this.mat(0x936c57));
    leaf.position.set(w/2,h/2,0); group.add(leaf);
    const panel=this.box("Door inset",0,0,0,.01,.01,.01,this.mat(0x805b4c));
    group.add(panel); panel.position.set(w/2,h*.58,d/2+.008); panel.scale.set(w*.72,.34,.015);
    const knob=new T.Mesh(new T.SphereGeometry(.075,10,8),this.mat(0xd8b66d,.3,{metalness:.65}));
    knob.position.set(w*.82,h*.48,d/2+.08); group.add(knob);
    group.position.set(x-w/2,y-h/2,z); group.rotation.y=rotation;
    this.scene.add(group);
    const sideways=Math.abs(Math.sin(rotation))>.5;
    const collider=sideways
      ? {minX:x-d/2-.06,maxX:x+d/2+.06,minZ:z-w/2-.06,maxZ:z+w/2+.06}
      : {minX:x-w/2-.06,maxX:x+w/2+.06,minZ:z-d/2-.06,maxZ:z+d/2+.06};
    this.colliders.push(collider);
    let opened=false;
    this.registry.register({id,object:group,label,actionLabel:"Mở / đóng",
      onInteract:()=>{
        opened=!opened; group.rotation.y=rotation+(opened?Math.PI/2:0);
        collider.enabled=!opened;
        this.ui.showToast(opened?"Đã mở cửa.":"Đã đóng cửa.");
      },
      onAim:(aim)=>leaf.material.emissive.setHex(aim?0x30201a:0x000000)
    });
    this.dynamicDoors.push({group,collider});
  }
  createWindows() {
    const T=this.T;
    for (const [i,x] of [-5,0,5].entries()) {
      const frame=this.box("Window frame",x,2.05,-5.02,1.8,1.25,.12,this.mat(0x725b57));
      const glass=this.box("Window glass",x,2.05,-5.09,1.58,1.03,.035,
        new T.MeshStandardMaterial({color:0x9dc8d5,transparent:true,opacity:.34,roughness:.18}));
      const sash=new T.Group(); sash.position.set(x-.78,2.05,-5.12);
      const pane=new T.Mesh(new T.BoxGeometry(1.56,1.02,.045),this.mat(0x9bc8d4,.2,{transparent:true,opacity:.28}));
      pane.position.x=.78; sash.add(pane); this.scene.add(sash);
      this.registry.register({id:`window-${i+1}`,object:sash,label:"Cửa sổ",actionLabel:"Mở / đóng cửa sổ",
        onInteract:()=>{sash.rotation.y=sash.rotation.y===0?-.9:0;this.ui.showToast("Cửa sổ đã đổi trạng thái.");}});
    }
  }
  createFurniture(wood, tile) {
    const T=this.T;
    this.box("Sofa base",-4,.42,-1.9,3.1,.65,1.15,this.mat(0x777c9c),true);
    this.box("Sofa back",-4,1.05,-2.38,3.1,1.05,.28,this.mat(0x858aa8),true);
    for(let i=0;i<3;i++) this.box("Sofa cushion",-4.95+i*.95,.83,-1.85,.82,.18,.83,this.mat([0xd6b8c0,0xb5c6c5,0xe4cdb0][i]));
    this.box("Coffee table",-4,.48,.1,2.1,.12,1.15,wood,true);
    for(const x of [-4.8,-3.2])for(const z of [-.32,.52])this.box("Table leg",x,.23,z,.1,.46,.1,wood);
    this.box("TV cabinet",-4, .42,-4.1,2.5,.75,.5,wood,true);
    this.box("Television",-4,1.35,-4.05,2.2,1.25,.12,this.mat(0x151b25));
    this.box("Kitchen counter",4.9,.52,-3.9,3.4,1.0,.8,wood,true);
    this.box("Counter top",4.9,1.06,-3.9,3.5,.1,.9,this.mat(0xd9d1c7));
    this.box("Dining table",4.4,.78,-1.2,2.2,.14,1.25,wood,true);
    for(const x of [3.5,5.3])for(const z of [-1.65,-.75])this.box("Dining chair",x,.48,z,.48,.85,.48,this.mat(0x9a7868),true);
    this.createBed(-4.8,3.5,0xd3aab7,wood);
    this.createBed(4.6,3.5,0x9eb8c5,wood);
    this.box("Wardrobe",-6.15,1.35,2.2,1.1,2.7,1.2,wood,true);
    this.box("Wardrobe",-6.15,1.35,-2.2,1.1,2.7,1.2,wood,true);
    for(const x of [-6.45,-5.85])this.box("Wardrobe handle",x,1.35,2.82,.045,.34,.045,this.mat(0xd9c08a));
    this.box("Bathroom tile floor",5.2,.075,2.9,3.2,.06,3.5,tile);
    this.box("Shower tray",5.8,.18,3.75,1.1,.22,1.1,this.mat(0xe4e7e8),true);
    this.box("Bathroom sink",3.6,.82,4.1,.9,.18,.55,this.mat(0xe9e9e5),true);
    const toilet=new T.Mesh(new T.CylinderGeometry(.32,.36,.55,16),this.mat(0xf0efea));
    toilet.position.set(5.9,.35,2.1); this.scene.add(toilet);
    this.colliders.push({minX:5.5,maxX:6.3,minZ:1.7,maxZ:2.5});
  }
  createBed(x,z,color,wood) {
    this.box("Bed frame",x,.32,z,2.5,.42,3.2,wood,true);
    this.box("Mattress",x,.62,z,2.38,.22,3.08,this.mat(0xe9ded8));
    this.box("Quilt",x,.77,z+.35,2.32,.12,2.15,this.mat(color));
    for(const dx of [-.62,.62])this.box("Pillow",x+dx,.83,z-1.12,.85,.2,.55,this.mat(0xf2e9e1));
    this.box("Headboard",x,1.15,z-1.65,2.6,1.1,.16,wood);
  }
  createCeilingFans() {
    for(const [x,z] of [[-4,-2],[4,-2],[-4,3.5],[4,3.5]]) {
      const hub=new this.T.Mesh(new this.T.CylinderGeometry(.18,.18,.22,12),this.mat(0x8a8d91));
      hub.position.set(x,3.05,z); this.scene.add(hub);
      const blades=new this.T.Group(); blades.position.set(x,3.0,z); this.scene.add(blades);
      for(let i=0;i<4;i++){const b=this.box("Fan blade",0,0,0,1.05,.045,.22,this.mat(0xb8b1aa));b.position.set(Math.cos(i*Math.PI/2)*.58,0,Math.sin(i*Math.PI/2)*.58);b.rotation.y=-i*Math.PI/2;blades.add(b);}
      this.fans ||= []; this.fans.push(blades);
    }
  }
  createAirConditioners() {
    for(const [x,z] of [[-5,-4.55],[5,-4.55],[-5,4.55],[5,4.55]]) {
      const ac=this.box("Air conditioner",x,2.65,z,1.55,.48,.42,this.mat(0xf0eee9));
      this.box("AC vent",x,2.48,z+.22,1.15,.06,.035,this.mat(0x7d8589));
      const dot=this.box("AC indicator",x+.58,2.68,z+.23,.06,.06,.025,this.mat(0x8ce2ce, .3,{emissive:0x3c9b82,emissiveIntensity:.7}));
    }
  }
  createLamps() {
    for(const [i,x,z] of [[0,-4,-2],[1,4,-2],[2,-4,3.5],[3,4,3.5]].entries()) {
      const shade=new this.T.Mesh(new this.T.CylinderGeometry(.34,.5,.24,16),this.mat(0xffdfad,.65,{emissive:0x6b4321,emissiveIntensity:.28}));
      shade.position.set(x,2.86,z); this.scene.add(shade);
      const light=new this.T.PointLight(0xffd6a5,.8,7); light.position.set(x,2.65,z); this.scene.add(light);
      this.lamps.push({light,shade,on:true});
    }
  }
  createSwitches() {
    for(let i=0;i<this.lamps.length;i++) {
      const x=i%2===0?-5.9:5.9, z=i<2?-.9:4.35;
      const plate=this.box("Light switch",x,1.25,z,.16,.28,.07,this.mat(0xe9e3d8));
      const toggle=this.box("Switch toggle",x,1.25,z+.05,.07,.14,.035,this.mat(0x8bc6b5));
      this.registry.register({id:`light-switch-${i+1}`,object:plate,label:"Công tắc đèn",actionLabel:"Bật / tắt đèn",
        onInteract:()=>{const lamp=this.lamps[i];lamp.on=!lamp.on;lamp.light.visible=lamp.on;lamp.shade.material.emissiveIntensity=lamp.on?.65:.03;toggle.material.color.setHex(lamp.on?0x8bc6b5:0x777777);this.ui.showToast(lamp.on?"Đèn đã bật.":"Đèn đã tắt.");}});
    }
  }
  createShed() {
    const wood=this.mat(0x74513f), roof=this.mat(0x4b4b5d);
    this.box("Locked shed floor",12,.05,7,4,.2,3.8,this.mat(0x77716c));
    this.box("Shed back",12,1.5,5.1,4,3,.18,wood,true);
    this.box("Shed left",10,1.5,7, .18,3,4,wood,true);
    this.box("Shed right",14,1.5,7,.18,3,4,wood,true);
    this.box("Shed roof",12,3.1,7,4.4,.3,4.4,roof);
    const door=this.box("Shed locked door",12,1.25,8.9,1.35,2.5,.16,this.mat(0x593d35),true);
    const lock=this.box("Shed lock",12.42,1.3,8.78,.18,.28,.12,this.mat(0xd8b66d));
    this.registry.register({id:"locked-shed",object:door,label:"Nhà kho",actionLabel:"Kiểm tra",
      onInteract:()=>this.ui.showToast("Nhà kho đang khóa. Có lẽ phải chờ đến lúc thích hợp.")});
  }
  createNeighbours() {
    for(const [i,x,z,c] of [[0,-14,-8,0xd6a995],[1,15,-9,0x9eabb9],[2,-14,13,0xb8a8c6],[3,15,14,0xd2c19b]]) {
      const h=4.5+(i%2)*1.2;
      this.box("Neighbour house",x,h/2,z,7,h,6,this.mat(c),true);
      this.box("Neighbour roof",x,h+.25,z,7.5,.5,6.5,this.mat(0x554d5a));
      for(const wx of [-1.8,1.8]) {
        this.box("Neighbour window",x+wx,2.4,z+3.06,1.15,1.25,.08,this.mat(0x526b78));
      }
    }
  }
  createFireflies() {
    const positions=[];
    for(let i=0;i<28;i++)positions.push((Math.sin(i*7.1)*7),.5+(i%5)*.22,(Math.cos(i*3.7)*8)+1);
    const geometry=new this.T.BufferGeometry();
    geometry.setAttribute("position",new this.T.Float32BufferAttribute(positions,3));
    this.fireflies=new this.T.Points(geometry,new this.T.PointsMaterial({color:0xc8ff9b,size:.12,transparent:true,opacity:.9}));
    this.scene.add(this.fireflies);
  }
  update(delta) {
    this.clock+=delta;
    if(this.skyMaterial)this.skyMaterial.uniforms.time.value=this.clock;
    for(const fan of this.fans||[])fan.rotation.y+=delta*.9;
    if(this.fireflies)this.fireflies.visible=this.lamps.filter(l=>l.on).length<=1;
  }
  unlockShed() { this.registry.unregister("locked-shed"); }
}

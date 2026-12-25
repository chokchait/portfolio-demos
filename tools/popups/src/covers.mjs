// What the cover of each game says and which colours it uses. build.mjs puts one entry in each game.
//   back: top and bottom colour. pattern + tone: the shapes behind the picture. edge: outline and depth of the title.
//   fill: colour of each title line. tag and tagInk: the reward label. go, goInk, goEdge: the button. front: what is drawn over the picture.
export const COVERS = {
  fish: { back: ['#aef0dc', '#5fd6c3'], pattern: 'rays', tone: '#c9f7e6', edge: '#0a4f46', fill: ['#fffdf3', '#ffd52e'], tag: '#ff5e4b', tagInk: '#0b2818', go: '#ffcf26', goInk: '#0b2818', goEdge: '#a86f00', front: 'sea', lift: 40,
    th: { title: ['ตกปลา', 'แลกแต้ม'], tag: 'ปลาทองตัวละ 5 แต้ม' }, en: { title: ['Fish for', 'points'], tag: 'Gold fish give 5 points' } },
  claw: { back: ['#0f7a45', '#0a5a33'], pattern: 'spots', tone: '#178a51', edge: '#063a21', fill: ['#fffdf3', '#d9f25f'], tag: '#ffcf26', tagInk: '#0b2818', go: '#fffdf3', goInk: '#0b2818', goEdge: '#063a21', front: 'ground', ground: '#d3ec6a',
    th: { title: ['เพื่อนใหม่', 'มาแล้ว!'], tag: 'คีบได้ ซื้อก่อนใคร 1 วัน' }, en: { title: ['Meet the', 'new crew'], tag: 'Win one, buy it a day early' } },
  mole: { back: ['#d7f59a', '#9ee06a'], pattern: 'rays', tone: '#e6fab8', edge: '#4a2c1b', fill: ['#fffdf3', '#ffd52e'], tag: '#ff5e4b', tagInk: '#0b2818', go: '#0c6a3b', goInk: '#f5fcf1', goEdge: '#063a21', front: 'ground', ground: '#6cc24a',
    th: { title: ['ตัวตุ่น', 'บุกสวน!'], tag: 'ตีครบ 12 แต้ม อัปไซซ์ฟรี' }, en: { title: ['Mole', 'attack!'], tag: '12 points, free upsize' } },
  egg: { back: ['#ffb199', '#ff8a6c'], pattern: 'rays', tone: '#ffc1ad', edge: '#7a2413', fill: ['#fffdf3', '#ffe25a'], tag: '#ffcf26', tagInk: '#0b2818', go: '#0c6a3b', goInk: '#f5fcf1', goEdge: '#063a21', front: 'ground', ground: '#ffd9a0',
    th: { title: ['ตอกไข่', 'ให้ไว!'], tag: 'ลดสูงสุด 20%' }, en: { title: ['Crack', 'them fast'], tag: 'Up to 20% off' } },
  bird: { back: ['#8fe3d3', '#d6f6e6'], pattern: 'dots', tone: '#a5ebdd', edge: '#0a4f46', fill: ['#fffdf3', '#ff7a63'], tag: '#ffcf26', tagInk: '#0b2818', go: '#ffcf26', goInk: '#0b2818', goEdge: '#a86f00', front: 'hills', ground: '#2fa866', lift: 26,
    th: { title: ['เจี๊ยบแดง', 'หัดบิน'], tag: 'ครบ 8 ช่อง แต้ม x2' }, en: { title: ['Red Chick', 'takes off'], tag: '8 gaps, double points' } },
  bush: { back: ['#fff0b0', '#ffdf7a'], pattern: 'spots', tone: '#ffe894', edge: '#0f5a34', fill: ['#fffdf3', '#c6ef6a'], tag: '#ff5e4b', tagInk: '#0b2818', go: '#0c6a3b', goInk: '#f5fcf1', goEdge: '#063a21', front: 'ground', ground: '#a6d95c',
    th: { title: ['ใครซ่อน', 'ในพุ่มไม้?'], tag: 'หาครบ รับขนมฟรี' }, en: { title: ['Who is', 'hiding?'], tag: 'Find 3, get a free sweet' } },
  toss: { back: ['#ffd3c4', '#ffb39c'], pattern: 'dots', tone: '#ffc6b4', edge: '#0f5a34', fill: ['#fffdf3', '#ffd52e'], tag: '#ff5e4b', tagInk: '#0b2818', go: '#0c6a3b', goInk: '#f5fcf1', goEdge: '#063a21', front: 'ground', ground: '#fff0d8',
    th: { title: ['ตะกร้า', 'ยังรออยู่'], tag: 'โยนครบ 3 ชิ้น ส่งฟรี' }, en: { title: ['Your basket', 'is waiting'], tag: 'All 3 in, free delivery' } },
  trail: { back: ['#48c183', '#2a9f60'], pattern: 'hills', tone: '#3fb678', edge: '#0a4527', fill: ['#fffdf3', '#ffe25a'], tag: '#ff8a5c', tagInk: '#0b2818', go: '#ffcf26', goInk: '#0b2818', goEdge: '#8a5b00', front: 'road', ground: '#ffe39a',
    th: { title: ['พาน้องกบ', 'ไปส่งของ'], tag: 'ลดสูงสุด 15%' }, en: { title: ['Help Frog', 'deliver'], tag: 'Up to 15% off' } },
  jar: { back: ['#ffdf57', '#ffc92a'], pattern: 'rays', tone: '#ffe67f', edge: '#0f5a34', fill: ['#fffdf3', '#c6ef6a'], tag: '#ff5e4b', tagInk: '#0b2818', go: '#0c6a3b', goInk: '#f5fcf1', goEdge: '#063a21', front: 'ground', ground: '#ffb51f',
    th: { title: ['เติมโหล', 'ของคุณ'], tag: 'ลด 20% ทั้งโหล' }, en: { title: ['Fill', 'your jar'], tag: '20% off the jar' } },
  plant: { back: ['#c8f5d4', '#97e2b1'], pattern: 'spots', tone: '#b5eec6', edge: '#0f5a34', fill: ['#fffdf3', '#ffd52e'], tag: '#ff5e4b', tagInk: '#0b2818', go: '#0c6a3b', goInk: '#f5fcf1', goEdge: '#063a21', front: 'ground', ground: '#6fcf8f',
    th: { title: ['ต้นอ่อน', 'คิดถึงคุณ'], tag: 'ลดสูงสุด 25%' }, en: { title: ['Your plant', 'missed you'], tag: 'Up to 25% off' } },
  cake: { back: ['#128050', '#0b5e38'], pattern: 'rays', tone: '#17905b', edge: '#063a21', fill: ['#ffd52e', '#fffdf3'], tag: '#ff8a5c', tagInk: '#0b2818', go: '#ffcf26', goInk: '#0b2818', goEdge: '#8a5b00', front: 'ground', ground: '#2fa866',
    th: { title: ['ครบ {n} ครั้ง', 'ฉลองกัน!'], tag: 'วางครบ รับเค้กฟรี' }, en: { title: ['{n} visits!', 'Cake time'], tag: '5 layers, free slice' } },
};

// ฐานข้อมูลสาขา: รหัสโซน -> [รหัสสาขา, ชื่อสาขา]  แก้หรือเพิ่มได้ที่ไฟล์นี้
export const BRANCHES = {
  A1: ['999001', 'SPK'],
  B1: ['999002', 'CBL'],
  B2: ['912001', 'D_12Mueng Rayong001'],
  D1: ['999026', 'RBR'],
  G1: ['999027', 'NPT_GW'],
  H1: ['999014', 'AYA'],
  J1: ['999003', 'NSN-GW'],
  K1: ['999008', 'PKK'],
  L1: ['999009', 'CML'],
  P1: ['999006', 'NMA'],
  P2: ['921001', 'D_21Sang Kha001'],
  P3: ['923003', 'D_23Warin Chamrap003'],
  S1: ['999004', 'KKN'],
  T1: ['999005', 'UDN_GW'],
  V1: ['999010', 'SNI'],
  V2: ['966003', 'D_66Takua Pa002'],
  V3: ['964004', 'D_64Thung Song002'],
  Z1: ['999011', 'SKA-GW'],
  'A1/A0': ['999001', 'SPK'],
  'ช่องรวมพัสดุผิดปกติ': ['พัสดุผิดปกติ', '用於異形物品的集納位'],
  'พัสดุยกเลิก': ['พัสดุยกเลิก', '包裹已取消'],
  'พัสดุสกัดกั้น': ['พัสดุสกัดกั้น', '包裹攔截'],
}

export const TOTAL = 200
export const PER_PAGE = 8
export const PAGES = TOTAL / PER_PAGE

export function getLabel(n, zone) {
  const [code = '', name = ''] = BRANCHES[zone] ?? []
  return { n, zone, code, name }
}

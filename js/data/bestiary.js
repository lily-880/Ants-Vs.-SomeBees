/**
 * 图鉴数据（模仿植物大战僵尸）
 */
export const ANTS = [
  { id: 'Harvester', name: '搬运工', cost: 2, desc: '定期生产食物，是经济基础。' },
  { id: 'Thrower', name: '投掷手', cost: 3, desc: '远程攻击蜜蜂，全距离有效。' },
  { id: 'ShortThrower', name: '短投', cost: 2, desc: '攻击 0-3 格内的蜜蜂。' },
  { id: 'LongThrower', name: '长投', cost: 2, desc: '攻击 5 格及以外的蜜蜂。' },
  { id: 'Wall', name: '盾蚁', cost: 4, desc: '高血量，阻挡蜜蜂前进。' },
  { id: 'Fire', name: '火焰蚁', cost: 5, desc: '受伤时灼烧同格蜜蜂。' },
  { id: 'Hungry', name: '大嘴蚁', cost: 4, desc: '吞噬同格蜜蜂，有冷却。' },
  { id: 'Bodyguard', name: '保镖蚁', cost: 4, desc: '可保护另一只蚂蚁。' },
  { id: 'Ninja', name: '忍者蚁', cost: 5, desc: '不挡路，伤害同格蜜蜂。' },
  { id: 'Laser', name: '激光蚁', cost: 10, desc: '同隧道前方直线伤害。' },
];

export const BEES = [
  { id: 'Bee', name: '蜜蜂', desc: '基础蜜蜂，血量 3，速度中等。' },
  { id: 'Wasp', name: '黄蜂', desc: '速度更快，血量 4。' },
  { id: 'ConeBee', name: '锥帽蜂', desc: '血量更高，戴锥帽。' },
  { id: 'BucketBee', name: '铁桶蜂', desc: '高血量，移动慢。' },
  { id: 'FastBee', name: '疾速蜂', desc: '极快速度，血量 1。' },
  { id: 'ShieldBee', name: '盾蜂', desc: '有护盾，需先破盾。' },
  { id: 'ArmoredBee', name: '装甲蜂', desc: '单次受伤有上限。' },
  { id: 'Boss', name: '蜂王', desc: 'Boss 单位，血量高，伤害强。' },
];

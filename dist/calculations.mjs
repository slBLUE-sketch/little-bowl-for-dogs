/** Browser-local feeding estimates. No rounding is applied by this module. */
export const COURSE_RANGES = Object.freeze({
  small: Object.freeze({ early: Object.freeze({ min: 3, max: 3.5 }), late: Object.freeze({ min: 2, max: 2.5 }) }),
  medium: Object.freeze({ early: Object.freeze({ min: 2.5, max: 3 }), late: Object.freeze({ min: 1.8, max: 2.2 }) }),
  large: Object.freeze({ early: Object.freeze({ min: 2, max: 2.25 }), late: Object.freeze({ min: 1.6, max: 2 }) }),
  giant: Object.freeze({ early: Object.freeze({ min: 1.8, max: 2.2 }), late: Object.freeze({ min: 1.4, max: 1.8 }) }),
});

function number(value, label, { zero = false, max = Infinity } = {}) {
  if ((typeof value !== 'number' && typeof value !== 'string') ||
      (typeof value === 'string' && value.trim() === '')) {
    throw new Error(`请填写${label}。`);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || (zero ? parsed < 0 : parsed <= 0) || parsed > max) {
    throw new Error(`${label}须为${zero ? '不小于 0 的有效数值' : '有效正数'}${Number.isFinite(max) ? `，且不超过 ${max}` : ''}。`);
  }
  return parsed;
}

function finiteResult(value) {
  if (!Number.isFinite(value) || value <= 0) throw new Error('数值超出可计算范围，请检查输入。');
  return value;
}

/** Course references only cover weaned puppies aged >0 through 10 months. */
export function courseReference(size, ageMonths) {
  const age = number(ageMonths, '当前月龄');
  if (!Object.hasOwn(COURSE_RANGES, size) || age > 10) return null;
  const { min, max } = COURSE_RANGES[size][age < 4 ? 'early' : 'late'];
  return { min, max, midpoint: (min + max) / 2 };
}

/** Adulthood must be selected explicitly; age alone never selects adulthood. */
export function generalCoefficient(stage, ageMonths, adultStatus = 'intact') {
  if (stage === 'puppy') return number(ageMonths, '当前月龄') < 4 ? 3 : 2;
  if (stage === 'adult') {
    const adult = { intact: 1.8, neutered: 1.6, prone: 1.4 };
    if (Object.hasOwn(adult, adultStatus)) return adult[adultStatus];
    throw new Error('请选择有效的成年犬状态。');
  }
  throw new Error('请选择已断奶幼犬或成年犬生长阶段。');
}

export function toKcalPerKg(value, unit = 'kg') {
  const amount = number(value, '食品代谢能');
  const multiplier = { kg: 1, '100g': 10, g: 1000 };
  if (!Object.hasOwn(multiplier, unit)) throw new Error('请选择有效的代谢能单位。');
  return finiteResult(amount * multiplier[unit]);
}

export function calculateFeeding({ weight, coefficient, foodEnergy, unit = 'kg', meals, range = null }) {
  const currentWeight = number(weight, '当前体重');
  const factor = number(coefficient, '当前系数');
  const mealCount = number(meals, '每日喂食次数');
  if (!Number.isInteger(mealCount)) throw new Error('每日喂食次数须为正整数。');
  const energy = toKcalPerKg(foodEnergy, unit);
  const rer = finiteResult(70 * currentWeight ** 0.75);
  const me = finiteResult(rer * factor);
  const dailyGrams = finiteResult(me / energy * 1000);
  const perMeal = finiteResult(dailyGrams / mealCount);
  let meRange = null;
  let gramsRange = null;
  if (range !== null && range !== undefined) {
    const minimum = number(Array.isArray(range) ? range[0] : range.min, '参考系数下限');
    const maximum = number(Array.isArray(range) ? range[1] : range.max, '参考系数上限');
    if (minimum > maximum) throw new Error('参考系数下限不能大于上限。');
    meRange = [finiteResult(rer * minimum), finiteResult(rer * maximum)];
    gramsRange = meRange.map((dailyEnergy) => finiteResult(dailyEnergy / energy * 1000));
  }
  return { rer, me, dailyGrams, perMeal, meRange, gramsRange };
}

/** Modified Atwater estimate; every percentage must be supplied as-fed. */
export function estimateME({ protein, fat, fiber, moisture, ash }) {
  const values = [
    number(protein, '粗蛋白质百分比', { zero: true, max: 100 }),
    number(fat, '粗脂肪百分比', { zero: true, max: 100 }),
    number(fiber, '粗纤维百分比', { zero: true, max: 100 }),
    number(moisture, '水分百分比', { zero: true, max: 100 }),
    number(ash, '粗灰分百分比', { zero: true, max: 100 }),
  ];
  const sum = values.reduce((total, value) => total + value, 0);
  if (sum > 100 + 1e-10) throw new Error('营养成分百分比之和不能超过 100%。');
  const nfe = Math.max(0, 100 - sum);
  const kcalKg = finiteResult(10 * (3.5 * values[0] + 8.5 * values[1] + 3.5 * nfe));
  return { nfe, kcalKg, kcalG: kcalKg / 1000 };
}

export function calculateMixed(me, foods) {
  const dailyEnergy = number(me, '每日能量需求');
  if (!Array.isArray(foods) || foods.length === 0) throw new Error('请至少添加一种食品。');
  let totalPercent = 0;
  const items = foods.map((food) => {
    const name = typeof food.name === 'string' ? food.name.trim() : '';
    if (!name) throw new Error('请填写每种食品的名称。');
    const energy = toKcalPerKg(food.energy, food.unit ?? 'kg');
    const percent = number(food.percent, '热量分配百分比', { zero: true, max: 100 });
    totalPercent += percent;
    const kcal = dailyEnergy * (percent / 100);
    const grams = kcal / energy * 1000;
    if (!Number.isFinite(kcal) || !Number.isFinite(grams)) throw new Error('混合喂养数值超出可计算范围。');
    return { name, kcal, grams };
  });
  return { totalPercent, isComplete: Math.abs(totalPercent - 100) < 1e-8, items };
}

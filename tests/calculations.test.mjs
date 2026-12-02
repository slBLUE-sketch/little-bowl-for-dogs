import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_RANGES, courseReference, generalCoefficient, toKcalPerKg, calculateFeeding, estimateME, calculateMixed } from '../dist/calculations.mjs';

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected} (±${tolerance})`);
}

const rows = [
  ['small', 3, 3, 3.5, 3.25], ['small', 4, 2, 2.5, 2.25],
  ['medium', 3, 2.5, 3, 2.75], ['medium', 4, 1.8, 2.2, 2],
  ['large', 3, 2, 2.25, 2.125], ['large', 4, 1.6, 2, 1.8],
  ['giant', 3, 1.8, 2.2, 2], ['giant', 4, 1.4, 1.8, 1.6],
];
for (const [size, age, min, max, midpoint] of rows) {
  test(`课程参数联动：${size} / ${age} 月龄`, () => {
    const range = courseReference(size, age);
    assert.deepEqual(range, { min, max, midpoint });
    const output = calculateFeeding({ weight: 5, coefficient: midpoint, foodEnergy: 4000, meals: 3, range });
    const expectedRer = 70 * 5 ** 0.75;
    near(output.rer, expectedRer);
    near(output.dailyGrams, expectedRer * midpoint / 4);
    near(output.perMeal, expectedRer * midpoint / 12);
    assert.deepEqual(output.meRange, [expectedRer * min, expectedRer * max]);
    output.gramsRange.forEach((value, index) => near(value, expectedRer * [min, max][index] / 4));
    for (const coefficient of [min, max, min + (max - min) * 0.3]) {
      const adjusted = calculateFeeding({ weight: 5, coefficient, foodEnergy: 4000, meals: 3, range });
      near(adjusted.dailyGrams, expectedRer * coefficient / 4);
      assert.deepEqual(adjusted.gramsRange, output.gramsRange);
    }
  });
}

test('用户示例一：中型幼犬 5kg', () => {
  const range = courseReference('medium', 3);
  const output = calculateFeeding({ weight: 5, coefficient: range.midpoint, foodEnergy: 4000, meals: 3, range });
  near(output.gramsRange[0], 146.3, 0.06);
  near(output.gramsRange[1], 175.5, 0.06);
  near(output.dailyGrams, 160.9, 0.06);
  near(output.perMeal, 53.6, 0.06);
});

test('用户示例二：2kg 自定义系数 3', () => {
  const output = calculateFeeding({ weight: 2, coefficient: 3, foodEnergy: 4000, meals: 4 });
  near(output.rer, 117.7, 0.06);
  near(output.me, 353.2, 0.06);
  near(output.dailyGrams, 88.3, 0.06);
  near(output.perMeal, 22.1, 0.06);
  assert.equal(output.gramsRange, null);
  assert.equal(output.meRange, null);
});

test('用户示例三：修正 Atwater 估算', () => {
  assert.deepEqual(estimateME({ protein: 30, fat: 18, fiber: 3, moisture: 10, ash: 8 }), { nfe: 31, kcalKg: 3665, kcalG: 3.665 });
});

test('月龄边界、未知体型与成年状态不能由月龄推断', () => {
  assert.equal(courseReference('small', 3.999).midpoint, 3.25);
  assert.equal(courseReference('small', 4).midpoint, 2.25);
  assert.equal(courseReference('small', 10).midpoint, 2.25);
  assert.equal(courseReference('large', 10.001), null);
  assert.equal(courseReference('unknown', 3), null);
  assert.equal(courseReference('toString', 3), null);
  assert.equal(generalCoefficient('puppy', 18), 2);
  assert.equal(generalCoefficient('puppy', 3.999), 3);
  assert.equal(generalCoefficient('puppy', 4), 2);
  assert.equal(generalCoefficient('adult', 18, 'intact'), 1.8);
  assert.equal(generalCoefficient('adult', 18, 'neutered'), 1.6);
  assert.equal(generalCoefficient('adult', 18, 'prone'), 1.4);
  assert.throws(() => generalCoefficient('unweaned', 1), /生长阶段/);
  assert.throws(() => generalCoefficient('adult', 18, 'toString'), /成年犬状态/);
});

test('三种食品能量单位给出完全相同的结果', () => {
  const samples = [[4000, 'kg'], [400, '100g'], [4, 'g']];
  const results = samples.map(([foodEnergy, unit]) => {
    assert.equal(toKcalPerKg(foodEnergy, unit), 4000);
    return calculateFeeding({ weight: 2, coefficient: 3, foodEnergy, unit, meals: 4 });
  });
  assert.deepEqual(results[0], results[1]);
  assert.deepEqual(results[1], results[2]);
});

test('保持三位小数以上精度，餐次只影响每餐，体重和 ME 影响区间', () => {
  const range = courseReference('large', 3);
  const first = calculateFeeding({ weight: 5, coefficient: range.midpoint, foodEnergy: 4000, meals: 3, range });
  const moreMeals = calculateFeeding({ weight: 5, coefficient: range.midpoint, foodEnergy: 4000, meals: 6, range });
  assert.equal(range.midpoint, 2.125);
  assert.equal(first.dailyGrams, moreMeals.dailyGrams);
  near(moreMeals.perMeal, first.perMeal / 2);
  const higherEnergy = calculateFeeding({ weight: 5, coefficient: 2.125, foodEnergy: 8000, meals: 3, range });
  near(higherEnergy.gramsRange[0], first.gramsRange[0] / 2);
  const heavier = calculateFeeding({ weight: 10, coefficient: 2.125, foodEnergy: 4000, meals: 3, range });
  near(heavier.gramsRange[1] / first.gramsRange[1], 2 ** 0.75);
});

test('自定义系数可以超出课程范围且不伪造参考区间', () => {
  const output = calculateFeeding({ weight: 5, coefficient: '4.123456', foodEnergy: 4000, meals: 3 });
  assert.equal(output.me, output.rer * 4.123456);
  assert.equal(output.gramsRange, null);
});

test('空值、负数、非有限数、除零和非整数餐次均被拒绝', () => {
  const valid = { weight: 5, coefficient: 2.75, foodEnergy: 4000, meals: 3 };
  for (const field of ['weight', 'coefficient', 'foodEnergy', 'meals']) {
    for (const value of ['', ' ', null, undefined, false, [], -1, 0, NaN, Infinity, 'oops']) {
      assert.throws(() => calculateFeeding({ ...valid, [field]: value }), Error, `${field}=${String(value)}`);
    }
  }
  assert.throws(() => calculateFeeding({ ...valid, meals: 1.5 }), /正整数/);
  assert.throws(() => calculateFeeding({ ...valid, unit: 'unknown' }), /单位/);
  assert.throws(() => calculateFeeding({ ...valid, range: { min: 3, max: 2 } }), /下限/);
  assert.throws(() => calculateFeeding({ ...valid, coefficient: 1e308 }), /范围/);
  assert.throws(() => courseReference('small', 0), /月龄/);
});

test('估算器未知营养项不可隐式补零，非法百分比和总和被拒绝', () => {
  const valid = { protein: 30, fat: 18, fiber: 3, moisture: 10, ash: 8 };
  for (const field of Object.keys(valid)) {
    for (const value of ['', ' ', null, undefined, false, -1, 101, NaN, Infinity]) {
      assert.throws(() => estimateME({ ...valid, [field]: value }), Error);
    }
  }
  assert.throws(() => estimateME({ ...valid, moisture: 90 }), /100%/);
  assert.throws(() => estimateME({ protein: 0, fat: 0, fiber: 0, moisture: 100, ash: 0 }), /范围/);
  assert.equal(estimateME({ protein: 30, fat: 18, fiber: 0, moisture: 10, ash: 8 }).nfe, 34);
});

test('混合喂养按热量分配且检查总比例', () => {
  const foods = [{ name: '干粮', energy: 4000, unit: 'kg', percent: 60 }, { name: '湿粮', energy: 1, unit: 'g', percent: 40 }];
  const output = calculateMixed(400, foods);
  assert.deepEqual(output, { totalPercent: 100, isComplete: true, items: [{ name: '干粮', kcal: 240, grams: 60 }, { name: '湿粮', kcal: 160, grams: 160 }] });
  assert.equal(calculateMixed(400, [{ ...foods[0], percent: 90 }]).isComplete, false);
  assert.equal(calculateMixed(400, foods.map((food) => ({ ...food, percent: 60 }))).isComplete, false);
  assert.equal(calculateMixed(400, [{ ...foods[0], percent: 0 }]).items[0].grams, 0);
  assert.throws(() => calculateMixed(0, foods), /正数/);
  assert.throws(() => calculateMixed(400, []), /至少/);
  for (const invalid of [{ name: '' }, { energy: 0 }, { percent: -1 }, { percent: 101 }, { percent: '' }]) {
    assert.throws(() => calculateMixed(400, [{ ...foods[0], ...invalid }]), Error);
  }
});

test('课程参数不可被调用方修改', () => {
  assert.ok(Object.isFrozen(COURSE_RANGES.large.early));
  assert.throws(() => { COURSE_RANGES.large.early.min = 999; }, TypeError);
});

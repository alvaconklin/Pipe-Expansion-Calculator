(function (root) {
  'use strict';
  const data = JSON.parse(document.getElementById('workbook-data').textContent);
  const index = new Map(data.rows.map(row => [row[0], row]));
  const ACCESSORY = 'Metraflex pipe accessory';
  const LOOP = 'Hard pipe loop';
  function sizing(material, type, size, movement) {
    if (!Number.isFinite(movement) || movement < 0 || !data.types.includes(type) || !data.sizes.includes(size) || !(material in data.materials)) return {error:'Enter valid sizing inputs.'};
    const accessory = type === ACCESSORY, loop = type === LOOP;
    const limit = accessory ? 4 : loop ? 10 : 5;
    if (movement > limit) return {error: accessory ? 'CUSTOM MOVEMENT REQUIRED' : 'OUTSIDE PUBLISHED CHART RANGE', limit};
    const chart = accessory ? (movement <= 1.5 ? 1.5 : 4) : loop ? Math.max(1, Math.ceil(movement)) : Math.max(1, Math.ceil(movement * 2) / 2);
    const key = [type, accessory ? material : 'Any', size, chart.toFixed(1)].join('|');
    const row = index.get(key);
    if (!row) return {error: accessory ? 'NO PUBLISHED MODEL FOR SIZE / MATERIAL' : 'NO PUBLISHED CHART DATA', chart, key};
    return {first: accessory ? row[7] : row[5], second: accessory || loop ? row[6] : chart, chart, source:row[8], key};
  }
  function calculate(input) {
    const coefficient = data.materials[input.material];
    const required = [input.length, input.water, input.install];
    if (required.some(v => v === '' || v === null || v === undefined || !Number.isFinite(Number(v)))) return {error:'Enter the run length and both temperatures.'};
    if (Number(input.length) <= 0) return {error:'Run length must be greater than zero.'};
    if (!coefficient) return {error:'Select a pipe material.'};
    const delta = Math.abs(Number(input.water) - Number(input.install));
    const movement = coefficient * delta * (Number(input.length) * 12);
    if (!Number.isFinite(movement)) return {error:'The entered values are too large.'};
    return {coefficient, delta, movement, direction:Number(input.water) > Number(input.install) ? 'Expansion' : Number(input.water) < Number(input.install) ? 'Contraction' : 'No temperature change', sizing:sizing(input.material,input.type,input.size,movement)};
  }
  root.PipeEngine = {data, calculate, sizing, ACCESSORY, LOOP};
})(globalThis);

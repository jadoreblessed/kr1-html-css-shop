import React, { useState } from 'react';

const lightColors = {
  warm: '#ffa867',
  neutral: '#d9e8d5',
  cool: '#c0dcff',
};

function kelvinOptions(temperature) {
  const [minimum, maximum = minimum] = temperature.match(/\d{4}/g).map(Number);
  const values = [...new Set([minimum, 4000, maximum].filter((value) => value >= minimum && value <= maximum))];
  return values.map((value) => ({
    value,
    label: `${value} К`,
    color: value < 3500 ? lightColors.warm : value > 5000 ? lightColors.cool : lightColors.neutral,
  }));
}

export function ScalePreview({ id, product }) {
  const centimeters = Number.parseInt(product.height, 10);
  return (
    <article className="preview-panel scale-panel">
      <div className="preview-intro">
        <h3>Лампа в масштабе</h3>
        <p>Высота {product.name}: <strong>{product.height}</strong>. Рядом лист A4 высотой 29,7 см.</p>
      </div>
      <div className="scale-scene" role="img" aria-label={`${product.name}: ${product.height}; лист A4: 29,7 см. Сравнение высоты условное.`}>
        <div className="scale-object scale-lamp" style={{ '--object-height': `${centimeters * 5}px` }}>
          <div className="scale-photo"><img src={`${import.meta.env.BASE_URL}images/${id}-412.webp`} alt="" loading="lazy" /></div>
          <span className="scale-measure">{centimeters} см</span>
        </div>
        <div className="scale-object scale-paper" style={{ '--object-height': '148.5px' }}>
          <div className="paper-sheet"><span>A4</span></div>
          <span className="scale-measure">29,7 см</span>
        </div>
      </div>
      <p className="preview-note">Сравнение высоты условное: фотографии моделей сняты с разного расстояния.</p>
    </article>
  );
}

export function LightPreview({ product }) {
  const options = kelvinOptions(product.temperature);
  const levels = Number.parseInt(product.brightness, 10) || 1;
  const [selected, setSelected] = useState(options[0].value);
  const [brightness, setBrightness] = useState(Math.min(2, levels));
  const [enabled, setEnabled] = useState(true);
  const current = options.find((option) => option.value === selected);
  return (
    <article className="preview-panel light-panel">
      <div className="preview-intro">
        <h3>Примерка света</h3>
        <p>Посмотрите, как меняется настроение рабочего места.</p>
      </div>
      <div className="light-scene" style={{ '--light-color': current.color, '--light-opacity': enabled ? `${.26 + brightness / levels * .67}` : '0' }}
        role="img" aria-label={`Иллюстрация освещения: ${enabled ? `${selected} К, яркость ${brightness} из ${levels}` : 'свет выключен'}`}>
        <div className="scene-wall" />
        <div className="scene-beam" />
        <div className="scene-lamp"><span className="scene-lamp-head" /><span className="scene-lamp-arm" /><span className="scene-lamp-base" /></div>
        <div className="scene-desk"><span className="scene-notebook" /><span className="scene-cup" /><span className="scene-keyboard" /></div>
      </div>
      <div className="light-controls">
        <div className="light-control-heading"><span>Температура</span><strong>{selected} К</strong></div>
        <div className="light-options" role="group" aria-label="Температура света">
          {options.map((option) => <button key={option.value} type="button" className={selected === option.value ? 'is-selected' : ''}
            aria-pressed={selected === option.value} onClick={() => setSelected(option.value)}>{option.label}</button>)}
        </div>
        {levels > 1 && <label className="brightness-control">Яркость <strong>{brightness} / {levels}</strong>
          <input type="range" min="1" max={levels} value={brightness} onChange={(event) => setBrightness(Number(event.target.value))} />
        </label>}
        <button className="light-switch" type="button" aria-pressed={enabled} onClick={() => setEnabled((value) => !value)}>
          {enabled ? 'Выключить свет' : 'Включить свет'}
        </button>
      </div>
      <p className="preview-note">Иллюстрация. Реальный оттенок и яркость зависят от экрана и условий в комнате.</p>
    </article>
  );
}

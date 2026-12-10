import React, { useLayoutEffect, useState } from 'react';
import { Breadcrumbs, ComparisonTable, FavoriteButton, HeroImage, ProductCard, ProductImage, SectionHeader } from './components.jsx';
import { LightPreview, ScalePreview } from './previews.jsx';
import { categories, featuredProducts, getProduct, products } from './products.js';
import { formatPrice } from './product-utils.js';
import { questions, reviews } from './home-content.js';

const benefits = [
  ['☼', 'Свет под вашу задачу', 'Тёплый для чтения, нейтральный для работы, регулируемый для обоих сценариев.'],
  ['◇', 'Компактный дизайн', 'Устойчивые основания и аккуратные формы для рабочих столов и тумб.'],
  ['↔', 'Понятный выбор', 'Сравните мощность, цветовую температуру и настройки яркости.'],
];

export function HomePage({ onOrder, favorites, onToggleFavorite, onAddToCart }) {
  return (
    <>
      <section className="hero">
        <HeroImage />
        <div className="hero-copy">
          <h1>Свет для<br /><em>ваших идей.</em></h1>
          <p>Настольные лампы для работы, учёбы и чтения. Подберите свет под свой ритм.</p>
          <div className="hero-actions">
            <a className="button" href="./catalog.html">Смотреть каталог <span aria-hidden="true">→</span></a>
            <a className="hero-link" href="#comparison">Сравнить модели <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </section>

      <section className="section" id="popular" data-reveal>
        <SectionHeader title="Популярные модели" action={<a className="text-link" href="./catalog.html">Весь каталог <span aria-hidden="true">→</span></a>} />
        <div className="product-grid">
          {featuredProducts.map((id) => <ProductCard key={id} id={id} product={products[id]} onOrder={onOrder} isFavorite={favorites.includes(id)} onToggleFavorite={onToggleFavorite} onAddToCart={onAddToCart} />)}
        </div>
      </section>

      <section className="section benefits-section" id="about" data-reveal>
        <SectionHeader title="Почему LUMEN" />
        <ul className="benefits">
          {benefits.map(([symbol, title, description]) => (
            <li key={title}>
              <span aria-hidden="true" className="benefit-mark">{symbol}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" id="comparison" data-reveal>
        <SectionHeader title="Сравните модели" description="Мощность, температура света, яркость и другие параметры в одной таблице." />
        <p className="table-hint">Прокрутите таблицу вбок, чтобы увидеть все модели.</p>
        <ComparisonTable products={featuredProducts.map((id) => products[id])} />
      </section>

      <section className="section" id="reviews" data-reveal>
        <SectionHeader title="Отзывы о моделях" description="Что покупатели ценят в лампах LUMEN." />
        <div className="review-grid">
          {reviews.map((review) => (
            <article className="review" key={review.name}>
              <p className="review-rating">
                <span aria-hidden="true">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                <span className="sr-only">Оценка {review.rating} из 5</span>
              </p>
              <h3>{review.title}</h3>
              <blockquote>{review.quote}</blockquote>
              <p className="review-byline">{review.name} · {review.model} · <time dateTime={review.date}>{review.displayDate}</time></p>
            </article>
          ))}
        </div>
      </section>

      <section className="section faq" id="faq" data-reveal>
        <div>
          <h2>Вопросы о лампах</h2>
          <a className="text-link" href="./contacts.html">Связаться с нами <span aria-hidden="true">→</span></a>
        </div>
        <div>
          {questions.map(({ question, answer }, index) => (
            <details key={question} open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <Breadcrumbs current="О нас" />
      <section className="page-heading">
        <h1>О LUMEN</h1>
        <p>Подбираем настольный свет, который помогает сосредоточиться на работе, спокойно читать и чувствовать себя комфортно дома.</p>
      </section>
      <section className="section benefits-section" data-reveal>
        <SectionHeader title="Свет для повседневных задач" description="В каталоге собраны модели с разной яркостью, температурой света и регулировками." />
        <ul className="benefits">
          {benefits.map(([symbol, title, description]) => (
            <li key={title}>
              <span aria-hidden="true" className="benefit-mark">{symbol}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="section supplementary" data-reveal>
        <div><h2>Выбирайте спокойно</h2><p>Сравните характеристики моделей, добавьте понравившиеся в избранное и вернитесь к ним в удобное время.</p></div>
        <div><h2>Нужна помощь?</h2><p>Позвоните нам, напишите на почту или оставьте заявку на консультацию.</p><a className="text-link" href="./contacts.html">Контакты LUMEN <span aria-hidden="true">→</span></a></div>
      </section>
      <div className="hero-actions"><a className="button" href="./catalog.html">Перейти в каталог <span aria-hidden="true">→</span></a></div>
    </>
  );
}

const defaultFilters = { category: '', minimum: 0, maximum: Infinity };

export function CatalogPage({ onOrder, favorites, onToggleFavorite, onAddToCart }) {
  const [filters, setFilters] = useState(defaultFilters);
  const [onlyFavorites, setOnlyFavorites] = useState(() => new URLSearchParams(window.location.search).get('favorites') === '1');
  const results = Object.entries(products).filter(([id, product]) => (
    (!onlyFavorites || favorites.includes(id)) &&
    (!filters.category || product.category === filters.category) &&
    product.price >= filters.minimum && product.price <= filters.maximum
  ));

  function applyFilters(event) {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    const minimum = fields.minimum.value === '' ? 0 : fields.minimum.valueAsNumber;
    const maximum = fields.maximum.value === '' ? Infinity : fields.maximum.valueAsNumber;
    if (minimum > maximum) {
      fields.maximum.setCustomValidity('Цена «До» должна быть не меньше цены «От».');
      fields.maximum.reportValidity();
      return;
    }
    setFilters({ category: fields.category.value, minimum, maximum });
  }

  return (
    <>
      <Breadcrumbs current="Каталог" />
      <div className="page-heading">
        <h1>Каталог ламп</h1>
        <p>Подберите модель по назначению и цене. Сохраните понравившиеся лампы в избранное.</p>
      </div>
      <div className="catalog-layout">
        <aside className="filter-panel">
          <h2>Фильтры</h2>
          <form className="filters" onSubmit={applyFilters} onInput={(event) => event.currentTarget.elements.maximum.setCustomValidity('')}
            onReset={(event) => {
              event.currentTarget.elements.maximum.setCustomValidity('');
              setFilters(defaultFilters);
            }}>
            <fieldset>
              <legend>Назначение</legend>
              <label className="check-label"><input type="radio" name="category" value="" defaultChecked />Все модели</label>
              {categories.map((category) => (
                <label key={category} className="check-label"><input type="radio" name="category" value={category} />{category}</label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Цена, ₽</legend>
              <div className="filter-prices">
                <label>От<input type="number" name="minimum" min="0" step="1" placeholder="0" /></label>
                <label>До<input type="number" name="maximum" min="0" step="1" placeholder="3000" /></label>
              </div>
            </fieldset>
            <div className="filter-actions">
              <button className="button" type="submit">Применить</button>
              <button className="button button-outline" type="reset">Сбросить</button>
            </div>
          </form>
        </aside>
        <section className="catalog-results">
          <div className="catalog-toolbar">
            <h2>{onlyFavorites ? 'Избранное' : 'Все модели'}</h2>
            <button type="button" className={`favorite-filter${onlyFavorites ? ' is-active' : ''}`}
              aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites((value) => !value)}>
              {onlyFavorites ? '♥' : '♡'} Только избранное ({favorites.length})
            </button>
          </div>
          <p className="count" role="status">Найдено товаров: {results.length}</p>
          {results.length > 0 ? (
            <div className="product-grid">
              {results.map(([id, product]) => <ProductCard key={id} id={id} product={product} onOrder={onOrder} catalog isFavorite={favorites.includes(id)} onToggleFavorite={onToggleFavorite} onAddToCart={onAddToCart} />)}
            </div>
          ) : <p className="empty">{onlyFavorites && favorites.length === 0 ? 'Пока ничего не сохранено. Нажмите на сердечко у понравившейся лампы.' : 'Нет моделей с такими параметрами. Измените фильтры или отключите показ избранного.'}</p>}
        </section>
      </div>
    </>
  );
}

export function FavoritesPage({ onOrder, favorites, onToggleFavorite, onAddToCart }) {
  const savedProducts = favorites.filter((id) => products[id]).map((id) => [id, products[id]]);

  return (
    <>
      <Breadcrumbs current="Избранное" />
      <div className="page-heading">
        <h1>Избранное</h1>
        <p>Сохранённые модели — всё, что вы отметили сердечком.</p>
      </div>
      {savedProducts.length ? (
        <section className="section" aria-label="Сохранённые товары">
          <p className="count" role="status">Сохранено товаров: {savedProducts.length}</p>
          <div className="product-grid">
            {savedProducts.map(([id, product]) => <ProductCard key={id} id={id} product={product} onOrder={onOrder}
              isFavorite onToggleFavorite={onToggleFavorite} onAddToCart={onAddToCart} />)}
          </div>
        </section>
      ) : (
        <section className="shop-empty">
          <h2>Здесь пока пусто</h2>
          <p>Добавьте понравившуюся лампу в избранное — нажмите на сердечко в каталоге или карточке товара.</p>
          <a className="button" href="./catalog.html">Открыть каталог</a>
        </section>
      )}
    </>
  );
}

export function ProductPage({ onOrder, favorites, recent, onToggleFavorite, onAddToCart }) {
  const id = new URLSearchParams(window.location.search).get('id') || 'flex';
  const product = getProduct(id);
  useLayoutEffect(() => {
    document.title = `${product?.name ?? 'Товар не найден'} — LUMEN`;
  }, [product]);

  if (!product) {
    return (
      <>
        <Breadcrumbs current="Товар не найден" catalog />
        <section className="page-heading">
          <h1>Товар не найден</h1>
          <p>Проверьте адрес или выберите модель в каталоге.</p>
          <a className="button" href="./catalog.html">В каталог</a>
        </section>
      </>
    );
  }

  const specs = [
    ['Мощность', product.power],
    ['Температура света', product.temperature],
    ['Регулировка яркости', product.brightness],
    ['Цвет корпуса', product.color],
    ['Материал', product.material],
    ['Высота', product.height],
    ['Питание', 'От сети, адаптер в комплекте'],
    ['Источник света', 'Встроенный LED-модуль'],
    ['Гарантия', product.warranty],
  ];
  return (
    <>
      <Breadcrumbs current={product.name} catalog />
      <section className="product-detail">
        <ProductImage id={id} detail />
        <div className="product-detail-copy">
          <p className="product-category">{product.category} · {product.sku}</p>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <strong className="price price-large">{formatPrice(product.price)}</strong>
          <ul className="delivery-list">
            <li>Доставка: {product.delivery}</li>
            <li>Гарантия: {product.warranty}</li>
          </ul>
          <div className="detail-actions">
            <button className="button" type="button" onClick={() => onAddToCart(id)}>Добавить в корзину</button>
            <button className="button button-outline" type="button" onClick={() => onOrder(product)}>Оставить заявку</button>
            <FavoriteButton id={id} name={product.name} selected={favorites.includes(id)} onToggle={onToggleFavorite} detail />
            <a className="text-link" href="./index.html#comparison">Сравнить модели <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>
      <section className="section preview-section" data-reveal>
        <SectionHeader title="Представьте лампу на своём столе" description="Посмотрите габариты и попробуйте доступные режимы света." />
        <div className="preview-grid">
          <ScalePreview id={id} product={product} />
          <LightPreview key={id} product={product} />
        </div>
      </section>
      <section className="section" data-reveal>
        <SectionHeader title="Характеристики" />
        <table className="spec-table detail-table">
          <caption className="sr-only">Характеристики {product.name}</caption>
          <thead><tr><th scope="col">Параметр</th><th scope="col">Значение</th></tr></thead>
          <tbody>{specs.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="section supplementary" data-reveal>
        <div><h2>Комплектация</h2><p>Настольная лампа, сетевой адаптер, инструкция и гарантийный талон.</p></div>
        <div><h2>Уход</h2><p>Ставьте лампу на ровную поверхность. Перед очисткой отключите питание и протрите корпус мягкой сухой тканью.</p></div>
      </section>
      {recent.filter((item) => item !== id).length > 0 && (
        <section className="section" data-reveal>
          <SectionHeader title="Недавно смотрели" description="Модели, которые вы открывали в этом браузере." />
          <div className="product-grid">
            {recent.filter((item) => item !== id).slice(0, 3).map((item) => (
              <ProductCard key={item} id={item} product={products[item]} onOrder={onOrder}
                isFavorite={favorites.includes(item)} onToggleFavorite={onToggleFavorite} onAddToCart={onAddToCart} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function ContactsPage({ onOrder }) {
  return (
    <>
      <Breadcrumbs current="Контакты" />
      <div className="page-heading">
        <h1>Контакты LUMEN</h1>
        <p>Позвоните, напишите или приезжайте за заказом в пункт самовывоза.</p>
      </div>
      <address className="contact-grid">
        <div><h2>Самовывоз</h2><p>Москва, ул. Лесная, д. 7</p><p>Ежедневно, 10:00–20:00 (МСК)</p></div>
        <div><h2>Телефон</h2><a href="tel:+74951234567">+7 (495) 123-45-67</a></div>
        <div><h2>Почта</h2><a href="mailto:hello@lumen-shop.ru">hello@lumen-shop.ru</a></div>
      </address>
      <section className="section contact-panel" id="feedback" data-reveal>
        <div><h2>Нужна консультация?</h2><p>Укажите, какая модель вас интересует.</p></div>
        <button className="button" type="button" onClick={() => onOrder(null)}>Открыть форму <span aria-hidden="true">→</span></button>
      </section>
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <Breadcrumbs current="Пользовательское соглашение" />
      <article className="document-page">
        <h1>Пользовательское соглашение</h1>
        <p>Сайт LUMEN помогает ознакомиться с ассортиментом настольных ламп и отправить запрос на консультацию или заказ.</p>
        <h2>Информация о товарах</h2>
        <p>Описание, фотографии и цены приведены для ознакомления. Актуальные наличие, комплектацию и стоимость уточняйте перед покупкой.</p>
        <h2>Оформление заказа</h2>
        <p>Форма на сайте проверяет корректность заполнения, но не отправляет заявку и не оформляет покупку. Чтобы согласовать заказ, свяжитесь с нами по телефону <a href="tel:+74951234567">+7 (495) 123-45-67</a> или по почте <a href="mailto:hello@lumen-shop.ru">hello@lumen-shop.ru</a>.</p>
        <h2>Самовывоз</h2>
        <p>Пункт самовывоза: Москва, ул. Лесная, д. 7. Перед поездкой согласуйте наличие товара и время визита.</p>
        <p className="document-updated">Актуально на 10 декабря 2026 года.</p>
      </article>
    </>
  );
}

export function PrivacyPage() {
  return (
    <>
      <Breadcrumbs current="Политика конфиденциальности" />
      <article className="document-page">
        <h1>Политика конфиденциальности</h1>
        <p>На сайте нет серверной отправки заявок, онлайн-оплаты и рекламной аналитики.</p>
        <h2>Данные в форме</h2>
        <p>Имя, телефон, электронная почта и комментарий в форме используются только для проверки полей в браузере. После проверки данные не отправляются и не сохраняются сайтом.</p>
        <h2>Локальное хранение</h2>
        <p>Корзина, избранное, недавно просмотренные товары, настройки отображения и сведения профиля сохраняются в локальном хранилище браузера на этом устройстве. Очистить их можно через настройки браузера.</p>
        <h2>Связь с магазином</h2>
        <p>Если вы самостоятельно позвоните или напишете нам, ваши данные будут обрабатываться выбранным вами оператором связи и почтовым сервисом.</p>
        <p className="document-updated">Актуально на 10 декабря 2026 года.</p>
      </article>
    </>
  );
}

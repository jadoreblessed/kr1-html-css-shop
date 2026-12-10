import React, { useEffect, useState } from 'react';
import { Breadcrumbs, ProductImage } from './components.jsx';
import { products } from './products.js';
import { formatPrice } from './product-utils.js';
import { cartCount, cartTotal } from './shop-memory.js';

export function CartPage({ cart, onSetQuantity }) {
  const entries = Object.entries(cart);
  return (
    <>
      <Breadcrumbs current="Корзина" />
      <div className="page-heading"><h1>Корзина</h1><p>Соберите понравившиеся модели в одном месте.</p></div>
      {entries.length === 0 ? (
        <div className="shop-empty"><h2>Пока пусто</h2><p>Добавьте лампу из каталога, чтобы она появилась здесь.</p><a className="button" href="./catalog.html">Смотреть каталог</a></div>
      ) : (
        <div className="cart-layout">
          <section aria-label="Товары в корзине" className="cart-items">
            {entries.map(([id, quantity]) => {
              const product = products[id];
              return <article className="cart-item" key={id}>
                <a className="cart-photo" href={`./product.html?id=${id}`}><ProductImage id={id} /></a>
                <div className="cart-item-copy">
                  <h2><a href={`./product.html?id=${id}`}>{product.name}</a></h2>
                  <p>{product.color} · {product.power}</p>
                  <strong className="price">{formatPrice(product.price * quantity)}</strong>
                  <div className="cart-item-controls">
                    <div className="quantity-control" role="group" aria-label={`Количество ${product.name}`}>
                      <button type="button" aria-label={`Уменьшить количество ${product.name}`} onClick={() => onSetQuantity(id, quantity - 1)}>−</button>
                      <span aria-live="polite">{quantity}</span>
                      <button type="button" aria-label={`Увеличить количество ${product.name}`} disabled={quantity >= 99} onClick={() => onSetQuantity(id, quantity + 1)}>+</button>
                    </div>
                    <button className="remove-item" type="button" onClick={() => onSetQuantity(id, 0)}>Удалить</button>
                  </div>
                </div>
              </article>;
            })}
          </section>
          <aside className="cart-summary">
            <h2>Итого</h2>
            <p><span>Товаров</span><strong>{cartCount(cart)}</strong></p>
            <p><span>Стоимость товаров</span><strong>{formatPrice(cartTotal(cart))}</strong></p>
            <p className="cart-note">Доставка рассчитывается отдельно. Для оформления заказа позвоните нам или напишите на hello@lumen-shop.ru.</p>
            <a className="button" href="./order.html?cart=1">Перейти к заявке</a>
          </aside>
        </div>
      )}
    </>
  );
}

export function AccountPage({ profile, cart, favorites, onSaveProfile }) {
  const [draft, setDraft] = useState(profile);
  const [notice, setNotice] = useState('');

  useEffect(() => setDraft(profile), [profile]);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    onSaveProfile(Object.fromEntries(['name', 'email', 'phone'].map((key) => [key, draft[key].trim()])));
    setNotice('Данные сохранены в этом браузере.');
  }

  return (
    <>
      <Breadcrumbs current="Личный кабинет" />
      <div className="page-heading"><h1>Личный кабинет</h1><p>Ваши контакты и быстрый доступ к выбранным лампам.</p></div>
      <div className="account-layout">
        <section className="account-panel">
          <h2>Контактные данные</h2>
          <p>Заполните один раз: данные подставятся в форму заявки на этом устройстве.</p>
          <form className="account-form" onSubmit={submit} onInput={() => setNotice('')}>
            <label>Имя<input name="name" autoComplete="name" maxLength={80} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
            <label>Email<input name="email" type="email" autoComplete="email" maxLength={120} value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} /></label>
            <label>Телефон<input name="phone" type="tel" autoComplete="tel" maxLength={30} value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></label>
            <div className="account-actions">
              <button className="button" type="submit">Сохранить</button>
              <button className="button button-outline" type="button" onClick={() => {
                const empty = { name: '', email: '', phone: '' };
                setDraft(empty);
                onSaveProfile(empty);
                setNotice('Контактные данные удалены из этого браузера.');
              }}>Удалить данные</button>
            </div>
          </form>
          <p className={notice ? 'form-notice' : 'sr-only'} role="status">{notice}</p>
        </section>
        <aside className="account-side">
          <h2>Мои подборки</h2>
          <a href="./cart.html">Корзина <span>{cartCount(cart)}</span></a>
          <a href="./catalog.html?favorites=1">Избранное <span>{favorites.length}</span></a>
          <p>Это локальный профиль без пароля и серверного аккаунта. Данные не синхронизируются между устройствами; очистка данных сайта их удалит.</p>
        </aside>
      </div>
    </>
  );
}

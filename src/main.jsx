import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CatalogPage, ContactsPage, HomePage, PrivacyPage, ProductPage, TermsPage } from './pages.jsx';
import { OrderDialog, OrderPage } from './order.jsx';
import { CartPage, AccountPage } from './shop-pages.jsx';
import '../css/style.css';
import '../css/responsive.css';
import '../css/motion.css';
import './product-summary.js';
import { getProduct } from './products.js';
import { cartCount, readShopMemory, saveShopMemory } from './shop-memory.js';

const pages = { home: HomePage, catalog: CatalogPage, product: ProductPage, order: OrderPage, contacts: ContactsPage, cart: CartPage, account: AccountPage, terms: TermsPage, privacy: PrivacyPage };
const pageName = window.location.pathname.split('/').pop().replace(/\.html$/, '');
const currentPage = Object.hasOwn(pages, pageName) ? pageName : 'home';
const Page = pages[currentPage];

const navigation = [
  ['home', './index.html', 'Главная'],
  ['catalog', './catalog.html', 'Каталог'],
  ['reviews', './index.html#reviews', 'Отзывы'],
  ['faq', './index.html#faq', 'Вопросы'],
  ['contacts', './contacts.html', 'Контакты'],
  ['favorites', './catalog.html?favorites=1', 'Избранное'],
  ['order', './order.html', 'Заявка'],
];

function Brand({ footer = false }) {
  return <a className={`brand${footer ? ' footer-logo' : ''}`} href="./index.html"><span className="brand-mark" aria-hidden="true">{footer ? '↗' : '✦'}</span> LUMEN</a>;
}

function HeaderIcon({ type }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'cart' && <><path d="M4 5h2l2 11h10l2-8H7" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>}
    {type === 'account' && <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3-7 8-7s8 3 8 7" /></>}
    {type === 'zoom' && <><circle cx="10.8" cy="10.8" r="6.4" /><path d="m16 16 5 5M8 11h6M11 8v6" /></>}
  </svg>;
}

function Header({ favoriteCount, itemCount, vision, onToggleVision }) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className="site-nav" aria-label="Основное меню">
          {navigation.map(([key, url, label]) => (
            <a key={key} href={url} aria-current={key === currentPage ? 'page' : undefined}>{label}{key === 'favorites' && favoriteCount > 0 ? ` (${favoriteCount})` : ''}</a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="header-icon" href="./cart.html" aria-current={currentPage === 'cart' ? 'page' : undefined} aria-label={`Корзина, товаров: ${itemCount}`} title="Корзина"><HeaderIcon type="cart" />{itemCount > 0 && <small>{itemCount}</small>}</a>
          <a className="header-icon" href="./account.html" aria-current={currentPage === 'account' ? 'page' : undefined} aria-label="Личный кабинет" title="Личный кабинет"><HeaderIcon type="account" /></a>
          <button type="button" className="header-icon vision-toggle" onClick={onToggleVision} aria-pressed={vision}
            aria-label={vision ? 'Выключить увеличенный режим' : 'Включить увеличенный режим для слабовидящих'} title="Увеличить текст и элементы"><HeaderIcon type="zoom" /></button>
        </div>
      </div>
    </header>
  );
}

function Footer({ onConsult }) {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div className="footer-brand">
          <Brand footer />
          <p>Настольные лампы для работы, чтения и уютного света дома. Подберите модель под своё пространство и задачи.</p>
        </div>
        <nav className="footer-column footer-nav" aria-label="Навигация в подвале">
          <h2>Навигация</h2>
          <a href="./index.html">Главная</a>
          <a href="./catalog.html">Каталог</a>
          <a href="./index.html#popular">Популярные товары</a>
          <a href="./index.html#comparison">Сравнение</a>
          <a href="./contacts.html">Контакты</a>
        </nav>
        <div className="footer-column footer-contact">
          <h2>Связаться</h2>
          <address>
            <a href="tel:+74951234567"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-2 2c1.2 2.4 2.6 3.8 5 5l2-2 5 2v4c0 1.1-.9 2-2 2C10.7 21 3 13.3 3 5c0-1.1.9-2 2-2Z" /></svg>+7 (495) 123-45-67</a>
            <a href="mailto:hello@lumen-shop.ru"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>hello@lumen-shop.ru</a>
            <span className="footer-hours"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>Ежедневно, 10:00–20:00 (МСК)</span>
          </address>
          <div className="footer-socials" aria-label="Мы в социальных сетях">
            <a href="https://vk.com/" target="_blank" rel="noreferrer">VK</a>
            <a href="https://t.me/" target="_blank" rel="noreferrer">Telegram</a>
            <a href="https://youtube.com/" target="_blank" rel="noreferrer">YouTube</a>
          </div>
        </div>
        <div className="footer-column footer-pickup">
          <h2>Самовывоз</h2>
          <address><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></svg>Москва, ул. Лесная, д. 7</span></address>
          <a className="footer-cta" href="./order.html">Оформить заказ</a>
        </div>
      </div>
      <div className="shell footer-bottom">
        <p>© 2026 LUMEN. Все права защищены.</p>
        <nav aria-label="Юридическая информация"><a href="./terms.html">Пользовательское соглашение</a><a href="./privacy.html">Политика конфиденциальности</a></nav>
      </div>
      <button className="footer-chat" type="button" onClick={onConsult} aria-label="Открыть форму консультации" title="Нужна помощь? Напишите нам">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.3a7.5 7.5 0 1 1 17-4.2Z"/><path d="M8 11h8M8 14h5"/></svg>
      </button>
    </footer>
  );
}

function App() {
  const [request, setRequest] = useState(null);
  const [message, setMessage] = useState('');
  const [memory, setMemory] = useState(readShopMemory);

  useLayoutEffect(() => {
    document.documentElement.dataset.vision = memory.vision ? 'large' : 'normal';
  }, [memory.vision]);

  function updateMemory(change) {
    setMemory((previous) => {
      const next = change(previous);
      saveShopMemory(next);
      return next;
    });
  }

  useEffect(() => {
    function syncMemory(event) {
      if (event.key === 'lumen-shop-v1' || event.key === null) setMemory(readShopMemory());
    }
    window.addEventListener('storage', syncMemory);
    return () => window.removeEventListener('storage', syncMemory);
  }, []);

  useEffect(() => {
    if (currentPage !== 'product') return;
    const id = new URLSearchParams(window.location.search).get('id') || 'flex';
    if (!getProduct(id)) return;
    setMemory((previous) => {
      const recent = [id, ...previous.recent.filter((item) => item !== id)].slice(0, 4);
      const next = { ...previous, recent };
      saveShopMemory(next);
      return next;
    });
  }, []);

  function toggleFavorite(id) {
    updateMemory((previous) => {
      const favorites = previous.favorites.includes(id)
        ? previous.favorites.filter((item) => item !== id)
        : [...previous.favorites, id];
      return { ...previous, favorites };
    });
  }

  function setQuantity(id, quantity) {
    updateMemory((previous) => {
      const cart = { ...previous.cart };
      const nextQuantity = Math.max(0, Math.min(99, quantity));
      if (nextQuantity) cart[id] = nextQuantity;
      else delete cart[id];
      return { ...previous, cart };
    });
  }

  function addToCart(id) {
    updateMemory((previous) => ({ ...previous, cart: { ...previous.cart, [id]: Math.min(99, (previous.cart[id] || 0) + 1) } }));
    setMessage('Товар добавлен в корзину.');
  }

  useLayoutEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in-view');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 48px 0px', threshold: .08 });

    for (const section of document.querySelectorAll('[data-reveal]')) {
      if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 8000);
    return () => window.clearTimeout(timer);
  }, [message]);

  function openOrder(product) {
    setMessage('');
    setRequest({ product });
  }

  return (
    <>
      <a className="skip-link" href="#main">Перейти к содержимому</a>
      <Header favoriteCount={memory.favorites.length} itemCount={cartCount(memory.cart)} vision={memory.vision}
        onToggleVision={() => updateMemory((previous) => ({ ...previous, vision: !previous.vision }))} />
      <main className="shell" id="main" tabIndex={-1}>
        <Page onOrder={openOrder} favorites={memory.favorites} recent={memory.recent} onToggleFavorite={toggleFavorite}
          cart={memory.cart} profile={memory.profile} onAddToCart={addToCart} onSetQuantity={setQuantity}
          onSaveProfile={(profile) => updateMemory((previous) => ({ ...previous, profile }))} />
      </main>
      <Footer onConsult={() => openOrder(null)} />
      <p className={message ? 'form-notice form-notice--toast' : 'sr-only'} role="status">{message}</p>
      {request && (
        <OrderDialog
          product={request.product}
          profile={memory.profile}
          onClose={() => setRequest(null)}
          onSuccess={() => setMessage('Поля заполнены. Чтобы оформить заказ, позвоните нам или напишите на hello@lumen-shop.ru.')}
        />
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

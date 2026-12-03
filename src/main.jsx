import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CatalogPage, ContactsPage, HomePage, ProductPage } from './pages.jsx';
import { OrderDialog, OrderPage } from './order.jsx';
import '../css/style.css';
import '../css/responsive.css';
import '../css/motion.css';
import './product-demo.js';
import { getProduct } from './products.js';
import { readShopMemory, saveShopMemory } from './shop-memory.js';

const pages = { home: HomePage, catalog: CatalogPage, product: ProductPage, order: OrderPage, contacts: ContactsPage };
const pageName = window.location.pathname.split('/').pop().replace(/\.html$/, '');
const currentPage = Object.hasOwn(pages, pageName) ? pageName : 'home';
const Page = pages[currentPage];

const navigation = [
  ['home', './index.html', 'Главная'],
  ['catalog', './catalog.html', 'Каталог'],
  ['reviews', './index.html#reviews', 'Отзывы'],
  ['faq', './index.html#faq', 'Вопросы'],
  ['contacts', './contacts.html', 'Контакты'],
];

function Brand() {
  return <a className="brand" href="./index.html"><span className="brand-mark" aria-hidden="true">✦</span> LUMEN</a>;
}

function Header({ favoriteCount }) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className="site-nav" aria-label="Основное меню">
          {navigation.map(([key, url, label]) => (
            <a key={key} href={url} aria-current={key === currentPage ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="header-favorites" href="./catalog.html?favorites=1" aria-label={`Избранное, товаров: ${favoriteCount}`}>♡ <span>Избранное</span>{favoriteCount > 0 && <small>{favoriteCount}</small>}</a>
          <a className="header-order" href="./order.html" aria-current={currentPage === 'order' ? 'page' : undefined}>Заявка <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Brand />
        <p>© 2026 LUMEN · Настольные лампы</p>
        <a href="./contacts.html">Контакты</a>
        <a href="#root">Наверх <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}

function App() {
  const [request, setRequest] = useState(null);
  const [message, setMessage] = useState('');
  const [memory, setMemory] = useState(readShopMemory);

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
    setMemory((previous) => {
      const favorites = previous.favorites.includes(id)
        ? previous.favorites.filter((item) => item !== id)
        : [...previous.favorites, id];
      const next = { ...previous, favorites };
      saveShopMemory(next);
      return next;
    });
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
      <Header favoriteCount={memory.favorites.length} />
      <main className="shell" id="main" tabIndex={-1}>
        <Page onOrder={openOrder} favorites={memory.favorites} recent={memory.recent} onToggleFavorite={toggleFavorite} />
      </main>
      <Footer />
      <p className={message ? 'form-notice form-notice--toast' : 'sr-only'} role="status">{message}</p>
      {request && (
        <OrderDialog
          product={request.product}
          onClose={() => setRequest(null)}
          onSuccess={() => setMessage('Заявка проверена. Данные не отправлялись.')}
        />
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

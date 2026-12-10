import { products } from './products.js';
import { calculateDiscount, describeProduct, formatPrice, getProductStatus } from './product-utils.js';

const productSummary = {
  ...products.flex,
  oldPrice: 1800,
  inStock: true,
};

console.log('LUMEN · Lumen Flex', {
  'Цена': formatPrice(productSummary.price),
  'Скидка': `${calculateDiscount(productSummary)}%`,
  'Статус': getProductStatus(productSummary),
  'Краткое описание': describeProduct(productSummary),
});

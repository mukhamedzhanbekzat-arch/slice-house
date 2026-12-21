const {test} = require('node:test');
const assert = require('node:assert/strict');
const {bookingError, pizzaError} = require('../validation');

const booking = {name:'Алия', email:'guest@example.com', phone:'+7 701 123 45 67', date:'2099-08-28', guests:4};
const pizza = {name:'Римская', category:'classic', size:'30 см', price:3100, ingredients:'Томаты, сыр'};

test('Корректная заявка', () => assert.equal(bookingError(booking), ''));
test('Некорректные заявки', () => {
  for (const change of [{name:' '},{email:'abc'},{phone:'123'},{date:'2099-02-30'},{date:'2000-01-01'},{guests:11},{guests:1.5}]) {
    assert.ok(bookingError({...booking,...change}));
  }
});
test('Пицца без фото', () => assert.equal(pizzaError(pizza), ''));
test('Некорректные карточки', () => {
  for (const change of [{name:''},{category:'unknown'},{price:-1},{image:'invalid'},{ingredients:''}]) {
    assert.ok(pizzaError({...pizza,...change}));
  }
});

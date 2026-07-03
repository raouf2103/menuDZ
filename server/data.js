const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'db.json');

let data = null;

function loadData() {
  try {
    const fileContent = fs.readFileSync(DATA_PATH, 'utf8');
    data = JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading data:', error);
    // Initialize with default data if file doesn't exist
    data = {
      users: [],
      restaurants: [],
      orders: [],
      feedbacks: []
    };
    saveData();
  }
  return data;
}

function saveData() {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

function getUsers() {
  if (!data) loadData();
  return data.users;
}

function getUserById(id) {
  if (!data) loadData();
  return data.users.find(u => u.id === id);
}

function getUserByEmail(email) {
  if (!data) loadData();
  return data.users.find(u => u.email === email);
}

function getRestaurants() {
  if (!data) loadData();
  return data.restaurants;
}

function getRestaurantById(id) {
  if (!data) loadData();
  return data.restaurants.find(r => r.id === id);
}

function getRestaurantBySlug(slug) {
  if (!data) loadData();
  return data.restaurants.find(r => r.slug === slug);
}

function addRestaurant(restaurant) {
  if (!data) loadData();
  data.restaurants.push(restaurant);
  saveData();
  return restaurant;
}

function updateRestaurant(id, updates) {
  if (!data) loadData();
  const index = data.restaurants.findIndex(r => r.id === id);
  if (index !== -1) {
    data.restaurants[index] = { ...data.restaurants[index], ...updates };
    saveData();
    return data.restaurants[index];
  }
  return null;
}

function deleteRestaurant(id) {
  if (!data) loadData();
  const index = data.restaurants.findIndex(r => r.id === id);
  if (index !== -1) {
    data.restaurants.splice(index, 1);
    saveData();
    return true;
  }
  return false;
}

function updateUser(id, updates) {
  if (!data) loadData();
  const index = data.users.findIndex(u => u.id === id);
  if (index !== -1) {
    data.users[index] = { ...data.users[index], ...updates };
    saveData();
    return data.users[index];
  }
  return null;
}

function deleteUser(id) {
  if (!data) loadData();
  const index = data.users.findIndex(u => u.id === id);
  if (index !== -1) {
    data.users.splice(index, 1);
    saveData();
    return true;
  }
  return false;
}

function getOrders() {
  if (!data) loadData();
  return data.orders || [];
}

function addOrder(order) {
  if (!data) loadData();
  if (!data.orders) data.orders = [];
  data.orders.push(order);
  saveData();
  return order;
}

function updateOrder(id, updates) {
  if (!data) loadData();
  if (!data.orders) data.orders = [];
  const index = data.orders.findIndex(o => o.id === id);
  if (index !== -1) {
    data.orders[index] = { ...data.orders[index], ...updates };
    saveData();
    return data.orders[index];
  }
  return null;
}

function getFeedbacksByRestaurant(restaurantSlug) {
  if (!data) loadData();
  if (!data.feedbacks) data.feedbacks = [];
  return data.feedbacks.filter(f => f.restaurantSlug === restaurantSlug);
}

function addFeedback(feedback) {
  if (!data) loadData();
  if (!data.feedbacks) data.feedbacks = [];
  data.feedbacks.push(feedback);
  saveData();
  return feedback;
}

module.exports = {
  loadData,
  saveData,
  getUsers,
  getUserById,
  getUserByEmail,
  getRestaurants,
  getRestaurantById,
  getRestaurantBySlug,
  addRestaurant,
  updateRestaurant,
  deleteRestaurant,
  updateUser,
  deleteUser,
  getOrders,
  addOrder,
  updateOrder,
  getFeedbacksByRestaurant,
  addFeedback
};

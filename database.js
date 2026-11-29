const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');
const usersMap = new Map();

function loadFromDisk() {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.users)) {
      for (const user of parsed.users) {
        if (user && user.id) {
          usersMap.set(Number(user.id), user);
        }
      }
    }
  } catch (err) {
    console.error('database load warning:', err.message);
  }
}

function saveToDisk() {
  try {
    const payload = {
      updatedAt: new Date().toISOString(),
      users: Array.from(usersMap.values()),
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2), 'utf8');
  } catch (_) {
    // Render muhitida diskka yozish cheklansa ham jarayon to'xtamaydi
  }
}

loadFromDisk();

async function addUser(user) {
  if (!user || !user.id) return;
  const id = Number(user.id);
  const existing = usersMap.get(id) || {};

  usersMap.set(id, {
    id,
    username: user.username  existing.username  '',
    firstName: user.firstName  existing.firstName  '',
    firstSeen: existing.firstSeen || new Date().toISOString(),
    lastSeen: new Date().toISOString(),
  });

  saveToDisk();
}

function getAllUserIds() {
  return Array.from(usersMap.keys());
}

function getUsersCount() {
  return usersMap.size;
}

module.exports = {
  addUser,
  getAllUserIds,
  getUsersCount,
};

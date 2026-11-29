const users = new Set();
const downloads = new Map();

function addUser(id) {
    users.add(id);
}

function getUsers() {
    return users.size;
}

function addDownload(id) {
    downloads.set(id, (downloads.get(id) || 0) + 1);
}

function getDownloads() {
    let total = 0;
    for (const count of downloads.values()) {
        total += count;
    }
    return total;
}

module.exports = {
    addUser,
    getUsers,
    addDownload,
    getDownloads
};

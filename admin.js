const ADMIN_ID = 9291097655;

function isAdmin(userId) {
    return userId === ADMIN_ID;
}

module.exports = { isAdmin };

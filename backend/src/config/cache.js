import Memcached from 'memcached';

const servers = process.env.MEMCACHED_SERVERS;
const isDisabled = !servers || servers === 'disabled';

let memcached = null;
if (!isDisabled) {
    memcached = new Memcached(servers);
}

export const getCache = (key) => {
    if (isDisabled) return Promise.resolve(null);
    return new Promise((resolve, reject) => {
        memcached.get(key, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
};

export const setCache = (key, value, ttl = 60) => {
    if (isDisabled) return Promise.resolve();
    return new Promise((resolve, reject) => {
        memcached.set(key, value, ttl, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
};

export const flushCache = () => {
    if (isDisabled) return Promise.resolve();
    return new Promise((resolve, reject) => {
        memcached.flush((err) => {
            if (err) reject(err);
            else resolve();
        });
    });
};
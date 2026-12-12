import Memcached from 'memcached';

const memcached = new Memcached(process.env.MEMCACHED_SERVERS || '127.0.0.1:11211');

export const getCache = (key) => {
    return new Promise((resolve, reject) => {
        memcached.get(key, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
};

export const setCache = (key, value, ttl = 60) => {
    return new Promise((resolve, reject) => {
        memcached.set(key, value, ttl, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
};

export const flushCache = () => {
    return new Promise((resolve, reject) => {
        memcached.flush((err) => {
            if (err) reject(err);
            else resolve();
        });
    });
};
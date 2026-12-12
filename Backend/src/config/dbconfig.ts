import dns from 'dns';
import mongoose from 'mongoose';
import { serverconfig } from './server.config';

export async function DbConnect(retries = 3): Promise<boolean> {
    let switchedToPublicDns = false;

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await mongoose.connect(serverconfig.MONGO_URI, {
                serverSelectionTimeoutMS: 10000,
            });
            console.log('Database Connected');
            return true;
        } catch (err: any) {
            const msg = String(err?.message || err);
            console.error(`Database connection attempt ${attempt}/${retries} failed:`, msg);

            // Windows / ISP DNS resolvers often refuse MongoDB Atlas SRV lookups;
            // fall back to public DNS (Google / Cloudflare) for SRV resolution.
            if (
                !switchedToPublicDns &&
                serverconfig.MONGO_URI.startsWith('mongodb+srv://') &&
                /querySrv|ECONNREFUSED|ETIMEOUT|ESERVFAIL/i.test(msg)
            ) {
                console.warn('Retrying MongoDB SRV lookup using public DNS (8.8.8.8, 1.1.1.1)...');
                dns.setServers(['8.8.8.8', '1.1.1.1']);
                switchedToPublicDns = true;
                continue;
            }

            if (attempt < retries) {
                await new Promise((res) => setTimeout(res, 2000));
            }
        }
    }
    return false;
}

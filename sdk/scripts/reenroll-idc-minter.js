'use strict';

const fs = require('fs');
const path = require('path');
const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');

const root = path.resolve(__dirname, '..');
const envFile = path.join(root, '.env');

for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m && process.env[m[1]] === undefined) {
        process.env[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, '$2');
    }
}

async function main() {
    const cfg = require('../src/config/ca.config').org2;
    const id = process.env.IDC_MINTER_ID || 'idcminter';
    const secret = process.env.IDC_MINTER_SECRET;
    if (!secret) throw new Error('IDC_MINTER_SECRET is not configured.');

    const ca = new FabricCAServices(
        cfg.caUrl,
        { trustedRoots: [fs.readFileSync(cfg.caCertPath)], verify: true },
        cfg.caName
    );

    const enrollment = await ca.enroll({
        enrollmentID: id,
        enrollmentSecret: secret,
        attr_reqs: [
            { name: 'idc.minter', optional: false },
            { name: 'role', optional: true }
        ]
    });

    const wallet = await Wallets.newFileSystemWallet(path.join(root, 'wallet'));
    await wallet.put(`${id}-Org2MSP`, {
        credentials: {
            certificate: enrollment.certificate,
            privateKey: enrollment.key.toBytes()
        },
        mspId: 'Org2MSP',
        type: 'X.509'
    });

    console.log('Minter re-enrolled with requested attribute.');
    console.log('Wallet identity updated:', `${id}-Org2MSP`);
}

main().catch(err => {
    console.error('Re-enrollment failed:', err.message);
    process.exitCode = 1;
});

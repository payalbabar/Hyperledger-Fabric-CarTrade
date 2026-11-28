'use strict';


const fs = require('fs');
const envPath = require('path').resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (match && process.env[match[1]] === undefined) {
            let value = match[2].trim();
            if ((value.startsWith('"') && value.endsWith('"')) ||
                (value.startsWith("'") && value.endsWith("'"))) {
                value = value.slice(1, -1);
            }
            process.env[match[1]] = value;
        }
    }
}


const { registerAndEnrollUser, getWallet } = require('../src/services/identity.service');

async function main() {
    const userID = process.env.IDC_MINTER_ID || 'idcminter';
    const userSecret = process.env.IDC_MINTER_SECRET;

    if (!userSecret) {
        throw new Error(
            'IDC_MINTER_SECRET is empty. Set a strong secret in sdk/.env before running.'
        );
    }

    const wallet = await getWallet();
    const identityLabel = `${userID}-Org2MSP`;
    const existing = await wallet.get(identityLabel);

    if (existing) {
        console.log(`Minter identity already exists in wallet: ${identityLabel}`);
        console.log('No registration attempted.');
        return;
    }

    const result = await registerAndEnrollUser({
        orgName: 'org2',
        adminIdentity: 'admin-Org2MSP',
        userID,
        userSecret,
        role: 'minter',
        affiliation: 'org2.department1',
        attrs: [
            { name: 'role', value: 'minter', ecert: true },
            { name: 'idc.minter', value: 'true', ecert: true }
        ]
    });

    console.log(`Minter enrolled: ${result.identityLabel}`);
    console.log('Requested certificate attribute: idc.minter=true');
}

main().catch((err) => {
    console.error('Minter registration failed:', err.message);
    process.exitCode = 1;
});

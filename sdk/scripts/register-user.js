'use strict';

require('dotenv').config();

const { registerAndEnrollUser } = require('../src/services/identity.service');

async function main() {
    const result = await registerAndEnrollUser({
        orgName: 'org1',
        adminIdentity: 'admin-Org1MSP',
        userID: 'carbuyer1',
        userSecret: 'CarBuyer1Secret2026',
        role: 'buyer',
        affiliation: 'org1.department1'
    });

    console.log('Registration completed successfully:');
    console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
    console.error('User registration failed:', error.message);
    process.exitCode = 1;
});

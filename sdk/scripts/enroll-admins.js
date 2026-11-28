'use strict';

require('dotenv').config();

const { enrollAdmin } = require('../src/services/identity.service');

const admins = [
    {
        orgName: 'org1',
        enrollmentID: process.env.ORG1_CA_ADMIN_ID,
        enrollmentSecret: process.env.ORG1_CA_ADMIN_SECRET
    },
    {
        orgName: 'org2',
        enrollmentID: process.env.ORG2_CA_ADMIN_ID,
        enrollmentSecret: process.env.ORG2_CA_ADMIN_SECRET
    },
    {
        orgName: 'org3',
        enrollmentID: process.env.ORG3_CA_ADMIN_ID,
        enrollmentSecret: process.env.ORG3_CA_ADMIN_SECRET
    }
];

async function main() {
    for (const admin of admins) {
        if (!admin.enrollmentID || !admin.enrollmentSecret) {
            throw new Error(
                `Missing CA admin environment variables for ${admin.orgName}`
            );
        }

        console.log(`Enrolling admin for ${admin.orgName}...`);

        await enrollAdmin(
            admin.orgName,
            admin.enrollmentID,
            admin.enrollmentSecret
        );
    }

    console.log('All organization admins processed successfully.');
}

main().catch((error) => {
    console.error('Admin enrollment failed:', error.message);
    process.exitCode = 1;
});

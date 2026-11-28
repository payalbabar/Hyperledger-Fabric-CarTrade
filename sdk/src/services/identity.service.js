'use strict';

const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

const caConfig = require('../config/ca.config');

const walletPath = path.resolve(__dirname, '../../wallet');

async function getWallet() {
    if (!fs.existsSync(walletPath)) {
        fs.mkdirSync(walletPath, { recursive: true });
    }

    return await Wallets.newFileSystemWallet(walletPath);
}

function getCA(orgName) {
    const org = caConfig[orgName];

    if (!org) {
        throw new Error(`Invalid organization: ${orgName}`);
    }

    if (!fs.existsSync(org.caCertPath)) {
        throw new Error(`CA certificate not found: ${org.caCertPath}`);
    }

    const caTLSCACerts = fs.readFileSync(org.caCertPath);
    const tlsOptions = {
        trustedRoots: [caTLSCACerts],
        verify: true
    };

    return {
        org,
        ca: new FabricCAServices(
            org.caUrl,
            tlsOptions,
            org.caName
        )
    };
}

async function enrollAdmin(orgName, enrollmentID, enrollmentSecret) {
    const { org, ca } = getCA(orgName);
    const wallet = await getWallet();

    const identityLabel = `${enrollmentID}-${org.mspId}`;
    const existingIdentity = await wallet.get(identityLabel);

    if (existingIdentity) {
        console.log(`Admin identity already exists: ${identityLabel}`);
        return identityLabel;
    }

    const enrollment = await ca.enroll({
        enrollmentID,
        enrollmentSecret
    });

    const x509Identity = {
        credentials: {
            certificate: enrollment.certificate,
            privateKey: enrollment.key.toBytes()
        },
        mspId: org.mspId,
        type: 'X.509'
    };

    await wallet.put(identityLabel, x509Identity);

    console.log(`Admin enrolled successfully: ${identityLabel}`);
    return identityLabel;
}

async function registerAndEnrollUser({
    orgName,
    adminIdentity,
    userID,
    userSecret,
    role,
    attrs,
    affiliation
}) {
    if (!orgName || !adminIdentity || !userID || !role) {
        throw new Error(
            'orgName, adminIdentity, userID and role are required'
        );
    }

    const { org, ca } = getCA(orgName);
    const wallet = await getWallet();

    const identityLabel = `${userID}-${org.mspId}`;
    const existingIdentity = await wallet.get(identityLabel);

    if (existingIdentity) {
        throw new Error(
            `Identity already exists in wallet: ${identityLabel}`
        );
    }

    const adminUser = await wallet.get(adminIdentity);

    if (!adminUser) {
        throw new Error(
            `Admin identity not found in wallet: ${adminIdentity}`
        );
    }

    const provider = wallet.getProviderRegistry().getProvider(
        adminUser.type
    );

    const adminUserContext = await provider.getUserContext(
        adminUser,
        adminIdentity
    );

    const secret = userSecret || undefined;

    const registration = await ca.register(
        {
            affiliation: affiliation || org.affiliation,
            enrollmentID: userID,
            role: 'client',
            maxEnrollments: -1,
            attrs: attrs || [
                {
                    name: 'role',
                    value: role,
                    ecert: true
                }
            ],
            ...(secret ? { enrollmentSecret: secret } : {})
        },
        adminUserContext
    );

    const enrollment = await ca.enroll({
        enrollmentID: userID,
        enrollmentSecret: registration
    });

    const userIdentity = {
        credentials: {
            certificate: enrollment.certificate,
            privateKey: enrollment.key.toBytes()
        },
        mspId: org.mspId,
        type: 'X.509'
    };

    await wallet.put(identityLabel, userIdentity);

    console.log(`User enrolled successfully: ${identityLabel}`);

    return {
        userID,
        identityLabel,
        mspId: org.mspId,
        role
    };
}

module.exports = {
    getWallet,
    enrollAdmin,
    registerAndEnrollUser
};


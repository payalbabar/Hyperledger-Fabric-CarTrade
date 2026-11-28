'use strict';

const path = require('path');

const testNetworkPath = path.resolve(
    __dirname,
    '../../../../test-network'
);

module.exports = {
    org1: {
    caName: 'ca-org1',
        caUrl: 'https://localhost:7054',
        mspId: 'Org1MSP',
        affiliation: 'org1.department1',
        caCertPath: path.join(
            testNetworkPath,
            'organizations/fabric-ca/org1/ca-cert.pem'
        )
    },

    org2: {
    caName: 'ca-org2',
        caUrl: 'https://localhost:8054',
        mspId: 'Org2MSP',
        affiliation: 'org2.department1',
        caCertPath: path.join(
            testNetworkPath,
            'organizations/fabric-ca/org2/ca-cert.pem'
        )
    },

    org3: {
    caName: 'ca-org3',
        caUrl: 'https://localhost:11054',
        mspId: 'Org3MSP',
        affiliation: 'org3.department1',
        caCertPath: path.join(
            testNetworkPath,
            'addOrg3/fabric-ca/org3/ca-cert.pem'
        )
    }
};

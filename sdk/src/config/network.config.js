'use strict';

const path = require('path');

const testNetworkPath = path.resolve(__dirname, '../../../../test-network');

const org1Path = path.join(
    testNetworkPath,
    'organizations/peerOrganizations/org1.example.com'
);

module.exports = {
    mspId: 'Org1MSP',
    peerEndpoint: 'localhost:7051',
    peerHostAlias: 'peer0.org1.example.com',

    tlsRootCert: path.join(
        org1Path,
        'peers/peer0.org1.example.com/tls/ca.crt'
    ),

    certificatePath: path.join(
        org1Path,
        'users/Admin@org1.example.com/msp/signcerts/cert.pem'
    ),

    privateKeyDirectory: path.join(
        org1Path,
        'users/Admin@org1.example.com/msp/keystore'
    ),

    channelName: 'mychannel',
    chaincodeName: 'vehicle'
};

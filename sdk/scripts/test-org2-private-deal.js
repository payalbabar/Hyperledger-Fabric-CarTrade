'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');
const config = require('../src/config/network.config');

async function main() {
    let client;
    let gateway;

    try {
        const walletPath = path.resolve(__dirname, '../wallet');
        const identity = JSON.parse(
            fs.readFileSync(
                path.join(walletPath, 'admin-Org2MSP.id'),
                'utf8'
            )
        );

        const certificate = Buffer.from(identity.credentials.certificate);
        const privateKey = crypto.createPrivateKey(
            identity.credentials.privateKey
        );
        const org2Path = path.resolve(
            __dirname,
            '../../../test-network/organizations/peerOrganizations/org2.example.com'
        );
        const tlsRootCert = fs.readFileSync(
            path.join(org2Path, 'peers/peer0.org2.example.com/tls/ca.crt')
        );

        client = new grpc.Client(
            'localhost:9051',
            grpc.credentials.createSsl(tlsRootCert),
            {
                'grpc.ssl_target_name_override': 'peer0.org2.example.com',
                'grpc.default_authority': 'peer0.org2.example.com'
            }
        );

        gateway = connect({
            client,
            identity: {
                mspId: identity.mspId,
                credentials: certificate
            },
            signer: signers.newPrivateKeySigner(privateKey)
        });

        const contract = gateway
            .getNetwork(config.channelName)
            .getContract(config.chaincodeName);

        console.log('Connected using Org2MSP identity.');
        console.log('Reading private deal for CAR001...');

        const result = await contract.evaluateTransaction(
            'ReadPrivateDeal',
            'CAR001'
        );

        console.log('SUCCESS: Org2 read the private deal.');
        console.log(
            JSON.stringify(
                JSON.parse(Buffer.from(result).toString('utf8')),
                null,
                2
            )
        );
    } catch (error) {
        console.error('Org2 test failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (gateway) gateway.close();
        if (client) client.close();
    }
}

main();

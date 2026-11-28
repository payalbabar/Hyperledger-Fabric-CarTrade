'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
    let client;
    let gateway;

    try {
        const walletPath = path.resolve(__dirname, '../wallet');
        const identity = JSON.parse(
            fs.readFileSync(
                path.join(walletPath, 'admin-Org3MSP.id'),
                'utf8'
            )
        );

        const certificate = Buffer.from(identity.credentials.certificate);
        const privateKey = crypto.createPrivateKey(
            identity.credentials.privateKey
        );

        const testNetworkPath = path.resolve(__dirname, '../../../test-network');
        const tlsRootCert = fs.readFileSync(
            path.join(
                testNetworkPath,
                'organizations/peerOrganizations/org3.example.com/peers/peer0.org3.example.com/tls/ca.crt'
            )
        );

        client = new grpc.Client(
            'localhost:11051',
            grpc.credentials.createSsl(tlsRootCert),
            {
                'grpc.ssl_target_name_override': 'peer0.org3.example.com',
                'grpc.default_authority': 'peer0.org3.example.com'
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
            .getNetwork('mychannel')
            .getContract('vehicle');

        console.log('Connected using Org3MSP identity.');
        console.log('Attempting to read private deal for CAR001...');

        try {
            const result = await contract.evaluateTransaction(
                'ReadPrivateDeal',
                'CAR001'
            );

            console.log('UNEXPECTED: Org3 read the private deal.');
            console.log(Buffer.from(result).toString('utf8'));
            process.exitCode = 1;
        } catch (error) {
            if (error.message.includes('Access denied')) {
                console.log('SUCCESS: Org3 access denied as expected.');
            } else {
                console.error('Test could not confirm access restriction:', error.message);
                process.exitCode = 1;
            }
        }
    } catch (error) {
        console.error('Org3 test setup failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (gateway) gateway.close();
        if (client) client.close();
    }
}

main();

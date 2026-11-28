'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');

const { connect, signers } = require('@hyperledger/fabric-gateway');
const config = require('../config/procurement.config');

async function connectToProcurement() {
    let client;
    let gateway;

    try {
        const walletPath = path.resolve(__dirname, '../../wallet');
        const identityPath = path.join(walletPath, 'admin-Org1MSP.id');

        if (!fs.existsSync(identityPath)) {
            throw new Error('Org1 admin wallet identity not found');
        }

        const identity = JSON.parse(
            fs.readFileSync(identityPath, 'utf8')
        );

        if (identity.mspId !== 'Org1MSP') {
            throw new Error('Expected Org1MSP identity');
        }

        const certificate = Buffer.from(
            identity.credentials.certificate
        );

        const privateKey = crypto.createPrivateKey(
            identity.credentials.privateKey
        );

        const tlsRootCert = fs.readFileSync(config.tlsRootCert);

        client = new grpc.Client(
            config.peerEndpoint,
            grpc.credentials.createSsl(tlsRootCert),
            {
                'grpc.ssl_target_name_override': config.peerHostAlias,
                'grpc.default_authority': config.peerHostAlias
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

        const network = gateway.getNetwork(config.channelName);
        const contract = network.getContract(config.chaincodeName);

        return {
            gateway,
            network,
            contract,

            disconnect() {
                gateway.close();
                client.close();
            }
        };
    } catch (error) {
        if (gateway) gateway.close();
        if (client) client.close();
        throw error;
    }
}

module.exports = { connectToProcurement };

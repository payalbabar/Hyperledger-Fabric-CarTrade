'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');

const { connect, signers } = require('@hyperledger/fabric-gateway');
const config = require('../config/network.config');

const walletPath = path.resolve(__dirname, '../../wallet');
const identityLabel = 'carbuyer1-Org1MSP';

async function connectToFabric() {
    let client;
    let gateway;

    try {
        const identityPath = path.join(
            walletPath,
            identityLabel + '.id'
        );

        const identity = JSON.parse(
            fs.readFileSync(identityPath, 'utf8')
        );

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
        if (gateway) {
            gateway.close();
        }

        if (client) {
            client.close();
        }

        throw error;
    }
}

module.exports = { connectToFabric };

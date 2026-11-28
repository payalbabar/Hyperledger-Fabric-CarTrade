'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
  const identityPath = path.resolve(__dirname, '../wallet/idcminter2-Org2MSP.id');
  const identity = JSON.parse(fs.readFileSync(identityPath, 'utf8'));

  if (identity.mspId !== 'Org2MSP') {
    throw new Error('Payment requires Org2MSP identity');
  }

  const tlsPath = path.resolve(
    __dirname,
    '../../../test-network/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt'
  );

  const client = new grpc.Client(
    'localhost:9051',
    grpc.credentials.createSsl(fs.readFileSync(tlsPath)),
    {
      'grpc.ssl_target_name_override': 'peer0.org2.example.com',
      'grpc.default_authority': 'peer0.org2.example.com'
    }
  );

  const gateway = connect({
    client,
    identity: {
      mspId: identity.mspId,
      credentials: Buffer.from(identity.credentials.certificate)
    },
    signer: signers.newPrivateKeySigner(
      crypto.createPrivateKey(identity.credentials.privateKey)
    )
  });

  try {
    const contract = gateway.getNetwork('procurement').getContract('procurement');

    console.log('Paying 2300000 IDC for EQ001 / PO001...');
    const result = await contract.submitTransaction(
      'PayEquipment', 'EQ001', 'PO001'
    );

    console.log('Payment successful:');
    console.log(Buffer.from(result).toString());
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Payment failed:', err.message || err);
  process.exitCode = 1;
});

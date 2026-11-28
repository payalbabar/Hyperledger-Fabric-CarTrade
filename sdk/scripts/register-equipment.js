'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
  const identityPath = path.resolve(__dirname, '../wallet/admin-Org1MSP.id');
  const identity = JSON.parse(fs.readFileSync(identityPath, 'utf8'));

  if (identity.mspId !== 'Org1MSP') {
    throw new Error('Registration requires Org1MSP identity');
  }

  const tlsPath = path.resolve(
    __dirname,
    '../../../test-network/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt'
  );

  const client = new grpc.Client(
    'localhost:7051',
    grpc.credentials.createSsl(fs.readFileSync(tlsPath)),
    {
      'grpc.ssl_target_name_override': 'peer0.org1.example.com',
      'grpc.default_authority': 'peer0.org1.example.com'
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

    try {
      const existing = await contract.evaluateTransaction('ReadEquipment', 'EQ001');
      console.log('EQ001 already exists; skipping registration:');
      console.log(Buffer.from(existing).toString());
      return;
    } catch (err) {
      if (!(err.message || '').includes('Record EQ001 does not exist')) {
        throw err;
      }
    }

    console.log('Registering EQ001...');
    const result = await contract.submitTransaction(
      'RegisterEquipment',
      'EQ001',
      'CNC Milling Machine',
      'Siemens',
      'CNC20260001',
      '2026'
    );

    console.log('Registration successful:');
    console.log(Buffer.from(result).toString());
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Equipment registration failed:', err.message || err);
  process.exitCode = 1;
});

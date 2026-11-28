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
    throw new Error('Dispatch requires Org1MSP identity');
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

    const equipment = await contract.evaluateTransaction('ReadEquipment', 'EQ001');
    const record = JSON.parse(Buffer.from(equipment).toString());

    if (record.status === 'DISPATCHED') {
      console.log('EQ001 is already dispatched.');
      return;
    }

    console.log('Dispatching EQ001 against PO001...');
    const result = await contract.submitTransaction(
      'DispatchEquipment', 'EQ001', 'PO001'
    );

    console.log('Dispatch successful:');
    console.log(Buffer.from(result).toString());
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Dispatch failed:', err.message || err);
  process.exitCode = 1;
});

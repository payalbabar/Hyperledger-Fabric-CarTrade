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
    throw new Error('Purchase order requires Org2MSP identity');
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

    try {
      const existing = await contract.evaluateTransaction('ReadPurchaseOrder', 'PO001');
      console.log('PO001 already exists; skipping creation:');
      console.log(Buffer.from(existing).toString());
      return;
    } catch (err) {
      if (!(err.message || '').includes('Record po:PO001 does not exist')) {
        throw err;
      }
    }

    const result = await contract.submitTransaction(
      'CreatePurchaseOrder',
      'EQ001',
      'PO001'
    );

    console.log('Purchase order created:');
    console.log(Buffer.from(result).toString());
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Purchase order creation failed:', err.message || err);
  process.exitCode = 1;
});

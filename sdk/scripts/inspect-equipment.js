'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
  const identityPath = path.resolve(__dirname, '../wallet/admin-Org3MSP.id');
  const identity = JSON.parse(fs.readFileSync(identityPath, 'utf8'));

  if (identity.mspId !== 'Org3MSP') {
    throw new Error('Inspection requires Org3MSP identity');
  }

  const tlsPath = path.resolve(
    __dirname,
    '../../../test-network/organizations/peerOrganizations/org3.example.com/peers/peer0.org3.example.com/tls/ca.crt'
  );

  const client = new grpc.Client(
    'localhost:11051',
    grpc.credentials.createSsl(fs.readFileSync(tlsPath)),
    {
      'grpc.ssl_target_name_override': 'peer0.org3.example.com',
      'grpc.default_authority': 'peer0.org3.example.com'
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

    console.log('Submitting inspection approval for EQ001...');
    const result = await contract.submitTransaction(
      'RecordInspection',
      'EQ001',
      'true',
      'Equipment inspected and approved by Org3'
    );

    console.log('Inspection successful:');
    console.log(Buffer.from(result).toString());
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Inspection failed:', err.message || err);
  process.exitCode = 1;
});

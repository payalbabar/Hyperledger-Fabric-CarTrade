'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
  const walletPath = path.resolve(__dirname, '../wallet');
  const identityPath = path.join(walletPath, 'admin-Org1MSP.id');

  if (!fs.existsSync(identityPath)) {
    throw new Error('Org1 admin wallet identity not found');
  }

  const identity = JSON.parse(fs.readFileSync(identityPath, 'utf8'));

  if (identity.mspId !== 'Org1MSP') {
    throw new Error('Expected Org1MSP identity');
  }

  const tlsPath = path.resolve(
    __dirname,
    '../../../test-network/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt'
  );

  if (!fs.existsSync(tlsPath)) {
    throw new Error('Org1 peer TLS certificate not found: ' + tlsPath);
  }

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
    const network = gateway.getNetwork('procurement');
    const contract = network.getContract('procurement');

    console.log('\n========== EXISTING EQUIPMENT ==========');
    const allResult = await contract.evaluateTransaction('GetAllEquipment');
    const allText = Buffer.from(allResult).toString();
    console.log(allText);

    console.log('\n========== CHECK EQ001 ==========');
    try {
      const result = await contract.evaluateTransaction('ReadEquipment', 'EQ001');
      console.log(Buffer.from(result).toString());
    } catch (err) {
      console.log('EQ001 lookup:', err.message || err);
    }

    console.log('\n========== READ-ONLY CHECK COMPLETE ==========');
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Procurement check failed:', err.message || err);
  process.exitCode = 1;
});

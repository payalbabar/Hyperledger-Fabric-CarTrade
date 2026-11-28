'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
  const identityPath = path.resolve(__dirname, '../wallet/idcminter2-Org2MSP.id');
  const identity = JSON.parse(fs.readFileSync(identityPath, 'utf8'));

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
    const contract = gateway.getNetwork('procurement').getContract('idc');

    console.log('========== FINAL IDC BALANCES ==========');

    const org1 = await contract.evaluateTransaction('BalanceOf', 'Org1MSP');
    const org2 = await contract.evaluateTransaction('BalanceOf', 'Org2MSP');

    console.log('Org1MSP:', Buffer.from(org1).toString(), 'IDC');
    console.log('Org2MSP:', Buffer.from(org2).toString(), 'IDC');

    const org1Balance = Number(Buffer.from(org1).toString());
    const org2Balance = Number(Buffer.from(org2).toString());

    if (org1Balance === 2300000 && org2Balance === 700000) {
      console.log('PASS: Both balances match expected values.');
    } else {
      console.log('CHECK: Balances differ from expected values.');
    }
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Balance check failed:', err.message || err);
  process.exitCode = 1;
});

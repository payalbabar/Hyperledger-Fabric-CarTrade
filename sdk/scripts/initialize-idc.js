const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
  const walletPath = path.resolve(__dirname, '../wallet');
  const identityPath = path.join(walletPath, 'idcminter2-Org2MSP.id');

  if (!fs.existsSync(identityPath)) {
    throw new Error('Org2 IDC minter wallet identity not found');
  }

  const identity = JSON.parse(fs.readFileSync(identityPath, 'utf8'));
  if (identity.mspId !== 'Org2MSP') {
    throw new Error('Wallet identity is not Org2MSP');
  }

  const tlsPath = path.resolve(
    __dirname,
    '../../../test-network/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt'
  );

  if (!fs.existsSync(tlsPath)) {
    throw new Error('Org2 peer TLS certificate not found: ' + tlsPath);
  }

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
    const network = gateway.getNetwork('procurement');
    const contract = network.getContract('idc');

    let supply = Buffer.from(await contract.evaluateTransaction('TotalSupply')).toString().trim();
    console.log('Current IDC TotalSupply:', supply);

    if (supply === '0') {
      console.log('Supply is zero. Submitting Initialize...');
      const result = await contract.submitTransaction('Initialize');
      console.log('Initialize result:', Buffer.from(result).toString());
    } else {
      console.log('IDC already has supply; skipping Initialize.');
    }

    for (const msp of ['Org1MSP', 'Org2MSP']) {
      const balance = await contract.evaluateTransaction('BalanceOf', msp);
      console.log(msp + ' IDC balance:', Buffer.from(balance).toString());
    }

    const finalSupply = Buffer.from(await contract.evaluateTransaction('TotalSupply'));
    console.log('Final IDC TotalSupply:', finalSupply.toString());
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('IDC initialization/check failed:', err.message || err);
  process.exitCode = 1;
});

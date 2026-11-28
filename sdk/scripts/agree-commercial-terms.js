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
    throw new Error('Org1MSP identity required');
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

    const equipment = JSON.parse(
      Buffer.from(await contract.evaluateTransaction('ReadEquipment', 'EQ001')).toString()
    );

    if (equipment.status === 'TERMS_AGREED') {
      console.log('Commercial terms already agreed; verifying private data...');
      const agreement = await contract.evaluateTransaction(
        'ReadPrivateAgreement', 'EQ001'
      );
      console.log('Private agreement verified:');
      console.log(Buffer.from(agreement).toString());
      return;
    }

    if (!['REGISTERED', 'PO_CREATED'].includes(equipment.status)) {
      throw new Error('Unexpected equipment status: ' + equipment.status);
    }

    try {
      const existing = await contract.evaluateTransaction('ReadPrivateAgreement', 'EQ001');
      console.log('Private agreement already exists; not overwriting it.');
      console.log(Buffer.from(existing).toString());
      return;
    } catch (err) {
      if (!(err.message || '').includes('Private agreement not found')) {
        throw err;
      }
    }

    const deal = {
      originalPrice: 2500000,
      discount: 200000,
      finalPrice: 2300000
    };

    console.log('Submitting private commercial terms...');

    const proposal = contract.newProposal('AgreeCommercialTerms', {
      arguments: ['EQ001'],
      endorsingOrganizations: ['Org1MSP', 'Org2MSP'],
      transientData: {
        deal: Buffer.from(JSON.stringify(deal))
      }
    });

    const endorsedTransaction = await proposal.endorse();
    const commit = await endorsedTransaction.submit();
    const status = await commit.getStatus();

    if (!status.success) {
      throw new Error('Transaction was not committed successfully: ' + status.transactionId);
    }

    console.log('Transaction committed:', status.transactionId);

    const updated = await contract.evaluateTransaction('ReadEquipment', 'EQ001');
    console.log('Updated public equipment state:', Buffer.from(updated).toString());

    const agreement = await contract.evaluateTransaction('ReadPrivateAgreement', 'EQ001');
    console.log('Private agreement verified for authorized Org1 identity:');
    console.log(Buffer.from(agreement).toString());
  } finally {
    gateway.close();
    client.close();
  }
}

main().catch(err => {
  console.error('Commercial agreement failed:', err.message || err);
  process.exitCode = 1;
});

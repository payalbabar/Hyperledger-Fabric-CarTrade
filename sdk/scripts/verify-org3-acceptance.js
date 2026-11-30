'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');

async function main() {
  let client, gateway;
  const results = [];
  let failed = false;

  try {
    const wallet = path.resolve(__dirname, '../wallet');
    const id = JSON.parse(fs.readFileSync(
      path.join(wallet, 'admin-Org3MSP.id'), 'utf8'));

    const net = path.resolve(__dirname, '../../../test-network');
    const tls = fs.readFileSync(path.join(net,
      'organizations/peerOrganizations/org3.example.com/peers/peer0.org3.example.com/tls/ca.crt'));

    client = new grpc.Client('localhost:11051',
      grpc.credentials.createSsl(tls), {
        'grpc.ssl_target_name_override': 'peer0.org3.example.com',
        'grpc.default_authority': 'peer0.org3.example.com'
      });

    gateway = connect({
      client,
      identity: {
        mspId: id.mspId,
        credentials: Buffer.from(id.credentials.certificate)
      },
      signer: signers.newPrivateKeySigner(
        crypto.createPrivateKey(id.credentials.privateKey))
    });

    const contract = gateway.getNetwork('procurement')
      .getContract('procurement');

    console.log('Connected with Org3MSP identity');

    try {
      const raw = await contract.evaluateTransaction(
        'GetEquipmentHistory', 'EQ001');
      const history = JSON.parse(Buffer.from(raw).toString('utf8'));

      if (Array.isArray(history) && history.length > 0) {
        results.push(`PASS: Org3 read public EQ001 history (${history.length} records)`);
      } else {
        results.push('FAIL: EQ001 history is empty');
        failed = true;
      }
    } catch (e) {
      results.push(`FAIL: Public history query: ${e.message}`);
      failed = true;
    }

    try {
      await contract.evaluateTransaction('ReadPrivateAgreement', 'EQ001');
      results.push('FAIL: Org3 unexpectedly read private agreement');
      failed = true;
    } catch (e) {
      if (/Access denied|not authorized|endorsement failure/i.test(e.message)) {
        results.push('PASS: Org3 private agreement read was rejected');
      } else {
        results.push(`FAIL: Private denial not confirmed: ${e.message}`);
        failed = true;
      }
    }
  } catch (e) {
    results.push(`SETUP/NETWORK FAILURE: ${e.message}`);
    failed = true;
  } finally {
    if (gateway) gateway.close();
    if (client) client.close();
  }

  const output = `Org3 acceptance checks - ${new Date().toISOString()}\n`
    + results.join('\n') + '\n';
  console.log('\n' + output);
  fs.writeFileSync(path.resolve(__dirname, '../../evidence/org3-acceptance.txt'), output);
  process.exitCode = failed ? 1 : 0;
}

main();
